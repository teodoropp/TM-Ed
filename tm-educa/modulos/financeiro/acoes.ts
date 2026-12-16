"use server";

import { baseDados } from "@/servicos/base-dados";
import { obterSessao } from "@/modulos/autenticacao/sessao";
import { calcularRemuneracaoActualProfessor } from "@/modulos/professores/remuneracao";
import {
  formatarNumeroFatura,
  formatarCodigoFolhaRemuneracao,
  apurarRemuneracaoDocente,
} from "@/regras/calculo-financeiro";
import { revalidatePath } from "next/cache";
import { criarEEnviarNotificacao } from "@/servicos/notificacoes-push";

export interface RespostaAcaoFinanceira {
  sucesso: boolean;
  mensagem: string;
  id?: string;
}

/**
 * Emissão de aviso de pagamento/fatura mensal para um contrato de cliente (Administração).
 */
export async function acaoGerarCobrancaMensal(dados: {
  contratoId: string;
  mesReferencia: string;
  dataVencimentoStr: string;
}): Promise<RespostaAcaoFinanceira> {
  const sessao = await obterSessao();
  if (!sessao || sessao.funcao !== "ADMINISTRADOR") {
    return { sucesso: false, mensagem: "Acesso restrito à administração central." };
  }

  const contrato = await baseDados.contrato.findUnique({
    where: { id: dados.contratoId },
    include: {
      utilizador: {
        include: { perfilEncarregado: true },
      },
    },
  });

  if (!contrato || !contrato.utilizador.perfilEncarregado) {
    return { sucesso: false, mensagem: "Contrato de cliente não encontrado." };
  }

  const anoAtual = new Date().getFullYear();
  const totalCobrancas = await baseDados.cobrancaCliente.count();
  const numeroFatura = formatarNumeroFatura(anoAtual, totalCobrancas + 1);

  const cobranca = await baseDados.cobrancaCliente.create({
    data: {
      numeroFatura,
      contratoId: contrato.id,
      encarregadoId: contrato.utilizador.perfilEncarregado.id,
      mesReferencia: dados.mesReferencia,
      valorKz: contrato.valorMensalKz,
      estado: "Pendente",
      dataVencimento: new Date(dados.dataVencimentoStr),
    },
  });

  await criarEEnviarNotificacao({
    utilizadorId: contrato.utilizadorId,
    titulo: `Nova fatura · ${dados.mesReferencia}`,
    mensagem: `A fatura ${numeroFatura} (${contrato.valorMensalKz.toLocaleString("pt-PT")} Kz) já está disponível para pagamento.`,
    url: "/portal-encarregado/pagamentos",
    tipo: "financeiro",
  }).catch(() => undefined);

  revalidatePath("/administracao/financeiro");
  revalidatePath("/administracao/contratos");
  revalidatePath("/portal-encarregado/pagamentos");

  return {
    sucesso: true,
    mensagem: `Fatura ${numeroFatura} emitida com sucesso no valor de ${contrato.valorMensalKz.toLocaleString("pt-PT")} Kz.`,
    id: cobranca.id,
  };
}

/**
 * Submissão de comprovativo de transferência ou referência pelo Pai.
 */
