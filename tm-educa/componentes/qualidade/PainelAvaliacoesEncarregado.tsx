"use client";

import { useState } from "react";
import Link from "next/link";
import { Star, Clock3, CheckCheck, AlertCircle, FileText } from "lucide-react";
import { FormularioAvaliarProfessor } from "@/componentes/qualidade/FormularioAvaliarProfessor";

export interface PendenteAvaliacao {
  id: string;
  nomeProfessor: string;
  nomeAluno: string;
  disciplina: string;
  codigo: string;
  estado: string;
}

export interface AvaliacaoSubmetida {
  id: string;
  notaMedia: number;
  qualidadePedagogica: number;
  pontualidade: number;
  comunicacao: number;
  adaptacaoAluno: number;
  profissionalismo: number;
  comentario: string | null;
  criadoEm: Date | string;
  nomeProfessor: string;
  nomeAluno: string;
  disciplina: string;
}

interface PropsPainelAvaliacoes {
  pendentes: PendenteAvaliacao[];
  submetidas: AvaliacaoSubmetida[];
}

const AZULEJO =
  "flex min-w-0 flex-col overflow-hidden rounded-[5px] border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900";
const CABECALHO =
  "flex h-[52px] shrink-0 items-center gap-3 border-b border-slate-100 px-5 dark:border-slate-800";
const BADGE =
  "flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400";
const TITULO = "truncate text-[13.5px] font-semibold text-slate-900 dark:text-white";
const CHIP =
  "shrink-0 rounded-[5px] border border-slate-200 bg-slate-50/60 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";
const CHIP_ROSA =
  "shrink-0 rounded-[5px] border border-[#FF2D75]/30 bg-[#FF2D75]/[0.06] px-2 py-0.5 text-[11px] font-semibold text-[#FF2D75]";
const CHIP_VERDE =
  "shrink-0 rounded-[5px] border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300";

function formatarNota(valor: number) {
  return valor.toFixed(1).replace(".", ",");
}

function iniciais(nome: string) {
  return nome
    .replace(/^Prof\.?\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? "")
    .join("");
}

function formatarData(valor: Date | string) {
  return new Intl.DateTimeFormat("pt-PT", { dateStyle: "medium" }).format(new Date(valor));
}

function Estrelas({ nota, tamanho = 15 }: { nota: number; tamanho?: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((estrela) => (
        <Star
          key={estrela}
          style={{ width: tamanho, height: tamanho }}
          className={
            estrela <= Math.round(nota)
              ? "fill-amber-400 text-amber-400"
              : "fill-none text-slate-200 dark:text-slate-700"
          }
        />
      ))}
    </span>
  );
}

function Barra({ rotulo, nota }: { rotulo: string; nota: number }) {
  return (
    <div className="border-b border-slate-100 px-5 py-2.5 last:border-b-0 dark:border-slate-800">
      <div className="flex items-baseline justify-between gap-3">
        <span className="truncate text-[11.5px] font-medium text-slate-600 dark:text-slate-300">{rotulo}</span>
        <span className="shrink-0 text-[11.5px] font-semibold tabular-nums text-slate-900 dark:text-white">
          {formatarNota(nota)}
        </span>
      </div>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <span
          className="block h-full rounded-full bg-amber-400"
          style={{ width: `${Math.min(100, Math.max(0, (nota / 5) * 100))}%` }}
        />
      </div>
    </div>
  );
}

function EstadoVazio({
  icone: Icone,
  titulo,
  descricao,
}: {
  icone: typeof Star;
  titulo: string;
  descricao: string;
}) {
  return (
    <div className="flex min-h-[150px] flex-1 flex-col items-center justify-center px-6 py-7 text-center">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
        <Icone className="h-4 w-4" />
      </span>
      <p className="mt-3 text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">{titulo}</p>
      <p className="mt-1 max-w-[280px] text-[11.5px] leading-relaxed text-slate-400">{descricao}</p>
    </div>
  );
}

