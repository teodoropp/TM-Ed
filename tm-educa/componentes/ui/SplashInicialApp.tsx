/** @format */

"use client";

import * as React from "react";

/**
 * Ecrã inicial de carregamento (Splash) da aplicação.
 * Sempre que a app abre ou recarrega, apresenta a logo centrada
 * com o símbolo de carregamento em baixo e desaparece suavemente
 * assim que a interface está pronta.
 */
export function SplashInicialApp() {
  const [visivel, setVisivel] = React.useState(true);
  const [aDesaparecer, setADesaparecer] = React.useState(false);

  React.useEffect(() => {
    const t1 = window.setTimeout(() => {
      setADesaparecer(true);
    }, 350);

    const t2 = window.setTimeout(() => {
      setVisivel(false);
    }, 650);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (!visivel) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white transition-opacity duration-300 dark:bg-[#060a12] ${
        aDesaparecer ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      role="status"
      aria-label="A carregar TM-Educa"
    >
      <div className="flex flex-col items-center gap-6">
        <img
          src="/logo/logo-tmeduca.svg"
          alt="TM-Educa"
          className="h-14 w-auto dark:hidden"
        />
        <img
          src="/logo/logo-tmeduca-dark.svg"
          alt="TM-Educa"
          className="hidden h-14 w-auto dark:block"
        />

        <span
          aria-hidden="true"
          className="h-8 w-8 animate-spin rounded-full border-[3px] border-slate-200 border-t-[#FF2D75] dark:border-slate-800 dark:border-t-[#FF2D75]"
        />
      </div>
    </div>
  );
}