export async function acaoSubmeterComprovativoPagamento(dados: {
  cobrancaId: string;
  referenciaBancaria: string;
  bancoOrigem: string;
  comprovativoUrl?: string;
  observacoes?: string;
}): Promise<RespostaAcaoFinanceira> {
  const sessao = await obterSessao();
  if (!sessao) {
    return { sucesso: false, mensagem: "Sessão expirada. Inicie sessão novamente." };
  }

  const cobranca = await baseDados.cobrancaCliente.findUnique({
    where: { id: dados.cobrancaId },
    include: { encarregado: true },
  });

  if (!cobranca) {
    return { sucesso: false, mensagem: "Cobrança não encontrada." };
  }

  const eDono =
    sessao.funcao === "ENCARREGADO" &&
    cobranca.encarregado.utilizadorId === sessao.utilizadorId;
  const eAdmin = sessao.funcao === "ADMINISTRADOR";

  if (!eDono && !eAdmin) {
    return { sucesso: false, mensagem: "Não tem permissão para liquidar esta cobrança." };
  }

  if (!dados.referenciaBancaria.trim()) {
    return {
      sucesso: false,
      mensagem: "Por favor, indique a referência ou ID da transferência bancária.",
    };
  }

  await baseDados.cobrancaCliente.update({
    where: { id: dados.cobrancaId },
    data: {
      estado: "EmAnalise",
      referenciaBancaria: dados.referenciaBancaria.trim(),
      bancoOrigem: dados.bancoOrigem.trim(),
      comprovativoUrl: dados.comprovativoUrl || null,
      observacoes: dados.observacoes || null,
      dataPagamento: new Date(),
    },
  });

  revalidatePath("/portal-encarregado/pagamentos");
  revalidatePath(`/portal-encarregado/pagamentos/${dados.cobrancaId}`);
  revalidatePath("/administracao/financeiro");

  return {
    sucesso: true,
    mensagem: "Comprovativo de liquidação submetido com sucesso! A administração conferirá o crédito bancário brevemente.",
    id: dados.cobrancaId,
  };
}

/**
 * Validação de crédito bancário e liquidação de fatura pelo Administrador.
 */
export async function acaoValidarPagamentoCliente(dados: {
  cobrancaId: string;
  aprovado: boolean;
  motivoRejeicao?: string;
}): Promise<RespostaAcaoFinanceira> {
  const sessao = await obterSessao();
  if (!sessao || sessao.funcao !== "ADMINISTRADOR") {
    return { sucesso: false, mensagem: "Acesso restrito à administração central." };
  }

  const cobranca = await baseDados.cobrancaCliente.findUnique({
    where: { id: dados.cobrancaId },
    include: {
      encarregado: { select: { utilizadorId: true } },
    },
  });

  if (!cobranca) {
    return { sucesso: false, mensagem: "Cobrança não encontrada." };
  }

  if (dados.aprovado) {
    await baseDados.cobrancaCliente.update({
      where: { id: dados.cobrancaId },
      data: {
        estado: "Pago",
        validadoEm: new Date(),
        validadoPorId: sessao.utilizadorId,
      },
    });

    if (cobranca.encarregado?.utilizadorId) {
      await criarEEnviarNotificacao({
        utilizadorId: cobranca.encarregado.utilizadorId,
        titulo: "Pagamento confirmado",
        mensagem: `A fatura ${cobranca.numeroFatura} foi validada e liquidada com sucesso.`,
        url: "/portal-encarregado/pagamentos",
        tipo: "financeiro",
      }).catch(() => undefined);
    }

    revalidatePath("/administracao/financeiro");
    revalidatePath("/portal-encarregado/pagamentos");

    return {
      sucesso: true,
      mensagem: `Pagamento da fatura ${cobranca.numeroFatura} confirmado e validado com sucesso!`,
      id: dados.cobrancaId,
    };
  } else {
    const nota = dados.motivoRejeicao
      ? `Comprovativo rejeitado: ${dados.motivoRejeicao}`
      : "Comprovativo não identificado no extrato bancário.";

    await baseDados.cobrancaCliente.update({
      where: { id: dados.cobrancaId },
      data: {
        estado: "Falhado",
        observacoes: cobranca.observacoes ? `${cobranca.observacoes} | ${nota}` : nota,
      },
    });

    if (cobranca.encarregado?.utilizadorId) {
      await criarEEnviarNotificacao({
        utilizadorId: cobranca.encarregado.utilizadorId,
        titulo: "Comprovativo rejeitado",
        mensagem: `O comprovativo da fatura ${cobranca.numeroFatura} precisa de ser reenviado.`,
        url: "/portal-encarregado/pagamentos",
        tipo: "financeiro",
      }).catch(() => undefined);
    }

    revalidatePath("/administracao/financeiro");
    revalidatePath("/portal-encarregado/pagamentos");

    return {
      sucesso: true,
      mensagem: `Cobrança rejeitada e notificada à família para correção do pagamento.`,
      id: dados.cobrancaId,
    };
  }
}

