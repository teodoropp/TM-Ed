/** @format */

"use server";

import { revalidatePath } from "next/cache";
import { baseDados } from "@/servicos/base-dados";
import { obterSessao } from "@/modulos/autenticacao/sessao";
import { criarEEnviarNotificacao } from "@/servicos/notificacoes-push";

export interface RespostaAcaoEscola {
  sucesso: boolean;
  mensagem: string;
}

async function obterEscolaAutorizada(escolaIdExplicito?: string) {
  const sessao = await obterSessao();
  if (!sessao) return null;

  if (sessao.funcao === "ESCOLA") {
    const escola = await baseDados.escola.findUnique({
      where: { utilizadorId: sessao.utilizadorId },
    });
    return escola ? { escola, sessao } : null;
  }

  if (sessao.funcao === "ADMINISTRADOR") {
    const escola = escolaIdExplicito
      ? await baseDados.escola.findUnique({ where: { id: escolaIdExplicito } })
      : await baseDados.escola.findFirst({ orderBy: { criadoEm: "desc" } });
    return escola ? { escola, sessao } : null;
  }

  if (sessao.funcao === "PROFESSOR" && escolaIdExplicito) {
    const prof = await baseDados.perfilProfessor.findUnique({
      where: { utilizadorId: sessao.utilizadorId },
    });
    if (!prof) return null;
    const vinculo = await baseDados.professorEscola.findFirst({
      where: { escolaId: escolaIdExplicito, professorId: prof.id, activo: true },
      include: { escola: true },
    });
    return vinculo ? { escola: vinculo.escola, sessao } : null;
  }

  return null;
}

/** 1. Criar nova turma escolar */
export async function acaoCriarTurmaEscolar(dados: {
  nome: string;
  anoEscolar: string;
  turno: string;
  anoLetivo?: string;
  sala?: string;
  capacidade?: number;
}): Promise<RespostaAcaoEscola> {
  const ctx = await obterEscolaAutorizada();
  if (!ctx || ctx.sessao.funcao === "PROFESSOR") {
    return { sucesso: false, mensagem: "Acesso restrito à direção da escola." };
  }

  if (!dados.nome.trim() || !dados.anoEscolar.trim()) {
    return { sucesso: false, mensagem: "Indique o nome da turma e o ano escolar." };
  }

  await baseDados.turmaEscolar.create({
    data: {
      escolaId: ctx.escola.id,
      nome: dados.nome.trim(),
      anoEscolar: dados.anoEscolar.trim(),
      turno: dados.turno.trim() || "Manhã",
      anoLetivo: dados.anoLetivo?.trim() || String(new Date().getFullYear()),
      sala: dados.sala?.trim() || null,
      capacidade: Number(dados.capacidade) > 0 ? Number(dados.capacidade) : 35,
    },
  });

  revalidatePath("/portal-escola");
  revalidatePath("/portal-escola/turmas");
  return { sucesso: true, mensagem: `Turma ${dados.nome.trim()} criada com sucesso!` };
}

