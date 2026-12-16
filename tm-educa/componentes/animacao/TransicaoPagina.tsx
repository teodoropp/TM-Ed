/** @format */

"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

/**
 * Transição fluida de página baseada no pathname real.
 * Garante que TODA navegação (tanto no site público quanto dentro dos portais)
 * dispara uma entrada suave a 60 FPS + linha de progresso rápida no topo.
 */
export function TransicaoPagina({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [barraAtiva, setBarraAtiva] = React.useState(false);

  React.useEffect(() => {
    setBarraAtiva(true);
    const t = window.setTimeout(() => setBarraAtiva(false), 450);
    return () => window.clearTimeout(t);
  }, [pathname]);

  return (
    <>
      {barraAtiva && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[2.5px] overflow-hidden"
        >
          <div className="tm-route-bar h-full w-full bg-gradient-to-r from-[#FF2D75] via-[#ff6ea0] to-[#FF2D75]" />
        </div>
      )}
      <div key={pathname} className="tm-route-enter flex-1 flex flex-col">
        {children}
      </div>
    </>
  );
}
