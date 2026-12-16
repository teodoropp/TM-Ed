/** @format */

"use client";

import * as React from "react";
import Link from "next/link";
import { FormularioAvaliarProfessor } from "@/componentes/qualidade/FormularioAvaliarProfessor";
import {
  CabecalhoMovel,
  CARTAO_MOVEL,
  ChipMovel,
  SeccaoMovel,
  VazioMovel,
  BOTAO_PRIMARIO_MOVEL,
  BOTAO_NEUTRO_MOVEL,
} from "@/componentes/mobile/primitivas";
import type {
  AvaliacaoSubmetida,
  PendenteAvaliacao,
} from "@/componentes/qualidade/PainelAvaliacoesEncarregado";
import { cn } from "@/lib/utils";
import { AlertCircle, CheckCheck, Star } from "lucide-react";

function formatarNota(valor: number) {
  return valor.toFixed(1).replace(".", ",");
}

function formatarData(valor: Date | string) {
  return new Intl.DateTimeFormat("pt-PT", { dateStyle: "medium" }).format(new Date(valor));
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

function Estrelas({ nota, tamanho = 14 }: { nota: number; tamanho?: number }) {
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

export function AvaliacoesMobile({
  pendentes,
  submetidas,
}: {
  pendentes: PendenteAvaliacao[];
  submetidas: AvaliacaoSubmetida[];
}) {
  const [emAvaliacao, setEmAvaliacao] = React.useState<string | null>(null);

  const total = submetidas.length;
  const media = total > 0 ? submetidas.reduce((s, av) => s + av.notaMedia, 0) / total : 0;
  const activo = pendentes.find((p) => p.id === emAvaliacao) ?? null;

  return (
    <div>
      <CabecalhoMovel
        titulo="Avaliações"
        descricao="Avalie os explicadores nas 5 dimensões pedagógicas."
      />

      {/* ÍNDICE */}
      <div className="rounded-[12px] bg-[#0A192F] p-4 text-white">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
              A sua média
            </p>
            <p className="mt-1 text-[28px] font-semibold leading-none tracking-tight tabular-nums">
              {total > 0 ? formatarNota(media) : "—"}
              {total > 0 && <span className="text-[14px] font-medium text-slate-400"> / 5,0</span>}
            </p>
            {total > 0 && (
              <div className="mt-2">
                <Estrelas nota={media} tamanho={13} />
              </div>
            )}
          </div>

          <div className="ml-auto grid grid-cols-2 gap-3 text-right">
            <div>
              <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                Feitas
              </p>
              <p className="mt-0.5 text-[16px] font-semibold tabular-nums">{total}</p>
            </div>
            <div>
              <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                Por fazer
              </p>
              <p
                className={cn(
                  "mt-0.5 text-[16px] font-semibold tabular-nums",
                  pendentes.length > 0 && "text-[#FF6E9C]",
                )}
              >
                {pendentes.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* POR AVALIAR */}
      <SeccaoMovel titulo="Por avaliar" />
      {pendentes.length === 0 ? (
        <div className={CARTAO_MOVEL}>
          <VazioMovel
            icone={CheckCheck}
            titulo="Não tem avaliações pendentes"
            descricao="Todos os seus explicadores já foram avaliados. Obrigado por manter a qualidade da rede."
          />
        </div>
      ) : (
        pendentes.map((pendente) => (
          <div
            key={pendente.id}
            className="mb-2.5 rounded-[12px] border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#07182E]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[12px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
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
            </div>

            <button
              type="button"
              onClick={() => setEmAvaliacao(emAvaliacao === pendente.id ? null : pendente.id)}
              className={cn(
                emAvaliacao === pendente.id ? BOTAO_NEUTRO_MOVEL : BOTAO_PRIMARIO_MOVEL,
                "mt-3 w-full",
              )}
            >
              {emAvaliacao === pendente.id ? "Fechar avaliação" : "Avaliar explicador"}
            </button>
          </div>
        ))
      )}

      {/* FORMULÁRIO */}
      {activo && (
        <div className="mt-3">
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

      {/* HISTÓRICO */}
      <SeccaoMovel titulo="Já submetidas" />
      {total === 0 ? (
        <div className={CARTAO_MOVEL}>
          <VazioMovel
            icone={Star}
            titulo="Ainda não submeteu avaliações"
            descricao="O seu parecer fica registado aqui e ajuda outras famílias a decidir."
          />
        </div>
      ) : (
        submetidas.map((av) => (
          <div
            key={av.id}
            className="mb-2.5 rounded-[12px] border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#07182E]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-semibold text-slate-900 dark:text-white">
                  {av.nomeProfessor}
                </p>
                <p className="truncate text-[11.5px] text-slate-400">
                  {av.disciplina} · {av.nomeAluno}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">{formatarData(av.criadoEm)}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[17px] font-semibold leading-none tabular-nums text-slate-900 dark:text-white">
                  {formatarNota(av.notaMedia)}
                  <span className="text-[11px] font-medium text-slate-400"> / 5</span>
                </p>
                <div className="mt-1.5 flex justify-end">
                  <Estrelas nota={av.notaMedia} tamanho={12} />
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-5 gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
              {[
                { k: "Pedag.", n: av.qualidadePedagogica },
                { k: "Pontual.", n: av.pontualidade },
                { k: "Comunic.", n: av.comunicacao },
                { k: "Adapt.", n: av.adaptacaoAluno },
                { k: "Profiss.", n: av.profissionalismo },
              ].map((item) => (
                <div key={item.k} className="text-center">
                  <p className="text-[9.5px] font-semibold text-slate-400">{item.k}</p>
                  <p className="mt-0.5 text-[12px] font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                    {item.n}
                  </p>
                </div>
              ))}
            </div>

            {av.comentario && (
              <p className="mt-2.5 line-clamp-3 text-[11.5px] italic leading-relaxed text-slate-500 dark:text-slate-400">
                &ldquo;{av.comentario}&rdquo;
              </p>
            )}
          </div>
        ))
      )}

      <Link
        href="/portal-encarregado/ocorrencias"
        className="mt-4 flex items-center gap-3 rounded-[12px] border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#07182E]"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
          <AlertCircle className="h-[16px] w-[16px]" />
        </span>
        <span className="min-w-0">
          <span className="block text-[12.5px] font-semibold text-slate-900 dark:text-white">
            Algo não correu bem?
          </span>
          <span className="block text-[11.5px] text-slate-400">
            Para um problema concreto numa aula, abra uma ocorrência.
          </span>
        </span>
        <ChipMovel tom="rosa" className="ml-auto">
          Abrir
        </ChipMovel>
      </Link>
    </div>
  );
}