/** 2. Matricular aluno existente (por e-mail do encarregado) numa turma */
export async function acaoMatricularAlunoEscola(dados: {
  turmaId: string;
  emailEncarregado: string;
  nomeAluno: string;
  propinaMensalKz?: number;
}): Promise<RespostaAcaoEscola> {
  const ctx = await obterEscolaAutorizada();
  if (!ctx || ctx.sessao.funcao === "PROFESSOR") {
    return { sucesso: false, mensagem: "Acesso restrito à direção da escola." };
  }

  const emailLimpo = dados.emailEncarregado.toLowerCase().trim();
  const nomeAlunoLimpo = dados.nomeAluno.trim();
  if (!emailLimpo || !nomeAlunoLimpo || !dados.turmaId) {
    return { sucesso: false, mensagem: "Preencha turma, nome do aluno e e-mail do encarregado." };
  }

  const turma = await baseDados.turmaEscolar.findFirst({
    where: { id: dados.turmaId, escolaId: ctx.escola.id },
  });
  if (!turma) {
    return { sucesso: false, mensagem: "Turma não encontrada." };
  }

  const utilizadorPai = await baseDados.utilizador.findUnique({
    where: { email: emailLimpo },
    include: {
      perfilEncarregado: { include: { alunos: { where: { activo: true } } } },
    },
  });

  if (!utilizadorPai || !utilizadorPai.perfilEncarregado) {
    return {
      sucesso: false,
      mensagem: "Encarregado não encontrado. Peça ao pai para criar conta com este e-mail na TM-Educa.",
    };
  }

  const encarregado = utilizadorPai.perfilEncarregado;
  let aluno = encarregado.alunos.find(
    (a) => a.nomeCompleto.toLowerCase() === nomeAlunoLimpo.toLowerCase(),
  );

  if (!aluno) {
    aluno = await baseDados.aluno.create({
      data: {
        encarregadoId: encarregado.id,
        nomeCompleto: nomeAlunoLimpo,
        anoEscolar: turma.anoEscolar,
        escola: ctx.escola.nome,
      },
    });
  }

  const totalMatriculas = await baseDados.matriculaEscolar.count({
    where: { escolaId: ctx.escola.id },
  });
  const numeroEstudante = `${ctx.escola.codigo}-${String(totalMatriculas + 1).padStart(4, "0")}`;

  await baseDados.matriculaEscolar.upsert({
    where: { escolaId_alunoId: { escolaId: ctx.escola.id, alunoId: aluno.id } },
    update: {
      turmaId: turma.id,
      propinaMensalKz: Number(dados.propinaMensalKz) || 0,
      estado: "Activa",
    },
    create: {
      escolaId: ctx.escola.id,
      turmaId: turma.id,
      alunoId: aluno.id,
      numeroEstudante,
      propinaMensalKz: Number(dados.propinaMensalKz) || 0,
    },
  });

  await criarEEnviarNotificacao({
    utilizadorId: utilizadorPai.id,
    titulo: `Matrícula confirmada · ${ctx.escola.nome}`,
    mensagem: `${aluno.nomeCompleto} foi matriculado na turma ${turma.nome} (${turma.turno}).`,
    url: "/portal-encarregado/escola",
    tipo: "escola",
  }).catch(() => undefined);

  revalidatePath("/portal-escola");
  revalidatePath("/portal-escola/turmas");
  revalidatePath("/portal-encarregado/escola");
  return {
    sucesso: true,
    mensagem: `${aluno.nomeCompleto} matriculado na turma ${turma.nome} (${numeroEstudante}).`,
  };
}

/** 3. Vincular professor existente à escola por e-mail */
export async function acaoVincularProfessorEscola(dados: {
  emailProfessor: string;
  disciplinasTexto?: string;
}): Promise<RespostaAcaoEscola> {
  const ctx = await obterEscolaAutorizada();
  if (!ctx || ctx.sessao.funcao === "PROFESSOR") {
    return { sucesso: false, mensagem: "Acesso restrito à direção da escola." };
  }

  const utilizadorProf = await baseDados.utilizador.findUnique({
    where: { email: dados.emailProfessor.toLowerCase().trim() },
    include: { perfilProfessor: true },
  });

  if (!utilizadorProf || !utilizadorProf.perfilProfessor) {
    return {
      sucesso: false,
      mensagem: "Professor não encontrado na plataforma com este e-mail.",
    };
  }

  await baseDados.professorEscola.upsert({
    where: {
      escolaId_professorId: {
        escolaId: ctx.escola.id,
        professorId: utilizadorProf.perfilProfessor.id,
      },
    },
    update: {
      disciplinasTexto: dados.disciplinasTexto?.trim() || null,
      activo: true,
    },
    create: {
      escolaId: ctx.escola.id,
      professorId: utilizadorProf.perfilProfessor.id,
      disciplinasTexto: dados.disciplinasTexto?.trim() || null,
    },
  });

  await criarEEnviarNotificacao({
    utilizadorId: utilizadorProf.id,
    titulo: `Vinculado à escola ${ctx.escola.nome}`,
    mensagem: "Já pode aceder às turmas, chamada diária, notas e comunicação com os encarregados.",
    url: "/portal-professor/escola",
    tipo: "escola",
  }).catch(() => undefined);

  revalidatePath("/portal-escola");
  revalidatePath("/portal-escola/turmas");
  revalidatePath("/portal-professor/escola");
  return {
    sucesso: true,
    mensagem: `Prof. ${utilizadorProf.nomeCompleto} vinculado à escola!`,
  };
}

