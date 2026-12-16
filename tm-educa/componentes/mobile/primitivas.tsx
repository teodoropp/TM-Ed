/** @format */

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ChevronRight, type LucideIcon } from "lucide-react";

/**
 * Vocabulário visual das páginas em telemóvel.
 *
 * O portal em computador usa painéis de 5px, cabeçalhos de 52px e tabelas.
 * No telemóvel nada disso funciona: aqui os cartões têm 12px de raio, as
 * linhas têm altura de toque e as tabelas dão lugar a listas. Estas peças
 * existem para que todas as páginas móveis falem a mesma língua.
 */

export const CARTAO_MOVEL =
  "overflow-hidden rounded-[12px] border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#07182E]";

/* ---------------------------------------------------------------- título */

export function CabecalhoMovel({
  titulo,
  descricao,
  acao,
}: {
  titulo: string;
  descricao?: string;
  acao?: React.ReactNode;
}) {
  return (
    <div className="mb-3.5 flex items-start gap-3">
      <div className="min-w-0 flex-1">
        <h1 className="text-[19px] font-semibold tracking-tight text-slate-900 dark:text-white">
          {titulo}
        </h1>
        {descricao && (
          <p className="mt-1 text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
            {descricao}
          </p>
        )}
      </div>
      {acao && <div className="shrink-0">{acao}</div>}
    </div>
  );
}

export function SeccaoMovel({
  titulo,
  acao,
  className,
}: {
  titulo: string;
  acao?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-2 mt-5 flex items-center gap-3 px-0.5 first:mt-0", className)}>
      <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{titulo}</h2>
      {acao && <div className="ml-auto">{acao}</div>}
    </div>
  );
}

/* ----------------------------------------------------------------- chips */

const CHIP_BASE =
  "inline-flex shrink-0 items-center rounded-[7px] border px-2 py-[3px] text-[10.5px] font-semibold";

export const TONS_CHIP = {
  neutro:
    "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
  rosa: "border-[#FF2D75]/30 bg-[#FF2D75]/[0.07] text-[#FF2D75]",
  verde:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300",
  ambar:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300",
  perigo:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300",
} as const;

export type TomChip = keyof typeof TONS_CHIP;

export function ChipMovel({
  children,
  tom = "neutro",
  className,
}: {
  children: React.ReactNode;
  tom?: TomChip;
  className?: string;
}) {
  return <span className={cn(CHIP_BASE, TONS_CHIP[tom], className)}>{children}</span>;
}

/* --------------------------------------------------------------- botões */

const BOTAO_BASE =
  "inline-flex h-10 items-center justify-center gap-2 rounded-[10px] px-4 text-[12.5px] font-semibold transition-colors active:opacity-90 disabled:opacity-50";

export const BOTAO_PRIMARIO_MOVEL = cn(BOTAO_BASE, "bg-[#FF2D75] text-white");
export const BOTAO_NEUTRO_MOVEL = cn(
  BOTAO_BASE,
  "border border-slate-200 bg-white text-slate-800 active:bg-slate-50 dark:border-slate-700 dark:bg-[#07182E] dark:text-slate-200",
);

/* ---------------------------------------------------------------- linhas */

export function LinhaMovel({
  icone: Icone,
  titulo,
  legenda,
  valor,
  sufixo,
  href,
  destaque,
  className,
}: {
  icone?: LucideIcon;
  titulo: React.ReactNode;
  legenda?: React.ReactNode;
  valor?: React.ReactNode;
  sufixo?: React.ReactNode;
  href?: string;
  destaque?: boolean;
  className?: string;
}) {
  const conteudo = (
    <>
      {Icone && (
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]",
            destaque
              ? "bg-[#FF2D75]/10 text-[#FF2D75]"
              : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300",
          )}
        >
          <Icone className="h-[16px] w-[16px]" />
        </span>
      )}

      <span className="min-w-0 flex-1">
        <span className="block truncate text-[12.5px] font-semibold text-slate-900 dark:text-white">
          {titulo}
        </span>
        {legenda && (
          <span className="mt-0.5 block truncate text-[11.5px] text-slate-400">{legenda}</span>
        )}
      </span>

      {valor && (
        <span className="shrink-0 text-right text-[12.5px] font-semibold tabular-nums text-slate-900 dark:text-white">
          {valor}
        </span>
      )}
      {sufixo}
      {href && <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />}
    </>
  );

  const classes = cn(
    "flex items-center gap-3 border-b border-slate-100 px-4 py-3 last:border-b-0 dark:border-slate-800",
    href && "active:bg-slate-50 dark:active:bg-slate-800/50",
    className,
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {conteudo}
      </Link>
    );
  }

  return <div className={classes}>{conteudo}</div>;
}

