/**
 * Serviço de remuneração progressiva dos explicadores.
 *
 * Toda a política comercial vive aqui e nas regras puras: percentagens, valores cobrados
 * aos encarregados e margens nunca saem deste módulo para o portal do professor.
 */

import { baseDados } from "@/servicos/base-dados";
import {
  calcularImpactoNovaAtribuicao,
  calcularMargemMensal,
  calcularRemuneracaoProfessor,
  type AlunoRemunerado,
  type ImpactoNovaAtribuicao,
  type RemuneracaoProfessor,
} from "@/regras/remuneracao-progressiva";
import {
  EstadoAcompanhamento,
  MotivoAlteracaoRemuneracao,
  type Prisma,
} from "@prisma/client";

type ClienteBaseDados = Prisma.TransactionClient | typeof baseDados;

const ESTADOS_ACTIVOS: EstadoAcompanhamento[] = [
  EstadoAcompanhamento.Activo,
  EstadoAcompanhamento.PendenteAtivacao,
];

/** Acompanhamentos activos de um professor, na forma que as regras puras pedem. */
async function lerAlunosRemunerados(
  cliente: ClienteBaseDados,
  professorId: string,
  excluirAcompanhamentoId?: string
): Promise<AlunoRemunerado[]> {
  const acompanhamentos = await cliente.acompanhamentoServico.findMany({
    where: {
      professorId,
      estado: { in: ESTADOS_ACTIVOS },
      ...(excluirAcompanhamentoId ? { id: { not: excluirAcompanhamentoId } } : {}),
    },
    select: {
      alunoId: true,
      estimativaMensalKz: true,
      dataInicio: true,
    },
  });

  return acompanhamentos.map((item) => ({
    alunoId: item.alunoId,
    mensalCobradoKz: item.estimativaMensalKz,
    atribuidoEm: item.dataInicio,
  }));
}

export interface ContextoAlteracaoRemuneracao {
  motivo: MotivoAlteracaoRemuneracao;
  alunoId?: string | null;
  acompanhamentoId?: string | null;
  descricao?: string;
  registadoPorId?: string | null;
}

/**
 * Recalcula a remuneração de todos os acompanhamentos activos do professor,
 * grava o resultado em cada um e regista a alteração no histórico.
 */
export async function recalcularRemuneracaoProfessor(
  cliente: ClienteBaseDados,
  professorId: string,
  contexto: ContextoAlteracaoRemuneracao
): Promise<RemuneracaoProfessor> {
  const anteriores = await cliente.acompanhamentoServico.findMany({
    where: { professorId, estado: { in: ESTADOS_ACTIVOS } },
    select: { id: true, alunoId: true, estimativaMensalKz: true, dataInicio: true, remuneracaoMensalKz: true },
  });

  const remuneracaoAnteriorKz = anteriores.reduce((total, item) => total + item.remuneracaoMensalKz, 0);

  const remuneracao = calcularRemuneracaoProfessor(
    anteriores.map((item) => ({
      alunoId: item.alunoId,
      mensalCobradoKz: item.estimativaMensalKz,
      atribuidoEm: item.dataInicio,
    }))
  );

  const porAluno = new Map(remuneracao.linhas.map((linha) => [linha.alunoId, linha]));

  for (const acompanhamento of anteriores) {
    const linha = porAluno.get(acompanhamento.alunoId);
    if (!linha) continue;

    // O aluno pode ter mais do que um acompanhamento: a remuneração reparte-se pelo peso de cada um.
    const peso = linha.mensalCobradoKz > 0 ? acompanhamento.estimativaMensalKz / linha.mensalCobradoKz : 0;

    await cliente.acompanhamentoServico.update({
      where: { id: acompanhamento.id },
      data: {
        percentagemRemuneracao: linha.percentagem,
        ordemAlunoProfessor: linha.ordem,
        remuneracaoMensalKz: Math.round(linha.remuneracaoMensalKz * peso),
      },
    });
  }

  if (remuneracao.totalMensalKz !== remuneracaoAnteriorKz) {
    await cliente.historicoRemuneracaoProfessor.create({
      data: {
        professorId,
        alunoId: contexto.alunoId ?? null,
        acompanhamentoId: contexto.acompanhamentoId ?? null,
        motivo: contexto.motivo,
        remuneracaoAnteriorKz,
        variacaoKz: remuneracao.totalMensalKz - remuneracaoAnteriorKz,
        remuneracaoNovaKz: remuneracao.totalMensalKz,
        percentagemAplicada: contexto.alunoId ? porAluno.get(contexto.alunoId)?.percentagem ?? null : null,
        descricao: contexto.descricao ?? null,
        registadoPorId: contexto.registadoPorId ?? null,
      },
    });
  }

  return remuneracao;
}

/**
 * Impacto de uma atribuição que ainda não existe, para a proposta enviada ao professor.
 * Devolve apenas actual, aumento e nova total.
 */