/** 4. Registar Assiduidade / Chamada (com alerta Push imediato ao pai em caso de Falta/Atraso) */
export async function acaoRegistarPresencaEscolar(dados: {
  escolaId?: string;
  turmaId: string;
  alunoId: string;
  estado: "Presente" | "Falta" | "Atraso" | "Justificada";
  observacao?: string;
}): Promise<RespostaAcaoEscola> {
  const ctx = await obterEscolaAutorizada(dados.escolaId);
  if (!ctx) {
    return { sucesso: false, mensagem: "Sem permissão para registar presenças." };
  }

  const matricula = await baseDados.matriculaEscolar.findFirst({
    where: { escolaId: ctx.escola.id, turmaId: dados.turmaId, alunoId: dados.alunoId },
    include: {
      aluno: { include: { encarregado: { select: { utilizadorId: true } } } },
      turma: true,
    },
  });

  if (!matricula) {
    return { sucesso: false, mensagem: "Aluno não encontrado nesta turma." };
  }

  await baseDados.presencaEscolar.create({
    data: {
      escolaId: ctx.escola.id,
      turmaId: dados.turmaId,
      alunoId: dados.alunoId,
      data: new Date(),
      estado: dados.estado,
      observacao: dados.observacao?.trim() || null,
      registadoPorId: ctx.sessao.utilizadorId,
    },
  });

  if (
    (dados.estado === "Falta" || dados.estado === "Atraso") &&
    matricula.aluno.encarregado?.utilizadorId
  ) {
    await criarEEnviarNotificacao({
      utilizadorId: matricula.aluno.encarregado.utilizadorId,
      titulo:
        dados.estado === "Falta"
          ? `Falta registada · ${ctx.escola.nome}`
          : `Atraso registado · ${ctx.escola.nome}`,
      mensagem: `${matricula.aluno.nomeCompleto} (${matricula.turma.nome}) teve ${dados.estado.toLowerCase()} hoje.${dados.observacao ? ` Nota: ${dados.observacao}` : ""}`,
      url: "/portal-encarregado/escola",
      tipo: "assiduidade",
    }).catch(() => undefined);
  }

  revalidatePath("/portal-escola/assiduidade");
  revalidatePath("/portal-escola");
  revalidatePath("/portal-encarregado/escola");
  revalidatePath("/portal-professor/escola");
  return {
    sucesso: true,
    mensagem: `${dados.estado} registado para ${matricula.aluno.nomeCompleto}.`,
  };
}

/** 5. Lançar Nota Escolar (0 a 20) com Push para o pai */
export async function acaoLancarNotaEscolar(dados: {
  escolaId?: string;
  turmaId: string;
  alunoId: string;
  disciplina: string;
  trimestre: string;
  nota: number;
  observacao?: string;
}): Promise<RespostaAcaoEscola> {
  const ctx = await obterEscolaAutorizada(dados.escolaId);
  if (!ctx) {
    return { sucesso: false, mensagem: "Sem permissão para lançar notas." };
  }

  const valorNota = Number(dados.nota);
  if (Number.isNaN(valorNota) || valorNota < 0 || valorNota > 20) {
    return { sucesso: false, mensagem: "A nota deve estar entre 0 e 20 valores." };
  }

  const matricula = await baseDados.matriculaEscolar.findFirst({
    where: { escolaId: ctx.escola.id, turmaId: dados.turmaId, alunoId: dados.alunoId },
    include: {
      aluno: { include: { encarregado: { select: { utilizadorId: true } } } },
    },
  });

  if (!matricula) {
    return { sucesso: false, mensagem: "Aluno não encontrado nesta turma." };
  }

  await baseDados.notaEscolar.create({
    data: {
      escolaId: ctx.escola.id,
      turmaId: dados.turmaId,
      alunoId: dados.alunoId,
      disciplina: dados.disciplina.trim(),
      trimestre: dados.trimestre.trim() || "1.º Trimestre",
      nota: valorNota,
      observacao: dados.observacao?.trim() || null,
      registadoPorId: ctx.sessao.utilizadorId,
    },
  });

  if (matricula.aluno.encarregado?.utilizadorId) {
    await criarEEnviarNotificacao({
      utilizadorId: matricula.aluno.encarregado.utilizadorId,
      titulo: `Nova nota · ${dados.disciplina.trim()}`,
      mensagem: `${matricula.aluno.nomeCompleto} obteve ${valorNota.toFixed(1)} valores (${dados.trimestre}) em ${ctx.escola.nome}.`,
      url: "/portal-encarregado/escola",
      tipo: "nota",
    }).catch(() => undefined);
  }

  revalidatePath("/portal-escola/notas");
  revalidatePath("/portal-escola");
  revalidatePath("/portal-encarregado/escola");
  revalidatePath("/portal-professor/escola");
  return { sucesso: true, mensagem: "Nota lançada e notificada ao encarregado!" };
}

