/**
 * Cartão da remuneração mensal do explicador: o valor que recebe por mês,
 * os alunos activos e quanto cada um representa.
 *
 * Mostra apenas o que o professor pode ver. Percentagens internas, valores
 * cobrados aos encarregados e margens da plataforma não chegam aqui.
 */

import { Users, Wallet } from "lucide-react";
import { formatarKz } from "@/regras/calculo-preco";

export interface AlunoRemuneradoVisivel {
  acompanhamentoId: string;
  alunoNome: string;
  disciplina: string;
  desde: Date | string;
  remuneracaoMensalKz: number;
}

export function CartaoRemuneracaoMensal({
  remuneracaoMensalKz,
  totalAlunosActivos,
  alunos,
}: {
  remuneracaoMensalKz: number;
  totalAlunosActivos: number;
  alunos: AlunoRemuneradoVisivel[];
}) {
  return (
    <section className="rounded-[12px] border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#07182E]">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Wallet aria-hidden="true" className="size-3.5" />
            Remuneração mensal actual
          </p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
            {formatarKz(remuneracaoMensalKz)}
          </p>
        </div>
        <p className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Users aria-hidden="true" className="size-3.5" />
          {totalAlunosActivos} {totalAlunosActivos === 1 ? "aluno activo" : "alunos activos"}
        </p>
      </div>

      {alunos.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Ainda não tem alunos atribuídos. Assim que aceitar uma proposta, a sua remuneração aparece aqui.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {alunos.map((aluno) => (
            <li key={aluno.acompanhamentoId} className="flex items-center justify-between gap-4 px-5 py-3">
              <span className="min-w-0">
                <span className="block truncate text-sm text-slate-900 dark:text-white">{aluno.alunoNome}</span>
                <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{aluno.disciplina}</span>
              </span>
              <span className="shrink-0 text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                {formatarKz(aluno.remuneracaoMensalKz)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
