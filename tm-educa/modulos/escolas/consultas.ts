/** @format */

import { baseDados } from "@/servicos/base-dados";
import { obterSessao } from "@/modulos/autenticacao/sessao";

/**
 * Obtém a escola do utilizador autenticado (ESCOLA ou ADMINISTRADOR para preview),
 * juntamente com turmas, matrículas, professores, presenças, notas, comunicados,
 * mensagens e propinas.
 */
export async function obterEscolaLogada() {
  const sessao = await obterSessao();
  if (!sessao) return null;

  const escola =
    sessao.funcao === "ESCOLA"
      ? await baseDados.escola.findUnique({
          where: { utilizadorId: sessao.utilizadorId },
          include: {
            utilizador: true,
            turmas: {
              where: { activa: true },
              orderBy: { criadoEm: "desc" },
              include: {
                _count: { select: { matriculas: true } },
              },
            },
            professores: {
              where: { activo: true },
              orderBy: { criadoEm: "desc" },
              include: {
                professor: {
                  include: { utilizador: true },
                },
              },
            },
            matriculas: {
              where: { estado: "Activa" },
              orderBy: { criadoEm: "desc" },
              include: {
                turma: true,
                aluno: {
                  include: {
                    encarregado: { include: { utilizador: true } },
                  },
                },
              },
            },
            presencas: {
              orderBy: { data: "desc" },
              take: 40,
              include: {
                aluno: true,
                turma: true,
              },
            },
            notas: {
              orderBy: { criadoEm: "desc" },
              take: 50,
              include: {
                aluno: true,
                turma: true,
              },
            },
            comunicados: {
              orderBy: { criadoEm: "desc" },
              take: 25,
              include: {
                turma: true,
                autor: { select: { nomeCompleto: true } },
              },
            },
            mensagens: {
              orderBy: { criadoEm: "desc" },
              take: 40,
              include: {
                aluno: true,
                remetente: { select: { id: true, nomeCompleto: true, funcao: true } },
                destinatario: { select: { id: true, nomeCompleto: true, funcao: true } },
              },
            },
            propinas: {
              orderBy: { criadoEm: "desc" },
              take: 50,
              include: {
                aluno: true,
                matricula: { include: { turma: true } },
              },
            },
          },
        })
      : sessao.funcao === "ADMINISTRADOR"
        ? await baseDados.escola.findFirst({
            orderBy: { criadoEm: "desc" },
            include: {
              utilizador: true,
              turmas: {
                where: { activa: true },
                orderBy: { criadoEm: "desc" },
                include: { _count: { select: { matriculas: true } } },
              },
              professores: {
                where: { activo: true },
                orderBy: { criadoEm: "desc" },
                include: { professor: { include: { utilizador: true } } },
              },
              matriculas: {
                where: { estado: "Activa" },
                orderBy: { criadoEm: "desc" },
                include: {
                  turma: true,
                  aluno: {
                    include: { encarregado: { include: { utilizador: true } } },
                  },
                },
              },
              presencas: {
                orderBy: { data: "desc" },
                take: 40,
                include: { aluno: true, turma: true },
              },
              notas: {
                orderBy: { criadoEm: "desc" },
                take: 50,
                include: { aluno: true, turma: true },
              },
              comunicados: {
                orderBy: { criadoEm: "desc" },
                take: 25,
                include: { turma: true, autor: { select: { nomeCompleto: true } } },
              },
              mensagens: {
                orderBy: { criadoEm: "desc" },
                take: 40,
                include: {
                  aluno: true,
                  remetente: { select: { id: true, nomeCompleto: true, funcao: true } },
                  destinatario: { select: { id: true, nomeCompleto: true, funcao: true } },
                },
              },
              propinas: {
                orderBy: { criadoEm: "desc" },
                take: 50,
                include: {
                  aluno: true,
                  matricula: { include: { turma: true } },
                },
              },
            },
          })
        : null;

  return escola;
}

/**
 * Obtém toda a vida escolar (matrículas, notas, faltas, comunicados, propinas e mensagens)
 * dos filhos de um encarregado para exibição em /portal-encarregado/escola.
 */
