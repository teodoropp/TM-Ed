/** @format */

"use client";

import React, { useMemo, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

export interface ItemAulaAgenda {
  id: string;
  numeroSessao: number;
  dataHoraInicio: Date | string;
  dataHoraFim: Date | string;
  duracaoMinutos: number;
  modalidade: string;
  estado: string;
  sumario?: string | null;
  acompanhamento?: {
    aluno: {
      nomeCompleto: string;
    };
    disciplina: {
      nome: string;
    };
    municipio?: string | null;
    bairro?: string | null;
  };
}

interface PropsGrelhaAgendaAulas {
  aulas: ItemAulaAgenda[];
  titulo?: string;
  tipoPortal?: "PROFESSOR" | "ENCARREGADO";
  /** "painel" desenha o cartão com cabeçalho próprio; "integrada" devolve apenas a tabela. */
  variante?: "painel" | "integrada";
  /** Quantidade de sessões apresentadas por página (padrão: 6). */
  itensPorPagina?: number;
}

const ROTULOS_ESTADO: Record<string, string> = {
  Agendada: "Agendada",
  Realizada: "Realizada",
  Cancelada: "Cancelada",
  Reagendada: "Reagendada",
  Substituida: "Substituída",
  Aluno_Ausente: "Aluno ausente",
  Professor_Ausente: "Falta do professor",
};

const CHIP =
  "inline-flex items-center rounded-[5px] border px-2 py-0.5 text-[11px] font-semibold";
const CHIP_NEUTRO =
  "border-slate-300 bg-slate-50 text-black dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200";
const CHIP_REALIZADA =
  "border-[#0A192F]/30 bg-slate-100 text-[#0A192F] dark:border-slate-600 dark:bg-[#0A192F] dark:text-white";
const CHIP_ROSA = "border-[#FF2D75]/40 bg-[#FF2D75]/10 text-[#FF2D75]";
const CHIP_MAU = "border-[#FF2D75]/35 bg-[#FF2D75]/[0.06] text-[#FF2D75]";

function classeEstado(estado: string, eNaoDada: boolean) {
  if (eNaoDada) return CHIP_MAU;
  if (estado === "Realizada") return CHIP_REALIZADA;
  if (estado === "Agendada") return CHIP_ROSA;
  if (estado === "Cancelada") return CHIP_MAU;
  return CHIP_NEUTRO;
}

function formatarDiaCurto(d: Date) {
  return new Intl.DateTimeFormat("pt-PT", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  }).format(d);
}