/** 6. Publicar Comunicado Oficial (Push em massa para os pais da turma ou de toda a escola) */
export async function acaoPublicarComunicadoEscolar(dados: {
  turmaId?: string;
  titulo: string;
  mensagem: string;
  tipo: string;
}): Promise<RespostaAcaoEscola> {
  const ctx = await obterEscolaAutorizada();
  if (!ctx || ctx.sessao.funcao === "PROFESSOR") {
    return { sucesso: false, mensagem: "Acesso restrito à direção da escola." };
  }

  if (!dados.titulo.trim() || !dados.mensagem.trim()) {
    return { sucesso: false, mensagem: "Preencha o título e a mensagem do comunicado." };
  }

  await baseDados.comunicadoEscolar.create({
    data: {
      escolaId: ctx.escola.id,
      turmaId: dados.turmaId?.trim() || null,
      autorUtilizadorId: ctx.sessao.utilizadorId,
      titulo: dados.titulo.trim(),
      mensagem: dados.mensagem.trim(),
      tipo: dados.tipo || "Aviso",
    },
  });

  // Notifica todos os pais abrangidos
  const matriculas = await baseDados.matriculaEscolar.findMany({
    where: {
      escolaId: ctx.escola.id,
      estado: "Activa",
      ...(dados.turmaId?.trim() ? { turmaId: dados.turmaId.trim() } : {}),
    },
    include: {
      aluno: { include: { encarregado: { select: { utilizadorId: true } } } },
    },
  });

  const paisIds = [
    ...new Set(
      matriculas
        .map((m) => m.aluno.encarregado?.utilizadorId)
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  await Promise.all(
    paisIds.map((uid) =>
      criarEEnviarNotificacao({
        utilizadorId: uid,
        titulo: `${ctx.escola.nome} · ${dados.titulo.trim()}`,
        mensagem: dados.mensagem.trim().slice(0, 140),
        url: "/portal-encarregado/escola",
        tipo: "comunicado",
      }).catch(() => undefined),
    ),
  );

  revalidatePath("/portal-escola/comunicacao");
  revalidatePath("/portal-escola");
  revalidatePath("/portal-encarregado/escola");
  return {
    sucesso: true,
    mensagem: `Comunicado publicado e enviado para ${paisIds.length} encarregado(s).`,
  };
}

/** 7. Enviar Mensagem Direta (Escola/Professor ↔ Encarregado) com Push */
export async function acaoEnviarMensagemEscolar(dados: {
  escolaId: string;
  alunoId: string;
  destinatarioId: string;
  conteudo: string;
}): Promise<RespostaAcaoEscola> {
  const sessao = await obterSessao();
  if (!sessao) {
    return { sucesso: false, mensagem: "Sessão expirada." };
  }

  const conteudoLimpo = dados.conteudo.trim();
  if (!conteudoLimpo) {
    return { sucesso: false, mensagem: "Escreva uma mensagem antes de enviar." };
  }

  await baseDados.mensagemEscolar.create({
    data: {
      escolaId: dados.escolaId,
      alunoId: dados.alunoId,
      remetenteId: sessao.utilizadorId,
      destinatarioId: dados.destinatarioId,
      conteudo: conteudoLimpo,
    },
  });

  const destinoUrl =
    sessao.funcao === "ENCARREGADO"
      ? "/portal-escola/comunicacao"
      : "/portal-encarregado/escola";

  await criarEEnviarNotificacao({
    utilizadorId: dados.destinatarioId,
    titulo: `Nova mensagem de ${sessao.nomeCompleto}`,
    mensagem: conteudoLimpo.slice(0, 140),
    url: destinoUrl,
    tipo: "mensagem",
  }).catch(() => undefined);

  revalidatePath("/portal-escola/comunicacao");
  revalidatePath("/portal-encarregado/escola");
  revalidatePath("/portal-professor/escola");
  return { sucesso: true, mensagem: "Mensagem enviada!" };
}

/** 8. Emitir Propina Escolar e liquidar propina */
export async function acaoEmitirPropinaEscolar(dados: {
  matriculaId: string;
  mesReferencia: string;
  valorKz: number;
  dataVencimentoStr: string;
}): Promise<RespostaAcaoEscola> {
  const ctx = await obterEscolaAutorizada();
  if (!ctx || ctx.sessao.funcao === "PROFESSOR") {
    return { sucesso: false, mensagem: "Acesso restrito à direção da escola." };
  }

  const matricula = await baseDados.matriculaEscolar.findFirst({
    where: { id: dados.matriculaId, escolaId: ctx.escola.id },
    include: {
      aluno: { include: { encarregado: { select: { id: true, utilizadorId: true } } } },
    },
  });

  if (!matricula || !matricula.aluno.encarregado) {
    return { sucesso: false, mensagem: "Matrícula não encontrada." };
  }

  const total = await baseDados.propinaEscolar.count({ where: { escolaId: ctx.escola.id } });
  const numeroFatura = `PROP-${ctx.escola.codigo}-${String(total + 1).padStart(4, "0")}`;

  await baseDados.propinaEscolar.create({
    data: {
      escolaId: ctx.escola.id,
      matriculaId: matricula.id,
      alunoId: matricula.alunoId,
      encarregadoId: matricula.aluno.encarregado.id,
      numeroFatura,
      mesReferencia: dados.mesReferencia.trim(),
      valorKz: Number(dados.valorKz),
      dataVencimento: new Date(dados.dataVencimentoStr),
    },
  });

  await criarEEnviarNotificacao({
    utilizadorId: matricula.aluno.encarregado.utilizadorId,
    titulo: `Propina emitida · ${ctx.escola.nome}`,
    mensagem: `Propina de ${dados.mesReferencia.trim()} (${Number(dados.valorKz).toLocaleString("pt-PT")} Kz) para ${matricula.aluno.nomeCompleto}.`,
    url: "/portal-encarregado/escola",
    tipo: "propina",
  }).catch(() => undefined);

  revalidatePath("/portal-escola/propinas");
  revalidatePath("/portal-escola");
  revalidatePath("/portal-encarregado/escola");
  return { sucesso: true, mensagem: `Propina ${numeroFatura} emitida!` };
}

export async function acaoMarcarPropinaPaga(propinaId: string): Promise<RespostaAcaoEscola> {
  const ctx = await obterEscolaAutorizada();
  if (!ctx || ctx.sessao.funcao === "PROFESSOR") {
    return { sucesso: false, mensagem: "Acesso restrito à direção da escola." };
  }

  const propina = await baseDados.propinaEscolar.findFirst({
    where: { id: propinaId, escolaId: ctx.escola.id },
    include: { encarregado: { select: { utilizadorId: true } } },
  });

  if (!propina) {
    return { sucesso: false, mensagem: "Propina não encontrada." };
  }

  await baseDados.propinaEscolar.update({
    where: { id: propina.id },
    data: { estado: "Pago", dataPagamento: new Date() },
  });

  await criarEEnviarNotificacao({
    utilizadorId: propina.encarregado.utilizadorId,
    titulo: `Propina liquidada · ${ctx.escola.nome}`,
    mensagem: `O pagamento da propina ${propina.numeroFatura} (${propina.mesReferencia}) foi confirmado.`,
    url: "/portal-encarregado/escola",
    tipo: "propina",
  }).catch(() => undefined);

  revalidatePath("/portal-escola/propinas");
  revalidatePath("/portal-escola");
  revalidatePath("/portal-encarregado/escola");
  return { sucesso: true, mensagem: "Propina marcada como paga!" };
}
