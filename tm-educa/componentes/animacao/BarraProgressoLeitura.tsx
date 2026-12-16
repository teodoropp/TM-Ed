/** @format */

"use client";

import * as React from "react";
import { ArrowUp } from "lucide-react";

/**
 * Barra fina de progresso de leitura no topo da página pública +
 * botão flutuante suave "Voltar ao topo" após deslizar.
 */
export function BarraProgressoLeitura() {
  const [progresso, setProgresso] = React.useState(0);
  const [mostrarTopo, setMostrarTopo] = React.useState(false);

  React.useEffect(() => {
    let rafId = 0;

    const atualizar = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const alturaTotal =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = alturaTotal > 0 ? Math.min(100, Math.max(0, (scrollTop / alturaTotal) * 100)) : 0;
      setProgresso(pct);
      setMostrarTopo(scrollTop > 520);
    };

    const aoRolar = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(atualizar);
    };

    atualizar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => {
      window.removeEventListener("scroll", aoRolar);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Barra de progresso fixa no topo */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2.5px] bg-transparent"
      >
        <div
          className="h-full bg-gradient-to-r from-[#FF2D75] via-[#ff5c93] to-[#FF2D75] shadow-[0_0_10px_rgba(255,45,117,0.6)] transition-[width] duration-150 ease-out"
          style={{ width: `${progresso}%` }}
        />
      </div>

      {/* Botão flutuante Voltar ao topo */}
      <button
        type="button"
        aria-label="Voltar ao topo"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={`fixed bottom-24 right-5 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/80 bg-white/95 text-[#0A192F] shadow-lg backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#FF2D75] hover:text-[#FF2D75] active:scale-95 dark:border-slate-700 dark:bg-[#07182E]/95 dark:text-white ${
          mostrarTopo
            ? "translate-y-0 opacity-100 pointer-events-auto"
            : "translate-y-4 opacity-0 pointer-events-none"
        }`}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </>
  );
}