function formatarHoraCurta(d: Date) {
  return new Intl.DateTimeFormat("pt-PT", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function GrelhaAgendaAulas({
  aulas,
  titulo = "Agenda de Aulas Programadas",
  tipoPortal = "PROFESSOR",
  variante = "painel",
  itensPorPagina = 6,
}: PropsGrelhaAgendaAulas) {
  const mostrarAluno = aulas.some((aula) => Boolean(aula.acompanhamento));

  // Identifica a próxima aula a ser dada (primeira agendada futura, ou a primeira agendada pendente)
  const { proximaAulaId, indiceProximaAula } = useMemo(() => {
    // eslint-disable-next-line react-hooks/purity
    const agoraMs = Date.now();
    const idxFutura = aulas.findIndex(
      (a) =>
        a.estado === "Agendada" && new Date(a.dataHoraFim).getTime() >= agoraMs,
    );
    if (idxFutura >= 0) {
      return {
        proximaAulaId: aulas[idxFutura].id,
        indiceProximaAula: idxFutura,
      };
    }
    const idxAgendada = aulas.findIndex((a) => a.estado === "Agendada");
    if (idxAgendada >= 0) {
      return {
        proximaAulaId: aulas[idxAgendada].id,
        indiceProximaAula: idxAgendada,
      };
    }
    return { proximaAulaId: null as string | null, indiceProximaAula: 0 };
  }, [aulas]);

  const totalPaginas = Math.max(1, Math.ceil(aulas.length / itensPorPagina));
  const paginaInicial = Math.min(
    totalPaginas - 1,
    Math.floor(indiceProximaAula / itensPorPagina),
  );
  const [paginaAtual, setPaginaAtual] = useState(paginaInicial);

  const paginaSegura = Math.min(paginaAtual, totalPaginas - 1);
  const inicioFatia = paginaSegura * itensPorPagina;
  const aulasVisiveis = aulas.slice(inicioFatia, inicioFatia + itensPorPagina);

  const vazio = (
    <div className="flex min-h-[170px] flex-col items-center justify-center px-6 py-10 text-center">
      <Calendar className="h-6 w-6 text-[#FF2D75]" />
      <p className="mt-3 text-sm font-semibold text-black dark:text-slate-200">
        Nenhuma aula programada para este período
      </p>
      <p className="mt-1 max-w-xs text-xs text-neutral-700 dark:text-slate-400">
        As aulas são geradas automaticamente quando o acompanhamento é ativado.
      </p>
    </div>
  );

  const tabela =
    aulas.length === 0 ? (
      vazio
    ) : (
      <div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-slate-800/40">
                <th className="w-14 border-b border-slate-200 px-4 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-wider text-neutral-700 dark:border-slate-800 dark:text-slate-400">
                  #
                </th>
                <th className="border-b border-slate-200 px-4 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-wider text-neutral-700 dark:border-slate-800 dark:text-slate-400">
                  Data e hora
                </th>
                {mostrarAluno && (
                  <th className="border-b border-slate-200 px-4 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-wider text-neutral-700 dark:border-slate-800 dark:text-slate-400">
                    Aluno e disciplina
                  </th>
                )}
                <th className="border-b border-slate-200 px-4 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-wider text-neutral-700 dark:border-slate-800 dark:text-slate-400">
                  Modalidade
                </th>
                <th className="border-b border-slate-200 px-4 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-wider text-neutral-700 dark:border-slate-800 dark:text-slate-400">
                  Estado
                </th>
                <th className="border-b border-slate-200 px-4 py-2.5 dark:border-slate-800" />
              </tr>
            </thead>
            <tbody>
              {aulasVisiveis.map((aula) => {
                const inicio = new Date(aula.dataHoraInicio);
                const fim = new Date(aula.dataHoraFim);
                const ePassada = fim < new Date();
                const eNaoDada = ePassada && aula.estado === "Agendada";
                const ehProxima = aula.id === proximaAulaId;

                const legenda = aula.sumario
                  ? aula.sumario
                  : eNaoDada
                    ? "Sumário não submetido pelo explicador"
                    : null;

                return (
                  <tr
                    key={aula.id}
                    className={`border-b border-slate-200 last:border-b-0 dark:border-slate-800 transition-colors ${
                      ehProxima
                        ? "border-l-[3px] border-l-[#FF2D75] bg-[#FF2D75]/[0.07] dark:bg-[#FF2D75]/15"
                        : eNaoDada
                          ? "bg-[#FF2D75]/[0.02]"
                          : "hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                    }`}>
                    <td className="px-4 py-2.5 text-xs tabular-nums font-medium text-neutral-700 dark:text-slate-400">
                      {aula.numeroSessao}
                    </td>

                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={`whitespace-nowrap text-[12.5px] capitalize ${
                            ehProxima
                              ? "font-semibold text-black dark:text-white"
                              : ePassada
                                ? "text-neutral-700 dark:text-slate-300"
                                : "font-semibold text-black dark:text-white"
                          }`}>
                          {formatarDiaCurto(inicio)} ·{" "}
                          {formatarHoraCurta(inicio)}–{formatarHoraCurta(fim)}
                        </p>
                        {ehProxima && (
                          <span className="inline-flex items-center rounded-[4px] bg-[#FF2D75] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                            Próxima aula
                          </span>
                        )}
                      </div>
                      {legenda && (
                        <p className="mt-0.5 line-clamp-1 max-w-[280px] text-[11px] text-neutral-600 dark:text-slate-400">
                          {legenda}
                        </p>
                      )}
                    </td>

                    {mostrarAluno && (
                      <td className="px-4 py-2.5 text-[12.5px] text-neutral-800 dark:text-slate-300">
                        {aula.acompanhamento ? (
                          <>
                            <p className="font-medium text-black dark:text-slate-100">
                              {aula.acompanhamento.aluno.nomeCompleto}
                            </p>
                            <p className="mt-0.5 text-[11px] text-neutral-600 dark:text-slate-400">
                              {aula.acompanhamento.disciplina.nome}
                            </p>
                          </>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    )}

                    <td className="px-4 py-2.5 text-[12.5px] text-black dark:text-slate-300">
                      {aula.modalidade}
                      {aula.acompanhamento?.municipio && (
                        <span className="block text-[11px] text-neutral-600 dark:text-slate-400">
                          {aula.acompanhamento.municipio}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-2.5">
                      <span
                        className={`${CHIP} ${classeEstado(aula.estado, eNaoDada)}`}>
                        {eNaoDada
                          ? "Não dada"
                          : (ROTULOS_ESTADO[aula.estado] ?? aula.estado)}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-2.5 text-right">
                      {tipoPortal === "PROFESSOR" ? (
                        <a
                          href={`/portal-professor/aulas/${aula.id}`}
                          className="text-[11.5px] font-semibold text-black underline decoration-slate-300 underline-offset-[3px] hover:text-[#FF2D75] hover:decoration-[#FF2D75]/40 dark:text-slate-200">
                          {aula.sumario ? "Ver sumário" : "Sumário / presença"}
                        </a>
                      ) : (
                        <a
                          href={`/portal-encarregado/aulas/${aula.id}`}
                          className={
                            eNaoDada || ehProxima
                              ? "text-[11.5px] font-semibold text-[#FF2D75] underline decoration-[#FF2D75]/40 underline-offset-[3px]"
                              : "text-[11.5px] font-semibold text-black underline decoration-slate-300 underline-offset-[3px] hover:text-[#FF2D75] hover:decoration-[#FF2D75]/40 dark:text-slate-200"
                          }>
                          {eNaoDada
                            ? "Confirmar realizada"
                            : aula.sumario
                              ? "Ver sumário"
                              : "Ver aula"}
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* CONTROLOS DE NAVEGAÇÃO POR SETAS (QUANDO HÁ MAIS DE 6 AULAS) */}
        {aulas.length > itensPorPagina && (
          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/60 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/30">
            <span className="text-[11px] font-medium text-neutral-700 dark:text-slate-400 tabular-nums">
              A mostrar {inicioFatia + 1}–
              {Math.min(inicioFatia + itensPorPagina, aulas.length)} de{" "}
              {aulas.length} sessões
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={paginaSegura === 0}
                onClick={() => setPaginaAtual((p) => Math.max(0, p - 1))}
                aria-label="Aulas anteriores"
                title="Aulas anteriores"
                className="flex h-7 w-7 items-center justify-center rounded-[5px] border border-slate-300 bg-white text-black transition-colors hover:border-[#FF2D75] hover:text-[#FF2D75] disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-[#07182E] dark:text-slate-200 cursor-pointer">
                <ChevronLeft className="h-4 w-4" />
              </button>

              <span className="px-1.5 text-[11px] font-semibold text-black dark:text-slate-200 tabular-nums">
                {paginaSegura + 1} / {totalPaginas}
              </span>

              <button
                type="button"
                disabled={paginaSegura >= totalPaginas - 1}
                onClick={() =>
                  setPaginaAtual((p) => Math.min(totalPaginas - 1, p + 1))
                }
                aria-label="Próximas aulas"
                title="Próximas aulas"
                className="flex h-7 w-7 items-center justify-center rounded-[5px] border border-slate-300 bg-white text-black transition-colors hover:border-[#FF2D75] hover:text-[#FF2D75] disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-[#07182E] dark:text-slate-200 cursor-pointer">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    );

  if (variante === "integrada") {
    return tabela;
  }

  return (
    <div className="overflow-hidden rounded-[5px] border border-slate-300 bg-white dark:border-slate-800 dark:bg-[#07182E]">
      <div className="flex h-[52px] shrink-0 items-center gap-3 border-b border-slate-200 px-5 dark:border-slate-800">
        <Calendar className="h-4 w-4 shrink-0 text-[#FF2D75]" />
        <h3 className="truncate text-[13.5px] font-semibold text-black dark:text-white">
          {titulo}
        </h3>
        <span className="ml-auto shrink-0 text-[11.5px] text-neutral-700 dark:text-slate-400">
          {aulas.length} {aulas.length === 1 ? "sessão" : "sessões"}
        </span>
      </div>
      {tabela}
    </div>
  );
}
