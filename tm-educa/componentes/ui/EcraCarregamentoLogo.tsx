/** @format */

import * as React from "react";

interface EcraCarregamentoLogoProps {
  mensagem?: string;
  telaInteira?: boolean;
}

/**
 * Ecrã de carregamento institucional da TM-Educa:
 * apresenta a logo centrada e o símbolo de carregamento logo abaixo.
 */
export function EcraCarregamentoLogo({
  mensagem = "A carregar...",
  telaInteira = true,
}: EcraCarregamentoLogoProps) {
  return (
    <div
      className={
        telaInteira
          ? "flex min-h-[70vh] w-full flex-col items-center justify-center bg-slate-50 px-6 dark:bg-[#060a12]"
          : "flex min-h-[260px] w-full flex-col items-center justify-center px-6 py-12"
      }
      role="status"
      aria-live="polite"
      aria-label={mensagem}
    >
      <div className="flex flex-col items-center gap-6">
        {/* Logo TM-Educa (claro / escuro) */}
        <div className="flex items-center justify-center">
          <img
            src="/logo/logo-tmeduca.svg"
            alt="TM-Educa"
            className="h-12 w-auto dark:hidden"
          />
          <img
            src="/logo/logo-tmeduca-dark.svg"
            alt="TM-Educa"
            className="hidden h-12 w-auto dark:block"
          />
        </div>

        {/* Símbolo de carregamento abaixo da logo */}
        <div className="flex flex-col items-center gap-3">
          <span
            aria-hidden="true"
            className="h-8 w-8 animate-spin rounded-full border-[3px] border-slate-200 border-t-[#FF2D75] dark:border-slate-800 dark:border-t-[#FF2D75]"
          />
          <span className="text-xs font-medium tracking-wide text-slate-500 dark:text-slate-400">
            {mensagem}
          </span>
        </div>
      </div>
    </div>
  );
}