const MESES_PT: Record<string, number> = {
  janeiro: 0,
  fevereiro: 1,
  marco: 2,
  março: 2,
  abril: 3,
  maio: 4,
  junho: 5,
  julho: 6,
  agosto: 7,
  setembro: 8,
  outubro: 9,
  novembro: 10,
  dezembro: 11,
};

function intervaloMesReferencia(mesReferencia: string): { inicio: Date; fim: Date } | null {
  const texto = (mesReferencia || "").trim().toLowerCase();

  // Formato ISO: "2026-12" ou "2026/12"
  const matchIso = texto.match(/^(\d{4})[-/](\d{1,2})$/);
  if (matchIso) {
    const ano = parseInt(matchIso[1], 10);
    const mes = parseInt(matchIso[2], 10) - 1;
    if (mes >= 0 && mes <= 11) {
      return { inicio: new Date(ano, mes, 1), fim: new Date(ano, mes + 1, 1) };
    }
  }

  // Formato por extenso: "Dezembro 2026" ou "Dezembro/2026"
  const matchPt = texto.match(/^([a-zç]+)\s*(?:de\s+|\/\s*)?(\d{4})$/);
  if (matchPt && matchPt[1] in MESES_PT) {
    const mes = MESES_PT[matchPt[1]];
    const ano = parseInt(matchPt[2], 10);
    return { inicio: new Date(ano, mes, 1), fim: new Date(ano, mes + 1, 1) };
  }

  return null;
}

/**
 * Geração de folha de pagamento de remuneração do explicador com base no período de referência (Administração).
 */
export async function acaoProcessarFolhaRemuneracao(dados: {
  professorId: string;
  mesReferencia: string;
  descontosKz?: number;
  observacoes?: string;
}): Promise<RespostaAcaoFinanceira> {
  const sessao = await obterSessao();
  if (!sessao || sessao.funcao !== "ADMINISTRADOR") {
    return { sucesso: false, mensagem: "Acesso restrito à administração central." };
  }

  const mesLimpo = dados.mesReferencia.trim();

  const professor = await baseDados.perfilProfessor.findUnique({
    where: { id: dados.professorId },
    include: { utilizador: true },
  });

  if (!professor) {
    return { sucesso: false, mensagem: "Professor não encontrado." };
  }

  // Evita duplicação da folha para o mesmo explicador no mesmo mês de referência
  const folhaExistente = await baseDados.folhaRemuneracao.findFirst({
    where: {
      professorId: dados.professorId,
      mesReferencia: { equals: mesLimpo, mode: "insensitive" },
    },
    select: { codigoFolha: true },
  });

  if (folhaExistente) {
    return {
      sucesso: false,
      mensagem: `Já existe uma folha de remuneração (${folhaExistente.codigoFolha}) processada para ${mesLimpo}.`,
    };
  }

  // Filtra as aulas estritamente pelo mês de referência (quando identificável)
  const intervalo = intervaloMesReferencia(mesLimpo);
  const aulas = await baseDados.aula.findMany({
    where: {
      acompanhamento: { professorId: dados.professorId },
      ...(intervalo
        ? {
            dataHoraInicio: {
              gte: intervalo.inicio,
              lt: intervalo.fim,
            },
          }
        : {}),
    },
    select: {
      estado: true,
      remuneracaoPagaKz: true,
    },
  });

  const apuramento = apurarRemuneracaoDocente(aulas);

  // Modelo progressivo: a folha é o valor mensal fixo dos alunos activos, não a soma das aulas.
  const remuneracaoMensal = await calcularRemuneracaoActualProfessor(dados.professorId);

  if (remuneracaoMensal.totalAlunos === 0) {
    return {
      sucesso: false,
      mensagem: "Este professor não tem alunos activos para remunerar neste período.",
    };
  }

  const anoAtual = new Date().getFullYear();
  const totalFolhas = await baseDados.folhaRemuneracao.count();
  const codigoFolha = formatarCodigoFolhaRemuneracao(anoAtual, totalFolhas + 1);

  const descontos = dados.descontosKz || 0;
  const valorLiquidoKz = Math.max(0, remuneracaoMensal.totalMensalKz - descontos);

  const folha = await baseDados.folhaRemuneracao.create({
    data: {
      codigoFolha,
      professorId: dados.professorId,
      mesReferencia: mesLimpo,
      totalAulasElegiveis: apuramento.totalAulasElegiveis,
      totalAlunosActivos: remuneracaoMensal.totalAlunos,
      valorBrutoKz: remuneracaoMensal.totalMensalKz,
      descontosKz: descontos,
      valorLiquidoKz,
      estado: "Aprovada",
      observacoes: dados.observacoes || null,
      processadoPorId: sessao.utilizadorId,
    },
  });

  await criarEEnviarNotificacao({
    utilizadorId: professor.utilizadorId,
    titulo: `Folha de remuneração aprovada`,
    mensagem: `A sua folha ${codigoFolha} (${mesLimpo}) no valor de ${valorLiquidoKz.toLocaleString("pt-PT")} Kz foi aprovada.`,
    url: "/portal-professor/remuneracoes",
    tipo: "remuneracao",
  }).catch(() => undefined);

  revalidatePath("/administracao/financeiro");
  revalidatePath("/portal-professor/remuneracoes");

  return {
    sucesso: true,
    mensagem: `Folha ${codigoFolha} aprovada no valor líquido de ${valorLiquidoKz.toLocaleString("pt-PT")} Kz (${remuneracaoMensal.totalAlunos} alunos activos).`,
    id: folha.id,
  };
}

