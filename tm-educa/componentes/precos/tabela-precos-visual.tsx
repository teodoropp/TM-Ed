/** @format */

import React from "react";
import { Badge } from "@/componentes/ui/badge";
import { formatarKz } from "@/regras/calculo-preco";
import { GraduationCap, Clock, Award } from "lucide-react";

export interface DadosCicloVisual {
  id: string;
  nome: string;
  ordem: number;
  anos: {
    id: string;
    nome: string;
    ordem: number;
    precos: {
      duracaoMinutos: number;
      precoPorAulaKz: number;
      activo: boolean;
    }[];
  }[];
}

interface PropsTabelaPrecosVisual {
  ciclos: DadosCicloVisual[];
}

export function TabelaPrecosVisual({ ciclos }: PropsTabelaPrecosVisual) {
  return (
    <div className="space-y-8">
      {ciclos.map((ciclo) => (
        <div key={ciclo.id} className="space-y-3">
          {/* Cabeçalho do ciclo solto */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="h-5 w-5 shrink-0 text-[#FF2D75]" />
              <div>
                <h3 className="text-base font-bold text-black dark:text-white">
                  {ciclo.nome}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {ciclo.anos.length} Anos Curriculares Abrangidos
                </p>
              </div>
            </div>
            <Badge
              variante="neutro"
              className="w-fit border-slate-200 bg-white text-[11px] font-medium text-slate-700 dark:border-slate-800 dark:bg-[#07182E] dark:text-slate-300">
              Tabela Oficial TM-Educa
            </Badge>
          </div>

          {/* VISTA MOBILE: Cartões soltos por ano */}
          <div className="space-y-3 sm:hidden">
            {ciclo.anos.map((ano) => {
              const preco60 =
                ano.precos.find((p) => p.duracaoMinutos === 60)
                  ?.precoPorAulaKz || 0;
              const preco90 =
                ano.precos.find((p) => p.duracaoMinutos === 90)
                  ?.precoPorAulaKz || 0;
              const preco120 =
                ano.precos.find((p) => p.duracaoMinutos === 120)
                  ?.precoPorAulaKz || 0;

              return (
                <div
                  key={ano.id}
                  className="rounded-[10px] border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF2D75]" />
                      <span className="text-sm font-bold text-black dark:text-white">
                        {ano.nome}
                      </span>
                    </div>
                    <span className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                      por aula
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="flex flex-col items-center justify-center rounded-[8px] border border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-[#0A192F]/60">
                      <span className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                        1h
                      </span>
                      <span className="mt-1 whitespace-nowrap text-xs font-bold tabular-nums text-black dark:text-white">
                        {formatarKz(preco60)}
                      </span>
                    </div>

                    <div className="flex flex-col items-center justify-center rounded-[8px] border border-[#FF2D75]/40 bg-[#FF2D75]/[0.06] p-2.5 dark:bg-[#FF2D75]/10">
                      <span className="text-[10.5px] font-semibold text-[#FF2D75]">
                        1h 30min
                      </span>
                      <span className="mt-1 whitespace-nowrap text-xs font-extrabold tabular-nums text-[#FF2D75]">
                        {formatarKz(preco90)}
                      </span>
                    </div>

                    <div className="flex flex-col items-center justify-center rounded-[8px] border border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-[#0A192F]/60">
                      <span className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                        2h
                      </span>
                      <span className="mt-1 whitespace-nowrap text-xs font-bold tabular-nums text-black dark:text-white">
                        {formatarKz(preco120)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* VISTA DESKTOP E TABLET */}
          <div className="hidden overflow-hidden rounded-[10px] border border-slate-200 bg-white shadow-sm sm:block dark:border-slate-800 dark:bg-[#07182E]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[580px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-[#0A192F]/50 dark:text-slate-400">
                    <th className="px-5 py-3.5">Ano de Escolaridade</th>
                    <th className="px-5 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#FF2D75]" />
                        <span>1h</span>
                      </div>
                    </th>
                    <th className="px-5 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#FF2D75]" />
                        <span>1h 30min</span>
                      </div>
                    </th>
                    <th className="px-5 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#FF2D75]" />
                        <span>2h</span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
                  {ciclo.anos.map((ano) => {
                    const preco60 =
                      ano.precos.find((p) => p.duracaoMinutos === 60)
                        ?.precoPorAulaKz || 0;
                    const preco90 =
                      ano.precos.find((p) => p.duracaoMinutos === 90)
                        ?.precoPorAulaKz || 0;
                    const preco120 =
                      ano.precos.find((p) => p.duracaoMinutos === 120)
                        ?.precoPorAulaKz || 0;

                    return (
                      <tr
                        key={ano.id}
                        className="transition-colors hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                        <td className="flex items-center gap-2.5 whitespace-nowrap px-5 py-4 font-semibold text-black dark:text-white">
                          <span className="h-2 w-2 rounded-full bg-[#FF2D75]" />
                          {ano.nome}
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className="inline-block whitespace-nowrap rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold tabular-nums text-black dark:border-slate-700 dark:bg-[#0A192F] dark:text-slate-100">
                            {formatarKz(preco60)}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className="inline-block whitespace-nowrap rounded-[6px] border border-[#FF2D75]/35 bg-[#FF2D75]/[0.07] px-3 py-1.5 font-bold tabular-nums text-[#FF2D75]">
                            {formatarKz(preco90)}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className="inline-block whitespace-nowrap rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold tabular-nums text-black dark:border-slate-700 dark:bg-[#0A192F] dark:text-slate-100">
                            {formatarKz(preco120)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ))}

      <div className="flex items-start gap-3 rounded-[10px] border border-slate-200 bg-white p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#07182E] dark:text-slate-400">
        <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#FF2D75]" />
        <span>
          <strong className="text-black dark:text-white">
            Nota Institucional:
          </strong>{" "}
          Os valores indicados são por aula/sessão individual. As sessões
          realizam-se no domicílio do aluno (em Luanda) ou através de sessões
          online interativas.
        </span>
      </div>
    </div>
  );
}
