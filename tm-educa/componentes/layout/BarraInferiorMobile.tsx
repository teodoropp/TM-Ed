/** @format */

"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ChevronRight, Plus, X, type LucideIcon } from "lucide-react";

export interface ItemBarraInferior {
  rotulo: string;
  href: string;
  icone: LucideIcon;
  contador?: number;
  exato?: boolean;
}

interface BarraInferiorMobileProps {
  /** Quatro destinos principais: dois à esquerda e dois à direita do botão central. */
  itens: ItemBarraInferior[];
  /** Opções apresentadas na folha que abre ao tocar em "Mais". */
  extras: ItemBarraInferior[];
  /** Rótulo do botão central. */
  rotuloCentral?: string;
}

function estaAtivo(pathname: string, item: ItemBarraInferior) {
  if (item.exato) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/**
 * Barra de navegação inferior do portal em telemóvel.
 *
 * O fundo é desenhado em três partes (painel · onda · painel) para que a
 * curva central nunca se deforme com a largura do ecrã, e o botão "Mais"
 * assenta sobre essa onda, elevado acima da barra.
 */
export function BarraInferiorMobile({
  itens,
  extras,
  rotuloCentral = "Mais",
}: BarraInferiorMobileProps) {
  const pathname = usePathname();
  const [folhaAberta, setFolhaAberta] = React.useState(false);

  const esquerda = itens.slice(0, 2);
  const direita = itens.slice(2, 4);

  // Fecha a folha sempre que a rota muda.
  React.useEffect(() => {
    setFolhaAberta(false);
  }, [pathname]);

  // Impede o fundo de deslizar enquanto a folha está aberta.
  React.useEffect(() => {
    if (!folhaAberta) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = anterior;
    };
  }, [folhaAberta]);

  const botao = (item: ItemBarraInferior) => {
    const ativo = estaAtivo(pathname, item);
    const Icone = item.icone;

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setFolhaAberta(false)}
        className={cn(
          "relative flex h-14 flex-col items-center justify-center gap-[3px] text-[9.5px] font-semibold transition-colors",
          ativo ? "text-[#FF2D75]" : "text-slate-500 dark:text-slate-400",
        )}
      >
        {ativo && (
          <span className="absolute top-0 h-[3px] w-7 rounded-b-[4px] bg-[#FF2D75]" />
        )}
        <span className="relative">
          <Icone className="h-5 w-5" />
          {typeof item.contador === "number" && item.contador > 0 && (
            <span className="absolute -right-2 -top-1.5 flex h-[15px] min-w-[15px] items-center justify-center rounded-full border-[1.5px] border-white bg-[#FF2D75] px-1 text-[9px] font-bold text-white dark:border-[#07182E]">
              {item.contador > 9 ? "9+" : item.contador}
            </span>
          )}
        </span>
        {item.rotulo}
      </Link>
    );
  };

  return (
    <>
      {/* FOLHA DE OPÇÕES EXTRA */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          folhaAberta ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!folhaAberta}
      >
        <button
          type="button"
          aria-label="Fechar opções"
          onClick={() => setFolhaAberta(false)}
          className={cn(
            "absolute inset-0 bg-[#0A192F]/45 transition-opacity duration-250",
            folhaAberta ? "opacity-100" : "opacity-0",
          )}
        />

        <div
          className={cn(
            "absolute inset-x-0 bottom-0 rounded-t-[20px] border-t border-slate-200 bg-white pb-[calc(96px+env(safe-area-inset-bottom))] transition-transform duration-300 ease-out dark:border-slate-800 dark:bg-[#07182E]",
            folhaAberta ? "translate-y-0" : "translate-y-full",
          )}
        >
          <div className="flex justify-center pt-2.5">
            <span className="h-1 w-10 rounded-full bg-slate-200 dark:bg-slate-700" />
          </div>

          <p className="px-5 pb-2 pt-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Mais opções
          </p>

          <div className="divide-y divide-slate-200/80 px-5 pb-2 dark:divide-slate-800">
            {extras.map((extra) => {
              const Icone = extra.icone;
              const ativo = estaAtivo(pathname, extra);

              return (
                <Link
                  key={extra.href}
                  href={extra.href}
                  onClick={() => setFolhaAberta(false)}
                  className="flex items-center gap-3.5 py-3.5 transition-opacity active:opacity-70"
                >
                  <Icone
                    className={cn(
                      "h-[18px] w-[18px] shrink-0",
                      ativo ? "text-[#FF2D75]" : "text-[#0A192F] dark:text-slate-300",
                    )}
                  />
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate text-[13.5px]",
                      ativo
                        ? "font-semibold text-[#FF2D75]"
                        : "font-medium text-black dark:text-white",
                    )}
                  >
                    {extra.rotulo}
                  </span>
                  {typeof extra.contador === "number" && extra.contador > 0 && (
                    <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#FF2D75] px-1.5 text-[10px] font-bold text-white">
                      {extra.contador > 9 ? "9+" : extra.contador}
                    </span>
                  )}
                  <ChevronRight
                    className={cn(
                      "h-4 w-4 shrink-0",
                      ativo ? "text-[#FF2D75]" : "text-slate-300 dark:text-slate-600",
                    )}
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* BARRA */}
      <nav
        aria-label="Navegação principal"
        className="fixed inset-x-0 bottom-0 z-[51] pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {/* Fundo em três partes: painel · onda · painel */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end">
          <div className="h-14 flex-1 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#07182E]" />
          <svg
            width="92"
            height="76"
            viewBox="0 0 92 76"
            fill="none"
            className="h-[76px] w-[92px] shrink-0"
            aria-hidden="true"
          >
            <path
              d="M0 20 H14 C26 20 24 0 46 0 C68 0 66 20 78 20 H92 V76 H0 Z"
              className="fill-white dark:fill-[#07182E]"
            />
            <path
              d="M0 20 H14 C26 20 24 0 46 0 C68 0 66 20 78 20 H92"
              strokeWidth="1"
              className="stroke-slate-200 dark:stroke-slate-800"
            />
          </svg>
          <div className="h-14 flex-1 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#07182E]" />
        </div>

        {/* Destinos */}
        <div className="relative grid h-14 grid-cols-5">
          {esquerda.map(botao)}

          <div className="flex items-start justify-center">
            <button
              type="button"
              onClick={() => setFolhaAberta((v) => !v)}
              aria-label={folhaAberta ? "Fechar opções" : rotuloCentral}
              aria-expanded={folhaAberta}
              className="-mt-7 flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[#FF2D75] text-white shadow-[0_6px_16px_rgba(255,45,117,0.42)] transition-transform duration-200 active:scale-95"
            >
              {folhaAberta ? (
                <X className="h-[22px] w-[22px]" />
              ) : (
                <Plus className="h-[22px] w-[22px]" />
              )}
            </button>
          </div>

          {direita.map(botao)}
        </div>
      </nav>
    </>
  );
}