/**
 * Liquidação final de folha de remuneração dos explicadores com registo de IBAN e transferência (Administração).
 */
export async function acaoLiquidarFolhaRemuneracao(dados: {
  folhaId: string;
  ibanDestino: string;
  comprovativoPagamentoUrl?: string;
  observacoes?: string;
}): Promise<RespostaAcaoFinanceira> {
  const sessao = await obterSessao();
  if (!sessao || sessao.funcao !== "ADMINISTRADOR") {
    return { sucesso: false, mensagem: "Acesso restrito à administração central." };
  }

  const folha = await baseDados.folhaRemuneracao.findUnique({
    where: { id: dados.folhaId },
    include: {
      professor: { select: { utilizadorId: true } },
    },
  });

  if (!folha) {
    return { sucesso: false, mensagem: "Folha de remuneração não encontrada." };
  }

  await baseDados.folhaRemuneracao.update({
    where: { id: dados.folhaId },
    data: {
      estado: "Paga",
      ibanDestino: dados.ibanDestino.trim(),
      comprovativoPagamentoUrl: dados.comprovativoPagamentoUrl || null,
      observacoes: dados.observacoes || folha.observacoes,
      dataLiquidacao: new Date(),
    },
  });

  if (folha.professor?.utilizadorId) {
    await criarEEnviarNotificacao({
      utilizadorId: folha.professor.utilizadorId,
      titulo: `Remuneração liquidada`,
      mensagem: `A transferência da folha ${folha.codigoFolha} (${folha.valorLiquidoKz.toLocaleString("pt-PT")} Kz) foi efetuada.`,
      url: "/portal-professor/remuneracoes",
      tipo: "remuneracao",
    }).catch(() => undefined);
  }

  revalidatePath("/administracao/financeiro");
  revalidatePath("/portal-professor/remuneracoes");

  return {
    sucesso: true,
    mensagem: `Folha de remuneração ${folha.codigoFolha} liquidada com sucesso via transferência bancária!`,
    id: dados.folhaId,
  };
}
