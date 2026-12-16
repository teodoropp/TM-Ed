/** @format */

"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LogoTMEduca } from "@/componentes/ui/logo-tmeduca";
import { useTema } from "@/componentes/layout/provedor-tema";
import { acaoEncerrarSessaoCliente } from "@/modulos/autenticacao/acoes";
import { AtivadorNotificacoesPush } from "@/componentes/notificacoes/AtivadorNotificacoesPush";
import { Menu, Bell, User, Moon, Sun, LogOut, ChevronRight } from "lucide-react";

interface BarraSuperiorMobileProps {
  nomeUtilizador?: string | null;
  emailUtilizador?: string | null;
  fotoUrl?: string | null;
  iniciais: string;
  rotaInicio: string;
  rotaPerfil: string;
  rotaNotificacoes?: string;
  totalNotificacoes?: number;
  tituloPortal: string;
  aoAbrirMenu: () => void;
}

/**
 * Barra superior do portal em telemóvel: menu à esquerda, marca ao centro e
 * perfil à direita. O perfil não navega — desce um painel da própria barra.
 */
export function BarraSuperiorMobile({
  nomeUtilizador,
  emailUtilizador,
  fotoUrl,
  iniciais,
  rotaInicio,
  rotaPerfil,
  rotaNotificacoes,
  totalNotificacoes = 0,
  tituloPortal,
  aoAbrirMenu,
}: BarraSuperiorMobileProps) {
  const pathname = usePathname();
  const { tema, definirTema, montado } = useTema();
  const temaEscuro = !montado || tema === "dark";
  const [painelAberto, setPainelAberto] = React.useState(false);

  React.useEffect(() => {
    setPainelAberto(false);
  }, [pathname]);

  const LINHA =
    "flex items-center gap-3 border-b border-slate-100 px-5 py-3.5 text-[13px] text-slate-700 last:border-b-0 active:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:active:bg-slate-800/60";

  return (
    <header className="sticky top-0 z-40 lg:hidden">
      <div className="relative flex h-14 items-center border-b border-slate-200 bg-white px-1.5 dark:border-slate-800 dark:bg-[#07182E]">
        <button
          type="button"
          onClick={aoAbrirMenu}
          aria-label="Abrir menu"
          className="flex h-11 w-11 items-center justify-center rounded-[11px] text-[#0A192F] active:bg-slate-100 dark:text-white dark:active:bg-slate-800"
        >
          <Menu className="h-[21px] w-[21px]" />
        </button>

        <Link
          href={rotaInicio}
          aria-label={tituloPortal}
          className="pointer-events-auto absolute left-1/2 flex -translate-x-1/2 items-center"
        >
          <LogoTMEduca
            tamanho="sm"
            variante="horizontal"
            corTexto={temaEscuro ? "claro" : "escuro"}
          />
        </Link>

        <button
          type="button"
          onClick={() => setPainelAberto((v) => !v)}
          aria-label="Perfil e opções"
          aria-expanded={painelAberto}
          className="ml-auto flex h-11 w-11 items-center justify-center"
        >
          <span className="relative">
            {fotoUrl ? (
              <img
                src={fotoUrl}
                alt={nomeUtilizador || "Utilizador"}
                className="h-[30px] w-[30px] rounded-full border border-slate-300 object-cover dark:border-slate-700"
              />
            ) : (
              <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#FF2D75] text-[11px] font-bold text-white">
                {iniciais}
              </span>
            )}
            {totalNotificacoes > 0 && (
              <span className="absolute -right-0.5 -top-0.5 h-[9px] w-[9px] rounded-full border-2 border-white bg-[#FF2D75] dark:border-[#07182E]" />
            )}
          </span>
        </button>
      </div>

      {/* PAINEL QUE DESCE DA BARRA */}
      <button
        type="button"
        aria-label="Fechar opções do perfil"
        onClick={() => setPainelAberto(false)}
        className={cn(
          "fixed inset-0 top-14 z-30 bg-[#0A192F]/35 transition-opacity duration-200",
          painelAberto ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <div
        className={cn(
          "absolute inset-x-0 top-14 z-40 origin-top border-b border-slate-200 bg-white shadow-[0_16px_30px_rgba(10,25,47,0.14)] transition-all duration-250 ease-out dark:border-slate-800 dark:bg-[#07182E]",
          painelAberto
            ? "translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-3 opacity-0",
        )}
      >
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
          {fotoUrl ? (
            <img
              src={fotoUrl}
              alt={nomeUtilizador || "Utilizador"}
              className="h-10 w-10 rounded-full border border-slate-300 object-cover dark:border-slate-700"
            />
          ) : (
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FF2D75] text-[13px] font-bold text-white">
              {iniciais}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-[13.5px] font-semibold text-slate-900 dark:text-white">
              {nomeUtilizador || tituloPortal}
            </p>
            <p className="truncate text-[11.5px] text-slate-400">
              {emailUtilizador || "tmeduca.ao"}
            </p>
          </div>
        </div>

        <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <AtivadorNotificacoesPush modo="compacto" />
        </div>

        <Link href={rotaPerfil} className={LINHA}>
          <User className="h-[17px] w-[17px] text-slate-400" />O meu perfil
          <ChevronRight className="ml-auto h-4 w-4 text-slate-300" />
        </Link>

        {rotaNotificacoes && (
          <Link href={rotaNotificacoes} className={LINHA}>
            <Bell className="h-[17px] w-[17px] text-slate-400" />
            Notificações
            {totalNotificacoes > 0 ? (
              <span className="ml-auto flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#FF2D75] px-1.5 text-[10.5px] font-bold text-white">
                {totalNotificacoes}
              </span>
            ) : (
              <ChevronRight className="ml-auto h-4 w-4 text-slate-300" />
            )}
          </Link>
        )}

        <button
          type="button"
          onClick={() => definirTema(temaEscuro ? "light" : "dark")}
          className={cn(LINHA, "w-full text-left")}
        >
          {temaEscuro ? (
            <Sun className="h-[17px] w-[17px] text-slate-400" />
          ) : (
            <Moon className="h-[17px] w-[17px] text-slate-400" />
          )}
          {temaEscuro ? "Modo claro" : "Modo escuro"}
        </button>

        <button
          type="button"
          onClick={() => acaoEncerrarSessaoCliente()}
          className={cn(LINHA, "w-full text-left font-semibold text-[#FF2D75]")}
        >
          <LogOut className="h-[17px] w-[17px] text-[#FF2D75]" />
          Terminar sessão
        </button>
      </div>
    </header>
  );
}