export async function obterDadosEscolaresEncarregado(encarregadoId: string, utilizadorId: string) {
  const matriculas = await baseDados.matriculaEscolar.findMany({
    where: {
      estado: "Activa",
      aluno: { encarregadoId, activo: true },
    },
    include: {
      escola: {
        include: {
          utilizador: { select: { id: true, nomeCompleto: true } },
        },
      },
      turma: true,
      aluno: true,
    },
    orderBy: { criadoEm: "desc" },
  });

  if (matriculas.length === 0) {
    return {
      matriculas: [],
      notas: [],
      presencas: [],
      comunicados: [],
      propinas: [],
      mensagens: [],
    };
  }

  const alunoIds = matriculas.map((m) => m.alunoId);
  const escolaIds = [...new Set(matriculas.map((m) => m.escolaId))];
  const turmaIds = [...new Set(matriculas.map((m) => m.turmaId))];

  const [notas, presencas, comunicados, propinas, mensagens] = await Promise.all([
    baseDados.notaEscolar.findMany({
      where: { alunoId: { in: alunoIds } },
      include: { aluno: true, turma: true, escola: true },
      orderBy: { criadoEm: "desc" },
      take: 40,
    }),
    baseDados.presencaEscolar.findMany({
      where: { alunoId: { in: alunoIds } },
      include: { aluno: true, turma: true },
      orderBy: { data: "desc" },
      take: 40,
    }),
    baseDados.comunicadoEscolar.findMany({
      where: {
        escolaId: { in: escolaIds },
        OR: [{ turmaId: null }, { turmaId: { in: turmaIds } }],
      },
      include: {
        escola: { select: { nome: true } },
        turma: { select: { nome: true } },
        autor: { select: { nomeCompleto: true } },
      },
      orderBy: { criadoEm: "desc" },
      take: 25,
    }),
    baseDados.propinaEscolar.findMany({
      where: { encarregadoId },
      include: {
        aluno: true,
        escola: { select: { nome: true } },
      },
      orderBy: { dataVencimento: "desc" },
      take: 30,
    }),
    baseDados.mensagemEscolar.findMany({
      where: {
        OR: [{ remetenteId: utilizadorId }, { destinatarioId: utilizadorId }],
      },
      include: {
        aluno: true,
        escola: { select: { nome: true } },
        remetente: { select: { id: true, nomeCompleto: true, funcao: true } },
        destinatario: { select: { id: true, nomeCompleto: true, funcao: true } },
      },
      orderBy: { criadoEm: "desc" },
      take: 40,
    }),
  ]);

  return {
    matriculas,
    notas,
    presencas,
    comunicados,
    propinas,
    mensagens,
  };
}

/**
 * Obtém as escolas, turmas, alunos e mensagens vinculadas a um professor
 * para exibição em /portal-professor/escola.
 */
export async function obterDadosEscolaresProfessor(professorId: string, utilizadorId: string) {
  const vinculos = await baseDados.professorEscola.findMany({
    where: { professorId, activo: true },
    include: {
      escola: {
        include: {
          turmas: {
            where: { activa: true },
            include: {
              matriculas: {
                where: { estado: "Activa" },
                include: {
                  aluno: {
                    include: { encarregado: { include: { utilizador: true } } },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  const escolaIds = vinculos.map((v) => v.escolaId);

  const mensagens =
    escolaIds.length > 0
      ? await baseDados.mensagemEscolar.findMany({
          where: {
            escolaId: { in: escolaIds },
            OR: [{ remetenteId: utilizadorId }, { destinatarioId: utilizadorId }],
          },
          include: {
            aluno: true,
            escola: { select: { nome: true } },
            remetente: { select: { id: true, nomeCompleto: true, funcao: true } },
            destinatario: { select: { id: true, nomeCompleto: true, funcao: true } },
          },
          orderBy: { criadoEm: "desc" },
          take: 40,
        })
      : [];

  return { vinculos, mensagens };
}
