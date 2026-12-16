/**
 * Quadro financeiro por explicador: alunos, mensalidade cobrada, percentagem interna,
 * remuneração e margem bruta da plataforma.
 *
 * Exclusivo da administração. Nunca importar no portal do professor.
 */

import { formatarKz } from "@/regras/calculo-preco";
import type { LinhaQuadroFinanceiroAdmin } from "@/modulos/professores/remuneracao";

export function TabelaMargemProfessor({ linhas }: { linhas: LinhaQuadroFinanceiroAdmin[] }) {
  const totalCobrado = linhas.reduce((total, linha) => total + linha.totalCobradoKz, 0);
  const totalRemuneracao = linhas.reduce((total, linha) => total + linha.totalRemuneracaoKz, 0);
  const totalMargem = totalCobrado - totalRemuneracao;

  return (
    <section className="rounded-[5px] border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#07182E]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Remuneração por explicador</h2>
        <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
          Cobrado {formatarKz(totalCobrado)} · Explicadores {formatarKz(totalRemuneracao)} · Margem {formatarKz(totalMargem)}
        </p>
      </div>

      {linhas.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Ainda não há acompanhamentos activos.
        </p>
      ) : (
        <table className="w-full table-fixed text-[13px]">
          <colgroup>
            <col className="w-[28%]" />
            <col className="w-[10%]" />
            <col className="w-[18%]" />
            <col className="w-[14%]" />
            <col className="w-[16%]" />
            <col className="w-[14%]" />
          </colgroup>
          <thead>
            <tr className="border-y border-slate-200 text-left text-xs font-semibold text-slate-900 dark:border-slate-800 dark:text-white">
              <th scope="col" className="py-2 pl-4 pr-3">Explicador</th>
              <th scope="col" className="px-3 py-2 text-right">Alunos</th>
              <th scope="col" className="px-3 py-2 text-right">Cobrado aos pais</th>
              <th scope="col" className="px-3 py-2 text-right">Percentagens</th>
              <th scope="col" className="px-3 py-2 text-right">Remuneração</th>
              <th scope="col" className="py-2 pl-3 pr-4 text-right">Margem bruta</th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((linha) => (
              <tr
                key={linha.professorId}
                className="border-b border-slate-100 last:border-0 dark:border-slate-800/60"
              >
                <td className="truncate py-2 pl-4 pr-3 text-slate-900 dark:text-white" title={linha.professorNome}>
                  {linha.professorNome}
                </td>
                <td className="px-3 py-2 text-right tabular-nums text-slate-600 dark:text-slate-300">
                  {linha.totalAlunos}
                </td>
                <td className="px-3 py-2 text-right tabular-nums text-slate-600 dark:text-slate-300">
                  {formatarKz(linha.totalCobradoKz)}
                </td>
                <td className="truncate px-3 py-2 text-right tabular-nums text-slate-500 dark:text-slate-400">
                  {linha.alunos.map((aluno) => `${aluno.percentagem}%`).join(" · ") || "—"}
                </td>
                <td className="px-3 py-2 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                  {formatarKz(linha.totalRemuneracaoKz)}
                </td>
                <td className="py-2 pl-3 pr-4 text-right font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {formatarKz(linha.margemBrutaKz)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
