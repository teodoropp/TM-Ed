export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { Building2 } from "lucide-react";
import { obterUtilizadorAutenticado } from "@/modulos/autenticacao/consultas";
import { obterDadosEscolaresProfessor } from "@/modulos/escolas/consultas";
import {
  GestaoAssiduidadeEscola,
  GestaoNotasEscola,
} from "@/componentes/escolas/GestaoEscolaInterativa";

export const metadata = {
  title: "Minhas Escolas | Portal do Explicador TM-Educa",
};

export default async function PaginaEscolaProfessor() {
  const utilizador = await obterUtilizadorAutenticado();
  if (!utilizador || !utilizador.perfilProfessor) {
    redirect("/entrar?callbackUrl=/portal-professor/escola");
  }

  const { vinculos } = await obterDadosEscolaresProfessor(
    utilizador.perfilProfessor.id,
    utilizador.id,
  );

  if (vinculos.length === 0) {
    return (
      <div className="container mx-auto max-w-4xl py-6">
        <div className="rounded-[10px] border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
          <Building2 className="mx-auto h-8 w-8 text-[#FF2D75]" />
          <h1 className="mt-3 text-lg font-bold text-black dark:text-white">
            Ainda não está vinculado a nenhuma escola
          </h1>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
            Quando uma escola parceira vincular o seu e-mail ({utilizador.email}), as turmas, chamada diária e lançamento de notas aparecerão aqui.
          </p>
        </div>
      </div>
    );
  }

  const primeiroVinculo = vinculos[0];
  const matriculas = primeiroVinculo.escola.turmas.flatMap((t) =>
    t.matriculas.map((m) => ({
      id: m.id,
      turmaId: t.id,
      alunoId: m.alunoId,
      turma: { nome: t.nome },
      aluno: { nomeCompleto: m.aluno.nomeCompleto },
    })),
  );

  return (
    <div className="tm-stagger container mx-auto max-w-7xl space-y-6 px-0 py-0 lg:px-8 lg:py-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#FF2D75]">
          Docente Vinculado · {primeiroVinculo.escola.codigo}
        </p>
        <h1 className="mt-1 text-xl font-bold text-black dark:text-white">
          {primeiroVinculo.escola.nome}
        </h1>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
          Faça a chamada diária e lance notas com notificação Push automática para os encarregados.
        </p>
      </div>

      <GestaoAssiduidadeEscola
        escolaId={primeiroVinculo.escola.id}
        matriculas={matriculas}
        presencas={[]}
      />

      <GestaoNotasEscola
        escolaId={primeiroVinculo.escola.id}
        matriculas={matriculas}
        notas={[]}
      />
    </div>
  );
}