export function PainelAvaliacoesEncarregado({ pendentes, submetidas }: PropsPainelAvaliacoes) {
  const [emAvaliacao, setEmAvaliacao] = useState<string | null>(null);

  const total = submetidas.length;
  const media = total > 0 ? submetidas.reduce((soma, av) => soma + av.notaMedia, 0) / total : 0;

  const mediaDe = (seletor: (av: AvaliacaoSubmetida) => number) =>
    total > 0 ? submetidas.reduce((soma, av) => soma + seletor(av), 0) / total : 0;

  const dimensoes = [
    { rotulo: "Qualidade pedagógica", nota: mediaDe((av) => av.qualidadePedagogica) },
    { rotulo: "Pontualidade", nota: mediaDe((av) => av.pontualidade) },
    { rotulo: "Comunicação", nota: mediaDe((av) => av.comunicacao) },
    { rotulo: "Adaptação ao aluno", nota: mediaDe((av) => av.adaptacaoAluno) },
    { rotulo: "Profissionalismo", nota: mediaDe((av) => av.profissionalismo) },
  ];

  const ultima = submetidas[0];
  const restantes = submetidas.slice(1);
  const activo = pendentes.find((p) => p.id === emAvaliacao) ?? null;

  return (
    <div className="grid auto-rows-[minmax(0,auto)] grid-cols-12 gap-5">
      {/* 1 · ÍNDICE (4 × 2) */}
      <div className={`col-span-12 lg:col-span-4 lg:row-span-2 ${AZULEJO}`}>
        <div className={CABECALHO}>
          <span className={BADGE}>
            <Star className="h-[15px] w-[15px]" />
          </span>
          <h2 className={TITULO}>As suas avaliações</h2>
        </div>

        <div className="flex flex-1 flex-col">
          <div className="flex flex-1 flex-col items-center justify-center px-5 py-6 text-center">
            {total > 0 ? (
              <>
                <p className="text-[38px] font-semibold leading-none tracking-tight tabular-nums text-slate-900 dark:text-white">
                  {formatarNota(media)}{" "}
                  <span className="text-base font-medium text-slate-400">/ 5,0</span>
                </p>
                <div className="mt-2.5">
                  <Estrelas nota={media} tamanho={16} />
                </div>
                <p className="mt-2 max-w-[210px] text-[11.5px] leading-relaxed text-slate-400">
                  Média das {total} {total === 1 ? "avaliação" : "avaliações"} que já submeteu
                </p>
              </>
            ) : (
              <>
                <p className="text-[38px] font-semibold leading-none text-slate-300 dark:text-slate-700">—</p>
                <p className="mt-2 max-w-[210px] text-[11.5px] leading-relaxed text-slate-400">
                  Ainda não há média: submeta a primeira avaliação.
                </p>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 border-t border-slate-100 dark:border-slate-800">
            <div className="border-r border-slate-100 px-5 py-3 dark:border-slate-800">
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">Submetidas</p>
              <p className="mt-0.5 text-[17px] font-semibold tabular-nums text-slate-900 dark:text-white">
                {total}
              </p>
            </div>
            <div className="px-5 py-3">
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">Pendentes</p>
              <p
                className={`mt-0.5 text-[17px] font-semibold tabular-nums ${
                  pendentes.length > 0 ? "text-[#FF2D75]" : "text-slate-900 dark:text-white"
                }`}
              >
                {pendentes.length}
              </p>
            </div>
          </div>

          {total > 0 && (
            <div className="border-t border-slate-100 dark:border-slate-800">
              {dimensoes.map((dim) => (
                <Barra key={dim.rotulo} rotulo={dim.rotulo} nota={dim.nota} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 2 · POR AVALIAR (8) */}
      <div className={`col-span-12 lg:col-span-8 ${AZULEJO}`}>
        <div className={CABECALHO}>
          <span className={BADGE}>
            <Clock3 className="h-[15px] w-[15px]" />
          </span>
          <h2 className={TITULO}>Por avaliar</h2>
          <span className={`ml-auto ${pendentes.length > 0 ? CHIP_ROSA : CHIP_VERDE}`}>
            {pendentes.length > 0
              ? `${pendentes.length} pendente${pendentes.length === 1 ? "" : "s"}`
              : "Nenhuma pendente"}
          </span>
        </div>

        {pendentes.length === 0 ? (
          <EstadoVazio
            icone={CheckCheck}
            titulo="Não tem avaliações pendentes"
            descricao="Todos os seus explicadores já foram avaliados. Obrigado por manter a qualidade da rede."
          />
        ) : (
          <div>
            {pendentes.map((pendente) => {
              const aberto = emAvaliacao === pendente.id;
              return (
                <div
                  key={pendente.id}
                  className="flex flex-wrap items-center gap-x-3 gap-y-2.5 border-b border-slate-100 px-4 py-3 last:border-b-0 sm:flex-nowrap sm:px-5 dark:border-slate-800"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11.5px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {iniciais(pendente.nomeProfessor)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-slate-900 dark:text-white">
                      {pendente.nomeProfessor}
                    </p>
                    <p className="truncate text-[11.5px] text-slate-400">
                      {pendente.disciplina} · {pendente.nomeAluno}
                    </p>
                  </div>
                  <div className="flex w-full shrink-0 items-center gap-2 sm:ml-auto sm:w-auto">
                    <span className={`hidden font-mono sm:inline ${CHIP}`}>{pendente.codigo}</span>
                    <button
                      type="button"
                      onClick={() => setEmAvaliacao(aberto ? null : pendente.id)}
                      className={
                        aberto
                          ? "w-full rounded-[5px] border border-slate-200 px-3 py-1.5 text-[11.5px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 sm:w-auto dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          : "w-full rounded-[5px] border border-[#FF2D75] bg-[#FF2D75] px-3 py-1.5 text-[11.5px] font-semibold text-white transition-opacity hover:opacity-90 sm:w-auto"
                      }
                    >
                      {aberto ? "A avaliar" : "Avaliar"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3 · OCORRÊNCIAS (5) */}
      <div className={`col-span-12 lg:col-span-5 ${AZULEJO}`}>
        <div className={CABECALHO}>
          <span className={BADGE}>
            <AlertCircle className="h-[15px] w-[15px]" />
          </span>
          <h2 className={TITULO}>Algo não correu bem?</h2>
        </div>
        <div className="flex flex-1 flex-col px-5 py-4">
          <p className="text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
            A avaliação mede o desempenho ao longo de todo o acompanhamento. Para um problema concreto numa aula,
            abra uma ocorrência e a TM-Educa trata do caso.
          </p>
          <Link
            href="/portal-encarregado/ocorrencias"
            className="mt-3 inline-flex items-center justify-center rounded-[5px] border border-slate-200 px-3 py-2 text-[11.5px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Abrir ocorrência
          </Link>
        </div>
      </div>

      {/* 4 · COMO CONTA (3) */}
      <div className={`col-span-12 lg:col-span-3 ${AZULEJO}`}>
        <div className={CABECALHO}>
          <span className={BADGE}>
            <FileText className="h-[15px] w-[15px]" />
          </span>
          <h2 className={TITULO}>Como conta</h2>
        </div>
        <div className="flex flex-1 flex-col px-5 py-4">
          <p className="text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
            Cada dimensão vale de 1 a 5 e a média entra no índice de qualidade do explicador. O testemunho só
            aparece no perfil dele se autorizar.
          </p>
        </div>
      </div>

      {/* 5 · FORMULÁRIO (12) */}
      {activo && (
        <div className="col-span-12">
          <FormularioAvaliarProfessor
            key={activo.id}
            acompanhamentoId={activo.id}
            nomeProfessor={activo.nomeProfessor}
            nomeAluno={activo.nomeAluno}
            disciplina={activo.disciplina}
            aoFechar={() => setEmAvaliacao(null)}
          />
        </div>
      )}

      {/* 6 · ÚLTIMA SUBMETIDA (5) + 7 · HISTÓRICO (7) */}
      {total === 0 ? (
        <div className={`col-span-12 lg:col-span-8 ${AZULEJO}`}>
          <div className={CABECALHO}>
            <span className={BADGE}>
              <Star className="h-[15px] w-[15px]" />
            </span>
            <h2 className={TITULO}>Histórico de avaliações</h2>
            <span className={`ml-auto ${CHIP}`}>0 submetidas</span>
          </div>
          <EstadoVazio
            icone={Star}
            titulo="Ainda não submeteu avaliações"
            descricao="Assim que avaliar um explicador, o seu parecer fica registado aqui e ajuda outras famílias a decidir."
          />
        </div>
      ) : (
        <>
          <div className={`col-span-12 lg:col-span-5 ${AZULEJO}`}>
            <div className={CABECALHO}>
              <span className={BADGE}>
                <CheckCheck className="h-[15px] w-[15px]" />
              </span>
              <h2 className={TITULO}>Última avaliação submetida</h2>
            </div>

            <div className="flex flex-1 flex-col px-5 py-4">
              <div className="flex items-start gap-3">
                <div>
                  <p className="text-[30px] font-semibold leading-none tracking-tight tabular-nums text-slate-900 dark:text-white">
                    {formatarNota(ultima.notaMedia)}{" "}
                    <span className="text-sm font-medium text-slate-400">/ 5</span>
                  </p>
                  <div className="mt-2">
                    <Estrelas nota={ultima.notaMedia} tamanho={14} />
                  </div>
                </div>
                <div className="ml-auto min-w-0 text-right">
                  <p className="truncate text-[12.5px] font-semibold text-slate-900 dark:text-white">
                    {ultima.nomeProfessor}
                  </p>
                  <p className="truncate text-[11.5px] text-slate-400">
                    {ultima.disciplina} · {ultima.nomeAluno}
                  </p>
                  <p className="text-[11.5px] text-slate-400">{formatarData(ultima.criadoEm)}</p>
                </div>
              </div>

              {ultima.comentario && (
                <p className="mt-3.5 border-t border-slate-100 pt-3 text-[12.5px] italic leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  &ldquo;{ultima.comentario}&rdquo;
                </p>
              )}

              <div className="mt-auto grid grid-cols-2 gap-2.5 pt-4 sm:grid-cols-5">
                {[
                  { k: "Qualid. pedag.", n: ultima.qualidadePedagogica },
                  { k: "Pontualidade", n: ultima.pontualidade },
                  { k: "Comunicação", n: ultima.comunicacao },
                  { k: "Adaptação", n: ultima.adaptacaoAluno },
                  { k: "Profission.", n: ultima.profissionalismo },
                ].map((item) => (
                  <div key={item.k}>
                    <p className="text-[10.5px] font-semibold leading-tight text-slate-400 sm:min-h-[24px]">
                      {item.k}
                    </p>
                    <div className="mt-1 h-[3px] overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <span
                        className="block h-full rounded-full bg-amber-400"
                        style={{ width: `${Math.min(100, Math.max(0, (item.n / 5) * 100))}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                      {item.n}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={`col-span-12 lg:col-span-7 ${AZULEJO}`}>
            <div className={CABECALHO}>
              <span className={BADGE}>
                <Clock3 className="h-[15px] w-[15px]" />
              </span>
              <h2 className={TITULO}>Histórico de avaliações</h2>
              <span className={`ml-auto ${CHIP}`}>
                {total} submetida{total === 1 ? "" : "s"}
              </span>
            </div>

            {restantes.length === 0 ? (
              <EstadoVazio
                icone={Clock3}
                titulo="Só existe esta avaliação"
                descricao="As próximas avaliações que submeter passam a ser listadas aqui."
              />
            ) : (
              <div className="hidden sm:block">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-slate-50/60 dark:bg-slate-800/40">
                      <th className="border-b border-slate-100 px-5 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                        Data
                      </th>
                      <th className="border-b border-slate-100 px-5 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                        Explicador
                      </th>
                      <th className="border-b border-slate-100 px-5 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                        Aluno
                      </th>
                      <th className="border-b border-slate-100 px-5 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                        Média
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {restantes.map((av) => (
                      <tr
                        key={av.id}
                        className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70 dark:border-slate-800 dark:hover:bg-slate-800/30"
                      >
                        <td className="whitespace-nowrap px-5 py-2.5 text-[12.5px] font-medium text-slate-700 dark:text-slate-200">
                          {formatarData(av.criadoEm)}
                        </td>
                        <td className="px-5 py-2.5 text-[12.5px] font-medium text-slate-700 dark:text-slate-200">
                          {av.nomeProfessor}
                        </td>
                        <td className="px-5 py-2.5 text-[12.5px] text-slate-600 dark:text-slate-300">
                          {av.nomeAluno}
                          <span className="block text-[11px] text-slate-400">{av.disciplina}</span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-2.5">
                          <span className="text-[12.5px] font-semibold tabular-nums text-slate-900 dark:text-white">
                            {formatarNota(av.notaMedia)}
                          </span>
                          <span className="text-[11px] text-slate-400"> / 5</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {restantes.length > 0 && (
              <div className="sm:hidden">
                {restantes.map((av) => (
                  <div
                    key={av.id}
                    className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 last:border-b-0 dark:border-slate-800"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-medium text-slate-800 dark:text-slate-100">
                        {av.nomeProfessor}
                      </p>
                      <p className="truncate text-[11.5px] text-slate-400">
                        {av.disciplina} · {av.nomeAluno}
                      </p>
                      <p className="text-[11px] text-slate-400">{formatarData(av.criadoEm)}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[15px] font-semibold tabular-nums text-slate-900 dark:text-white">
                        {formatarNota(av.notaMedia)}
                        <span className="text-[11px] font-medium text-slate-400"> / 5</span>
                      </p>
                      <div className="mt-1 flex justify-end">
                        <Estrelas nota={av.notaMedia} tamanho={12} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