export async function calcularImpactoDeAtribuicao(
  professorId: string,
  alunoId: string,
  mensalCobradoKz: number
): Promise<ImpactoNovaAtribuicao> {
  const actuais = await lerAlunosRemunerados(baseDados, professorId);
  return calcularImpactoNovaAtribuicao(actuais, {
    alunoId,
    mensalCobradoKz,
    atribuidoEm: new Date(),
  });
}

/** Remuneração mensal em vigor de um professor, com percentagens. Uso interno. */
export async function calcularRemuneracaoActualProfessor(
  professorId: string
): Promise<RemuneracaoProfessor> {
  const alunos = await lerAlunosRemunerados(baseDados, professorId);
  return calcularRemuneracaoProfessor(alunos);
}

export interface LinhaRemuneracaoProfessorVisivel {
  acompanhamentoId: string;
  alunoNome: string;
  disciplina: string;
  desde: Date;
  remuneracaoMensalKz: number;
}

export interface RemuneracaoVisivelProfessor {
  remuneracaoMensalKz: number;
  totalAlunosActivos: number;
  alunos: LinhaRemuneracaoProfessorVisivel[];
}

/**
 * O que o professor pode ver: a sua remuneração e o valor por aluno.
 * Sem percentagens, sem o valor cobrado ao encarregado, sem margens.
 */
export async function obterRemuneracaoVisivelProfessor(
  professorId: string
): Promise<RemuneracaoVisivelProfessor> {
  const acompanhamentos = await baseDados.acompanhamentoServico.findMany({
    where: { professorId, estado: { in: ESTADOS_ACTIVOS } },
    select: {
      id: true,
      alunoId: true,
      dataInicio: true,
      remuneracaoMensalKz: true,
      aluno: { select: { nomeCompleto: true } },
      disciplina: { select: { nome: true } },
    },
    orderBy: { dataInicio: "asc" },
  });

  const alunos = acompanhamentos.map((item) => ({
    acompanhamentoId: item.id,
    alunoNome: item.aluno.nomeCompleto,
    disciplina: item.disciplina.nome,
    desde: item.dataInicio,
    remuneracaoMensalKz: item.remuneracaoMensalKz,
  }));

  return {
    remuneracaoMensalKz: alunos.reduce((total, item) => total + item.remuneracaoMensalKz, 0),
    totalAlunosActivos: new Set(acompanhamentos.map((item) => item.alunoId)).size,
    alunos,
  };
}

/** Histórico de remuneração do professor, sem percentagens nem valores comerciais. */
export async function obterHistoricoRemuneracaoProfessor(professorId: string) {
  const registos = await baseDados.historicoRemuneracaoProfessor.findMany({
    where: { professorId },
    select: {
      id: true,
      motivo: true,
      remuneracaoAnteriorKz: true,
      variacaoKz: true,
      remuneracaoNovaKz: true,
      descricao: true,
      criadoEm: true,
    },
    orderBy: { criadoEm: "desc" },
    take: 50,
  });

  return registos;
}

export interface LinhaQuadroFinanceiroAdmin {
  professorId: string;
  professorNome: string;
  totalAlunos: number;
  totalCobradoKz: number;
  totalRemuneracaoKz: number;
  margemBrutaKz: number;
  alunos: Array<{
    alunoNome: string;
    mensalCobradoKz: number;
    percentagem: number;
    remuneracaoMensalKz: number;
  }>;
}

/** Quadro financeiro completo, só para a administração. */
export async function obterQuadroFinanceiroAdmin(): Promise<LinhaQuadroFinanceiroAdmin[]> {
  const professores = await baseDados.perfilProfessor.findMany({
    select: {
      id: true,
      utilizador: { select: { nomeCompleto: true } },
      acompanhamentos: {
        where: { estado: { in: ESTADOS_ACTIVOS } },
        select: {
          alunoId: true,
          estimativaMensalKz: true,
          dataInicio: true,
          aluno: { select: { nomeCompleto: true } },
        },
      },
    },
  });

  return professores.map((professor) => {
    const remuneracao = calcularRemuneracaoProfessor(
      professor.acompanhamentos.map((item) => ({
        alunoId: item.alunoId,
        mensalCobradoKz: item.estimativaMensalKz,
        atribuidoEm: item.dataInicio,
      }))
    );

    const nomePorAluno = new Map(
      professor.acompanhamentos.map((item) => [item.alunoId, item.aluno.nomeCompleto])
    );

    return {
      professorId: professor.id,
      professorNome: professor.utilizador.nomeCompleto,
      totalAlunos: remuneracao.totalAlunos,
      totalCobradoKz: remuneracao.totalCobradoKz,
      totalRemuneracaoKz: remuneracao.totalMensalKz,
      margemBrutaKz: calcularMargemMensal(remuneracao),
      alunos: remuneracao.linhas.map((linha) => ({
        alunoNome: nomePorAluno.get(linha.alunoId) ?? "—",
        mensalCobradoKz: linha.mensalCobradoKz,
        percentagem: linha.percentagem,
        remuneracaoMensalKz: linha.remuneracaoMensalKz,
      })),
    };
  });
}
