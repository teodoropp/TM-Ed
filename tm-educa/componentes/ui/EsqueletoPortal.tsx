/** @format */

import * as React from "react";
import { cn } from "@/lib/utils";

export function BlocoEsqueleto({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-[8px] bg-slate-200/80 dark:bg-slate-800/80",
        className,
      )}
    />
  );
}

/** Efeito esqueleto para páginas iniciais de portal (Bento Grid mobile + desktop). */
export function EsqueletoInicioPortal() {
  return (
    <div
      className="container mx-auto max-w-7xl space-y-5 px-0 py-0 lg:px-8 lg:py-6"
      role="status"
      aria-label="A carregar painel"
    >
      {/* Mobile Skeleton */}
      <div className="space-y-4 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-2">
            <BlocoEsqueleto className="h-6 w-44" />
            <BlocoEsqueleto className="h-3.5 w-32" />
          </div>
          <BlocoEsqueleto className="h-9 w-24 rounded-[8px]" />
        </div>

        {/* Hero Próxima Aula */}
        <BlocoEsqueleto className="h-40 w-full rounded-[10px]" />

        {/* 2 Colunas KPI */}
        <div className="grid grid-cols-2 gap-3">
          <BlocoEsqueleto className="h-24 w-full rounded-[10px]" />
          <BlocoEsqueleto className="h-24 w-full rounded-[10px]" />
        </div>

        {/* Atalhos 2x2 */}
        <div className="grid grid-cols-2 gap-2.5">
          <BlocoEsqueleto className="h-12 w-full rounded-[10px]" />
          <BlocoEsqueleto className="h-12 w-full rounded-[10px]" />
          <BlocoEsqueleto className="h-12 w-full rounded-[10px]" />
          <BlocoEsqueleto className="h-12 w-full rounded-[10px]" />
        </div>

        {/* Lista */}
        <div className="space-y-2 rounded-[10px] border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#07182E]">
          <BlocoEsqueleto className="h-4 w-28" />
          <BlocoEsqueleto className="h-12 w-full" />
          <BlocoEsqueleto className="h-12 w-full" />
        </div>
      </div>

      {/* Desktop Bento Skeleton */}
      <div className="hidden space-y-5 lg:block">
        <div className="grid grid-cols-12 gap-5">
          <BlocoEsqueleto className="col-span-8 h-48 rounded-[8px]" />
          <BlocoEsqueleto className="col-span-4 h-48 rounded-[8px]" />
        </div>
        <div className="grid grid-cols-12 gap-5">
          <BlocoEsqueleto className="col-span-7 h-56 rounded-[8px]" />
          <BlocoEsqueleto className="col-span-5 h-56 rounded-[8px]" />
        </div>
        <div className="grid grid-cols-12 gap-5">
          <BlocoEsqueleto className="col-span-6 h-52 rounded-[8px]" />
          <BlocoEsqueleto className="col-span-6 h-52 rounded-[8px]" />
        </div>
      </div>
    </div>
  );
}

/** Efeito esqueleto para listas (Aulas, Pagamentos, Pedidos, Alunos). */
export function EsqueletoListaPortal() {
  return (
    <div
      className="container mx-auto max-w-7xl space-y-5 px-0 py-0 lg:px-8 lg:py-6"
      role="status"
      aria-label="A carregar lista"
    >
      <div className="space-y-2">
        <BlocoEsqueleto className="h-6 w-52" />
        <BlocoEsqueleto className="h-3.5 w-72 max-w-full" />
      </div>

      {/* Resumo */}
      <BlocoEsqueleto className="h-28 w-full rounded-[10px]" />

      {/* Separadores */}
      <BlocoEsqueleto className="h-10 w-full max-w-md rounded-[10px]" />

      {/* Cartões */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        <BlocoEsqueleto className="h-32 w-full rounded-[10px]" />
        <BlocoEsqueleto className="h-32 w-full rounded-[10px]" />
        <BlocoEsqueleto className="h-32 w-full rounded-[10px]" />
        <BlocoEsqueleto className="h-32 w-full rounded-[10px]" />
      </div>
    </div>
  );
}

/** Efeito esqueleto para tabelas e simuladores (Preçário). */
export function EsqueletoTabelaPortal() {
  return (
    <div
      className="container mx-auto max-w-7xl space-y-6 px-0 py-0 lg:px-8 lg:py-6"
      role="status"
      aria-label="A carregar conteúdo"
    >
      <div className="space-y-2">
        <BlocoEsqueleto className="h-7 w-60" />
        <BlocoEsqueleto className="h-4 w-96 max-w-full" />
      </div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-4">
        <BlocoEsqueleto className="h-24 w-full rounded-[10px]" />
        <BlocoEsqueleto className="h-24 w-full rounded-[10px]" />
        <BlocoEsqueleto className="h-24 w-full rounded-[10px]" />
        <BlocoEsqueleto className="h-24 w-full rounded-[10px]" />
      </div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        <BlocoEsqueleto className="h-28 w-full rounded-[10px]" />
        <BlocoEsqueleto className="h-28 w-full rounded-[10px]" />
        <BlocoEsqueleto className="h-28 w-full rounded-[10px]" />
      </div>

      <BlocoEsqueleto className="h-64 w-full rounded-[10px]" />
    </div>
  );
}

/** Efeito esqueleto para páginas de perfil em Bento Grid. */
export function EsqueletoPerfilPortal() {
  return (
    <div
      className="container mx-auto max-w-6xl space-y-5 px-0 py-0 lg:px-8 lg:py-6"
      role="status"
      aria-label="A carregar perfil"
    >
      <BlocoEsqueleto className="h-36 w-full rounded-[10px]" />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
        <BlocoEsqueleto className="h-52 rounded-[10px] md:col-span-5" />
        <BlocoEsqueleto className="h-52 rounded-[10px] md:col-span-7" />
        <BlocoEsqueleto className="h-44 rounded-[10px] md:col-span-7" />
        <BlocoEsqueleto className="h-44 rounded-[10px] md:col-span-5" />
      </div>
    </div>
  );
}