/* ------------------------------------------------------------- vazios */

export function VazioMovel({
  icone: Icone,
  titulo,
  descricao,
  acao,
}: {
  icone: LucideIcon;
  titulo: string;
  descricao?: string;
  acao?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[160px] flex-col items-center justify-center px-6 py-8 text-center">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
        <Icone className="h-[18px] w-[18px]" />
      </span>
      <p className="mt-3 text-[13px] font-semibold text-slate-800 dark:text-slate-100">{titulo}</p>
      {descricao && (
        <p className="mt-1 max-w-[280px] text-[11.5px] leading-relaxed text-slate-400">
          {descricao}
        </p>
      )}
      {acao && <div className="mt-4">{acao}</div>}
    </div>
  );
}

/* ------------------------------------------------------------- resumo */

export function ResumoMovel({
  rotulo,
  valor,
  legenda,
  lado,
  tom = "escuro",
}: {
  rotulo: string;
  valor: React.ReactNode;
  legenda?: React.ReactNode;
  lado?: { rotulo: string; valor: React.ReactNode };
  tom?: "escuro" | "claro";
}) {
  const escuro = tom === "escuro";

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[10px] px-4 py-4",
        escuro
          ? "border border-white/10 border-l-[3px] border-l-[#FF2D75] bg-gradient-to-br from-[#0A192F] via-[#0B1E38] to-[#071426] text-white shadow-sm"
          : "border border-slate-200 bg-white text-black dark:border-slate-800 dark:bg-[#07182E] dark:text-white",
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "text-[10.5px] font-bold uppercase tracking-widest",
              escuro ? "text-[#FF6E9C]" : "text-slate-500 dark:text-slate-400",
            )}
          >
            {rotulo}
          </p>
          <p className="mt-1.5 text-[25px] font-bold leading-none tracking-tight tabular-nums">
            {valor}
          </p>
          {legenda && (
            <p
              className={cn(
                "mt-2 text-[11.5px] font-medium",
                escuro ? "text-slate-300" : "text-slate-600 dark:text-slate-400",
              )}
            >
              {legenda}
            </p>
          )}
        </div>

        {lado && (
          <div
            className={cn(
              "shrink-0 border-l pl-4 text-right",
              escuro
                ? "border-white/15"
                : "border-slate-200 dark:border-slate-800",
            )}
          >
            <p
              className={cn(
                "text-[10px] font-semibold uppercase tracking-wider",
                escuro ? "text-slate-300" : "text-slate-500 dark:text-slate-400",
              )}
            >
              {lado.rotulo}
            </p>
            <p className="mt-1.5 text-[14px] font-bold tabular-nums">{lado.valor}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------- segmentado */

export function SegmentadoMovel({
  opcoes,
  activo,
  aoEscolher,
  className,
}: {
  opcoes: { id: string; rotulo: string; contador?: number }[];
  activo: string;
  aoEscolher: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex rounded-[10px] bg-slate-100 p-[3px] dark:bg-slate-800/70",
        className,
      )}
    >
      {opcoes.map((opcao) => {
        const sel = opcao.id === activo;
        return (
          <button
            key={opcao.id}
            type="button"
            onClick={() => aoEscolher(opcao.id)}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-[8px] px-2 py-[7px] text-[12px] font-semibold transition-colors",
              sel
                ? "bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.12)] dark:bg-[#07182E] dark:text-white"
                : "text-slate-500 dark:text-slate-400",
            )}
          >
            <span className="truncate">{opcao.rotulo}</span>
            {typeof opcao.contador === "number" && opcao.contador > 0 && (
              <span
                className={cn(
                  "flex h-[16px] min-w-[16px] items-center justify-center rounded-full px-1 text-[9.5px] font-bold",
                  sel ? "bg-[#FF2D75] text-white" : "bg-slate-300 text-white dark:bg-slate-600",
                )}
              >
                {opcao.contador}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
