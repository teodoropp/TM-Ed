/** @format */

"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LogoTMEduca } from "@/componentes/ui/logo-tmeduca";
import { useTema } from "@/componentes/layout/provedor-tema";
import { acaoEncerrarSessaoCliente } from "@/modulos/autenticacao/acoes";
import { notificarFuncionalidadeBloqueada } from "@/componentes/onboarding/GuiaOnboardingPortal";
import { AtivadorNotificacoesPush } from "@/componentes/notificacoes/AtivadorNotificacoesPush";
import { TransicaoPagina } from "@/componentes/animacao/TransicaoPagina";
import {
  BarraSuperiorMobile,
} from "@/componentes/layout/BarraSuperiorMobile";
import {
  BarraInferiorMobile,
  type ItemBarraInferior,
} from "@/componentes/layout/BarraInferiorMobile";
import {
  Search,
  Bell,
  Settings,
  Sun,
  Moon,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
  Lock,
  Home,
  User,
  Calendar,
  Clock,
  type LucideIcon,
} from "lucide-react";

export interface ItemMenuFlutuante {
  /** Nome do grupo a que o item pertence */
  grupo?: string;
  /** Rótulo completo (mostrado na barra lateral, pesquisa e menu mobile) */
  rotulo: string;
  /** Rótulo curto opcional */
  rotuloCurto?: string;
  descricao?: string;
  href: string;
  icone: LucideIcon;
  contador?: number;
  exato?: boolean;
  noTopo?: boolean;
}

interface ShellPortalFlutuanteProps {
  children: React.ReactNode;
  classeTipografia?: string;
  tituloPortal: string;
  rotaInicio: string;
  rotaPerfil: string;
  rotaNotificacoes?: string;
  nomeUtilizador?: string | null;
  emailUtilizador?: string | null;
  fotoUrl?: string | null;
  itens: ItemMenuFlutuante[];
  totalNotificacoes?: number;
  perfilBloqueado?: boolean;
  placeholderPesquisa?: string;
  maxWidthConteudo?: string;
  /**
   * Quando definido, o portal passa a ter casca própria de telemóvel:
   * barra superior lisa e barra inferior com os quatro destinos indicados.
   * Sem esta prop o comportamento mantém-se o de antes em todos os ecrãs.
   */
  itensBarraInferior?: ItemBarraInferior[];
  /** Opções mostradas na folha do botão central "Mais". */
  extrasBarraInferior?: ItemBarraInferior[];
}

export function ShellPortalFlutuante({
  children,
  classeTipografia = "portal-tipografia",
  tituloPortal,
  rotaInicio,
  rotaPerfil,
  rotaNotificacoes,
  nomeUtilizador,
  emailUtilizador,
  fotoUrl,
  itens,
  totalNotificacoes = 0,
  perfilBloqueado = false,
  placeholderPesquisa = "Pesquisar secções do portal...",
  maxWidthConteudo = "max-w-7xl",
  itensBarraInferior,
  extrasBarraInferior = [],
}: ShellPortalFlutuanteProps) {
  const temCascaMobile = Boolean(itensBarraInferior && itensBarraInferior.length > 0);
  const pathname = usePathname();
  const { tema, definirTema, montado } = useTema();
  const temaEscuro = !montado || tema === "dark";

  const [menuMobileAberto, setMenuMobileAberto] = React.useState(false);
  const [pesquisaAberta, setPesquisaAberta] = React.useState(false);
  const [notificacoesAbertas, setNotificacoesAbertas] = React.useState(false);
  const [termoPesquisa, setTermoPesquisa] = React.useState("");
  const [dropdownUtilizadorAberto, setDropdownUtilizadorAberto] =
    React.useState(false);
  const [opcoesExtrasAbertas, setOpcoesExtrasAbertas] = React.useState(false);
  const [cabecalhoVisivel, setCabecalhoVisivel] = React.useState(true);
  const ultimoScrollY = React.useRef(0);
  const [calendarioAberto, setCalendarioAberto] = React.useState(false);
  const [relogioAberto, setRelogioAberto] = React.useState(false);
  const [mesCalendario, setMesCalendario] = React.useState(() => new Date());
  const [dataHojeFormatada, setDataHojeFormatada] = React.useState("");
  const [horaAtual, setHoraAtual] = React.useState("");
  const [relogioDetalhado, setRelogioDetalhado] = React.useState({
    horas: "00",
    minutos: "00",
    segundos: "00",
    dataCompleta: "",
  });

  const refDropdown = React.useRef<HTMLDivElement>(null);
  const refAcoes = React.useRef<HTMLDivElement>(null);
  const refDataHora = React.useRef<HTMLDivElement>(null);
  const refInputPesquisa = React.useRef<HTMLInputElement>(null);
  const refNavLateral = React.useRef<HTMLElement>(null);
  const refsItensLateral = React.useRef<Record<string, HTMLElement | null>>({});
  const [indicadorAtivo, setIndicadorAtivo] = React.useState<{
    top: number;
    height: number;
    visivel: boolean;
  }>({ top: 0, height: 0, visivel: false });

  // Atualiza data e hora em tempo real (incluindo segundos)
  React.useEffect(() => {
    function atualizarDataHora() {
      try {
        const agora = new Date();
        const data = agora.toLocaleDateString("pt-AO", {
          weekday: "short",
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
        const dataLonga = agora.toLocaleDateString("pt-AO", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        });
        const hh = String(agora.getHours()).padStart(2, "0");
        const mm = String(agora.getMinutes()).padStart(2, "0");
        const ss = String(agora.getSeconds()).padStart(2, "0");
        setDataHojeFormatada(data.charAt(0).toUpperCase() + data.slice(1));
        setHoraAtual(`${hh}:${mm}`);
        setRelogioDetalhado({
          horas: hh,
          minutos: mm,
          segundos: ss,
          dataCompleta: dataLonga.charAt(0).toUpperCase() + dataLonga.slice(1),
        });
      } catch {
        setDataHojeFormatada("");
        setHoraAtual("");
      }
    }

    atualizarDataHora();
    const intervalo = setInterval(atualizarDataHora, 1000);
    return () => clearInterval(intervalo);
  }, []);

  React.useEffect(() => {
    if (pesquisaAberta) {
      const t = setTimeout(() => refInputPesquisa.current?.focus(), 120);
      return () => clearTimeout(t);
    }
  }, [pesquisaAberta]);

  React.useEffect(() => {
    function aoClicarFora(e: MouseEvent) {
      if (
        refDropdown.current &&
        !refDropdown.current.contains(e.target as Node)
      ) {
        setDropdownUtilizadorAberto(false);
      }
      if (refAcoes.current && !refAcoes.current.contains(e.target as Node)) {
        setPesquisaAberta(false);
        setNotificacoesAbertas(false);
      }
      if (
        refDataHora.current &&
        !refDataHora.current.contains(e.target as Node)
      ) {
        setCalendarioAberto(false);
        setRelogioAberto(false);
      }
    }
    function aoEsc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDropdownUtilizadorAberto(false);
        setPesquisaAberta(false);
        setNotificacoesAbertas(false);
        setCalendarioAberto(false);
        setRelogioAberto(false);
        setMenuMobileAberto(false);
      }
    }
    document.addEventListener("mousedown", aoClicarFora);
    document.addEventListener("keydown", aoEsc);
    return () => {
      document.removeEventListener("mousedown", aoClicarFora);
      document.removeEventListener("keydown", aoEsc);
    };
  }, []);

  // Esconde suavemente a barra superior ao descer e mostra novamente ao subir
  React.useEffect(() => {
    function aoRolar() {
      const atual = window.scrollY;
      const algumPainelAberto =
        pesquisaAberta ||
        notificacoesAbertas ||
        dropdownUtilizadorAberto ||
        calendarioAberto ||
        relogioAberto;

      if (algumPainelAberto || atual <= 24) {
        setCabecalhoVisivel(true);
        ultimoScrollY.current = atual;
        return;
      }

      const diferenca = atual - ultimoScrollY.current;
      if (diferenca > 6 && atual > 64) {
        setCabecalhoVisivel(false);
      } else if (diferenca < -6) {
        setCabecalhoVisivel(true);
      }

      ultimoScrollY.current = atual;
    }

    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, [
    pesquisaAberta,
    notificacoesAbertas,
    dropdownUtilizadorAberto,
    calendarioAberto,
    relogioAberto,
  ]);

  function estaAtivo(href: string, exato?: boolean): boolean {
    if (!pathname) return false;
    if (exato) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const iniciais = React.useMemo(() => {
    const partes = (nomeUtilizador || "Utilizador")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (partes.length >= 2) {
      return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
    }
    return (partes[0] || "U").slice(0, 2).toUpperCase();
  }, [nomeUtilizador]);

  const itensFiltradosPesquisa = React.useMemo(() => {
    const t = termoPesquisa.trim().toLowerCase();
    if (!t) return itens.slice(0, 6);
    return itens.filter(
      (i) =>
        i.rotulo.toLowerCase().includes(t) ||
        (i.descricao && i.descricao.toLowerCase().includes(t)),
    );
  }, [itens, termoPesquisa]);

  async function terminarSessao() {
    try {
      await acaoEncerrarSessaoCliente();
    } catch {
      // ignora
    }
    window.location.href = "/entrar";
  }

  const itensNotificacoes = React.useMemo(
    () => itens.filter((i) => (i.contador ?? 0) > 0),
    [itens],
  );

  const gruposOrganizados = React.useMemo(() => {
    const mapa = new Map<string, ItemMenuFlutuante[]>();
    for (const item of itens) {
      const chave = item.grupo || "Geral";
      const lista = mapa.get(chave) || [];
      lista.push(item);
      mapa.set(chave, lista);
    }
    return Array.from(mapa.entries()).map(([rotulo, itensGrupo]) => ({
      rotulo,
      itens: itensGrupo,
    }));
  }, [itens]);

  // Atualiza suavemente a posição do indicador deslizante do item ativo
  React.useLayoutEffect(() => {
    const itemAtivo = itens.find((i) => estaAtivo(i.href, i.exato));
    if (!itemAtivo) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIndicadorAtivo((prev) => ({ ...prev, visivel: false }));
      return;
    }
    const el = refsItensLateral.current[itemAtivo.href];
    const nav = refNavLateral.current;
    if (!el || !nav) return;

    const atualizar = () => {
      const rectEl = el.getBoundingClientRect();
      const rectNav = nav.getBoundingClientRect();
      setIndicadorAtivo({
        top: rectEl.top - rectNav.top + nav.scrollTop,
        height: rectEl.height,
        visivel: true,
      });
    };

    atualizar();
    window.addEventListener("resize", atualizar);
    return () => window.removeEventListener("resize", atualizar);
  }, [pathname, itens]);

  const acoesExpandidas = pesquisaAberta || notificacoesAbertas;

  const corFundoPagina = temaEscuro ? "#050C18" : "#f1f5f9";

  return (
    <div
      className={cn(
        "min-h-screen flex bg-[#f1f5f9] dark:bg-[#050C18] transition-colors duration-300",
        classeTipografia,
      )}>
      {/* MENU LATERAL ESQUERDO FIXO */}
      <aside
        aria-label={`Menu lateral — ${tituloPortal}`}
        className="hidden lg:flex lg:w-[244px] shrink-0 flex-col bg-[#0A192F] dark:bg-[#040B14] text-white sticky top-0 h-screen select-none z-30">
        {/* TOPO DA LATERAL INTEGRADO E ALINHADO COM A BARRA SUPERIOR */}
        <div className="flex h-16 shrink-0 items-center px-5 border-b border-white/10">
          <Link
            href={perfilBloqueado ? rotaPerfil : rotaInicio}
            aria-label={tituloPortal}
            className="inline-flex items-center gap-2 transition-opacity hover:opacity-90">
            <LogoTMEduca tamanho="sm" variante="horizontal" corTexto="claro" />
          </Link>
        </div>

        {/* OPÇÕES DO PORTAL ORGANIZADAS POR GRUPO COM TRANSIÇÃO DESLIZANTE SUAVE */}
        <nav
          ref={refNavLateral}
          className="relative flex-1 overflow-y-auto sem-barra pl-4 pr-0 pt-4 pb-4 space-y-4">
          {/* Indicador deslizante suave do item ativo (borda de 5px) */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute left-4 right-0 z-0 rounded-l-[5px] bg-[#f1f5f9] dark:bg-[#050C18] transition-[top,height,opacity] duration-300 ease-out",
              indicadorAtivo.visivel ? "opacity-100" : "opacity-0",
            )}
            style={{
              top: indicadorAtivo.top,
              height: indicadorAtivo.height,
            }}>
            <span
              className="pointer-events-none absolute right-0 -top-[5px] h-[5px] w-[5px]"
              style={{
                background: `radial-gradient(circle at 0 0, transparent 5px, ${corFundoPagina} 5.4px)`,
              }}
            />
            <span
              className="pointer-events-none absolute right-0 -bottom-[5px] h-[5px] w-[5px]"
              style={{
                background: `radial-gradient(circle at 0 100%, transparent 5px, ${corFundoPagina} 5.4px)`,
              }}
            />
          </div>

          {gruposOrganizados.map((grupo) => (
            <div key={grupo.rotulo} className="relative z-10 space-y-1">
              <p className="px-3.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400/80">
                {grupo.rotulo}
              </p>

              {grupo.itens.map((item) => {
                const Icone = item.icone;
                const ativo = estaAtivo(item.href, item.exato);
                const ehPerfil = item.href === rotaPerfil;
                const bloqueado = perfilBloqueado && !ehPerfil;

                if (bloqueado) {
                  return (
                    <div key={item.href} className="pr-4">
                      <button
                        type="button"
                        onClick={() =>
                          notificarFuncionalidadeBloqueada(item.rotulo)
                        }
                        title="Complete primeiro o seu perfil para desbloquear"
                        aria-disabled="true"
                        className="flex w-full items-center gap-2.5 rounded-[5px] bg-transparent px-3.5 py-2.5 text-left text-xs text-slate-500 opacity-50 cursor-not-allowed">
                        <Icone className="h-4 w-4 shrink-0" />
                        <span className="truncate flex-1">{item.rotulo}</span>
                        <Lock className="h-3.5 w-3.5 shrink-0" />
                      </button>
                    </div>
                  );
                }

                return (
                  <div
                    key={item.href}
                    ref={(el) => {
                      refsItensLateral.current[item.href] = el;
                    }}
                    className="pr-4">
                    <Link
                      href={item.href}
                      data-onboarding-menu-perfil={
                        ehPerfil ? "true" : undefined
                      }
                      className={cn(
                        "flex items-center gap-2.5 rounded-[5px] bg-transparent px-3.5 py-2.5 text-xs transition-colors duration-300",
                        ativo
                          ? "font-semibold text-[#0A192F] dark:text-white"
                          : "text-slate-300 hover:text-white",
                        perfilBloqueado &&
                          ehPerfil &&
                          !ativo &&
                          "ring-1 ring-[#FF2D75] text-white",
                      )}>
                      <Icone
                        className={cn(
                          "h-4 w-4 shrink-0 transition-colors duration-300",
                          ativo ? "text-[#FF2D75]" : "text-slate-400",
                        )}
                      />
                      <span className="truncate flex-1">{item.rotulo}</span>
                      {perfilBloqueado && ehPerfil ? (
                        <span className="rounded-[4px] bg-[#FF2D75] px-2 py-0.5 text-[9px] font-semibold uppercase text-white">
                          Completar
                        </span>
                      ) : (item.contador ?? 0) > 0 ? (
                        <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF2D75] px-1.5 text-[10px] font-semibold text-white">
                          {item.contador}
                        </span>
                      ) : null}
                    </Link>
                  </div>
                );
              })}
            </div>
          ))}
        </nav>

        {/* RODAPÉ DA LATERAL: OPÇÕES EXTRAS RECOLHÍVEIS + UTILIZADOR */}
        <div className="px-4 pb-4 pt-2 border-t border-white/10">
          {/* Menu expansível (Modo Claro/Escuro e Voltar ao Site só aparecem ao clicar em expandir) */}
          <div
            className={cn(
              "overflow-hidden transition-all duration-300 ease-in-out",
              opcoesExtrasAbertas
                ? "max-h-28 opacity-100 mb-2"
                : "max-h-0 opacity-0",
            )}>
            <div className="space-y-1 pb-2 border-b border-white/10">
              <button
                type="button"
                onClick={() => definirTema(temaEscuro ? "light" : "dark")}
                className="flex w-full items-center gap-2.5 rounded-full bg-transparent px-3 py-1.5 text-xs text-slate-300 transition-colors hover:text-white cursor-pointer">
                {temaEscuro ? (
                  <Sun className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                ) : (
                  <Moon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                )}
                <span className="truncate">
                  {temaEscuro ? "Modo Claro" : "Modo Escuro"}
                </span>
              </button>

              <Link
                href="/"
                className="flex w-full items-center gap-2.5 rounded-full bg-transparent px-3 py-1.5 text-xs text-slate-300 transition-colors hover:text-white">
                <Home className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="truncate">Voltar ao Site</span>
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            {fotoUrl ? (
              <img
                src={fotoUrl}
                alt={nomeUtilizador || "Utilizador"}
                className="h-8 w-8 rounded-full object-cover border border-white/20 shrink-0"
              />
            ) : (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FF2D75] text-[11px] font-semibold text-white">
                {iniciais}
              </div>
            )}

            <button
              type="button"
              onClick={() => setOpcoesExtrasAbertas((v) => !v)}
              title={
                opcoesExtrasAbertas ? "Recolher opções" : "Expandir opções"
              }
              className="min-w-0 flex-1 text-left leading-tight cursor-pointer group">
              <p className="truncate text-xs font-medium text-white flex items-center gap-1">
                <span className="truncate">
                  {nomeUtilizador || tituloPortal}
                </span>
                {opcoesExtrasAbertas ? (
                  <ChevronDown className="h-3 w-3 shrink-0 text-slate-400 group-hover:text-white" />
                ) : (
                  <ChevronUp className="h-3 w-3 shrink-0 text-slate-400 group-hover:text-white" />
                )}
              </p>
              <p className="truncate text-[10px] text-slate-400">
                {emailUtilizador || "tmeduca.ao"}
              </p>
            </button>

            <button
              type="button"
              onClick={terminarSessao}
              title="Terminar Sessão"
              aria-label="Terminar Sessão"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-[#FF2D75] hover:text-white cursor-pointer">
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* PAINEL PRINCIPAL DIREITO SEM BORDAS */}
      <div className="flex-1 min-w-0 min-h-screen flex flex-col bg-[#f1f5f9] dark:bg-[#050C18]">
        {/* BARRA SUPERIOR INTELIGENTE: DESAPARECE AO DESCER, REAPARECE AO SUBIR */}
        {temCascaMobile && (
          <BarraSuperiorMobile
            nomeUtilizador={nomeUtilizador}
            emailUtilizador={emailUtilizador}
            fotoUrl={fotoUrl}
            iniciais={iniciais}
            rotaInicio={rotaInicio}
            rotaPerfil={rotaPerfil}
            rotaNotificacoes={rotaNotificacoes}
            totalNotificacoes={totalNotificacoes}
            tituloPortal={tituloPortal}
            aoAbrirMenu={() => setMenuMobileAberto(true)}
          />
        )}

        <header
          className={cn(
            "sticky top-0 z-40 h-16 flex items-center bg-transparent px-2.5 sm:px-6 lg:px-8 transition-all duration-300 ease-in-out",
            temCascaMobile && "hidden lg:flex",
            cabecalhoVisivel
              ? "translate-y-0 opacity-100"
              : "-translate-y-full opacity-0 pointer-events-none",
          )}>
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2 sm:gap-3">
            {/* ESQUERDA: HAMBÚRGUER MOBILE + CARD DE DATA E HORA NO DESKTOP */}
            <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={() => setMenuMobileAberto(true)}
                aria-label="Abrir menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-black shadow-xs lg:hidden dark:border-slate-700 dark:bg-[#07182E] dark:text-white cursor-pointer">
                <Menu className="h-4 w-4" />
              </button>

              <Link
                href={perfilBloqueado ? rotaPerfil : rotaInicio}
                className="flex lg:hidden h-10 shrink-0 items-center whitespace-nowrap rounded-full border border-slate-300 bg-white px-3 shadow-xs sm:px-3.5 dark:border-slate-700 dark:bg-[#07182E]">
                <LogoTMEduca
                  tamanho="sm"
                  variante="horizontal"
                  corTexto={temaEscuro ? "claro" : "escuro"}
                />
              </Link>

              {/* Card Expansível de Data (Calendário) e Hora (Relógio com segundos) */}
              {(() => {
                const dataHoraExpandida = calendarioAberto || relogioAberto;
                const hoje = new Date();
                const anoVis = mesCalendario.getFullYear();
                const mesVis = mesCalendario.getMonth();
                const primeiroDiaSemana = new Date(anoVis, mesVis, 1).getDay();
                const totalDiasMes = new Date(anoVis, mesVis + 1, 0).getDate();
                const tituloMes = mesCalendario.toLocaleDateString("pt-AO", {
                  month: "long",
                  year: "numeric",
                });
                const celulas: Array<number | null> = [
                  ...Array(primeiroDiaSemana).fill(null),
                  ...Array.from({ length: totalDiasMes }, (_, i) => i + 1),
                ];

                return (
                  <div
                    ref={refDataHora}
                    className="hidden lg:block relative h-10 min-w-[248px]">
                    <div
                      className={cn(
                        "absolute left-0 top-0 z-50 overflow-hidden border border-slate-300 bg-white text-black shadow-xs transition-all duration-300 ease-out dark:border-slate-800 dark:bg-[#07182E] dark:text-slate-200",
                        dataHoraExpandida
                          ? "w-[280px] rounded-[18px] shadow-xl border-slate-400 dark:border-slate-700"
                          : "w-max rounded-[20px] hover:border-slate-400 dark:hover:border-slate-700",
                      )}>
                      {/* Barra superior fixa: Data clicável | Hora clicável */}
                      <div className="flex h-10 items-center justify-between gap-2 px-3 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setRelogioAberto(false);
                            setCalendarioAberto((v) => !v);
                          }}
                          title="Abrir calendário"
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors cursor-pointer",
                            calendarioAberto
                              ? "text-[#FF2D75] bg-[#FF2D75]/10"
                              : "hover:text-[#FF2D75]",
                          )}>
                          <Calendar className="h-3.5 w-3.5 text-[#FF2D75] shrink-0" />
                          <span className="font-medium whitespace-nowrap">
                            {dataHojeFormatada || tituloPortal}
                          </span>
                        </button>

                        {horaAtual && (
                          <>
                            <span className="h-3.5 w-px bg-slate-300 dark:bg-slate-700 shrink-0" />
                            <button
                              type="button"
                              onClick={() => {
                                setCalendarioAberto(false);
                                setRelogioAberto((v) => !v);
                              }}
                              title="Ver hora, minutos e segundos"
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full px-2 py-1 font-medium tabular-nums transition-colors cursor-pointer",
                                relogioAberto
                                  ? "text-[#FF2D75] bg-[#FF2D75]/10"
                                  : "hover:text-[#FF2D75]",
                              )}>
                              <Clock className="h-3.5 w-3.5 text-[#FF2D75] shrink-0" />
                              <span>{horaAtual}</span>
                            </button>
                          </>
                        )}
                      </div>

                      {/* Área expansível: CALENDÁRIO */}
                      <div
                        className={cn(
                          "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
                          calendarioAberto
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0 pointer-events-none",
                        )}>
                        <div className="overflow-hidden">
                          <div className="mx-2 border-t border-slate-200 dark:border-slate-800" />
                          <div className="p-3 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <button
                                type="button"
                                onClick={() =>
                                  setMesCalendario(
                                    new Date(anoVis, mesVis - 1, 1),
                                  )
                                }
                                aria-label="Mês anterior"
                                className="flex h-7 w-7 items-center justify-center rounded-full text-black hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer">
                                <ChevronLeft className="h-3.5 w-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => setMesCalendario(new Date())}
                                title="Voltar ao mês atual"
                                className="text-xs font-semibold capitalize text-black hover:text-[#FF2D75] dark:text-white cursor-pointer">
                                {tituloMes}
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setMesCalendario(
                                    new Date(anoVis, mesVis + 1, 1),
                                  )
                                }
                                aria-label="Próximo mês"
                                className="flex h-7 w-7 items-center justify-center rounded-full text-black hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer">
                                <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-neutral-600 dark:text-slate-400">
                              {["D", "S", "T", "Q", "Q", "S", "S"].map(
                                (diaSemana, idx) => (
                                  <span key={idx}>{diaSemana}</span>
                                ),
                              )}
                            </div>

                            <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
                              {celulas.map((dia, idx) => {
                                if (!dia) return <span key={idx} />;
                                const ehHoje =
                                  dia === hoje.getDate() &&
                                  mesVis === hoje.getMonth() &&
                                  anoVis === hoje.getFullYear();
                                return (
                                  <span
                                    key={idx}
                                    className={cn(
                                      "flex h-7 w-7 mx-auto items-center justify-center rounded-full tabular-nums",
                                      ehHoje
                                        ? "bg-[#FF2D75] font-semibold text-white"
                                        : "text-black dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800",
                                    )}>
                                    {dia}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Área expansível: RELÓGIO (HORAS, MINUTOS E SEGUNDOS) */}
                      <div
                        className={cn(
                          "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
                          relogioAberto
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0 pointer-events-none",
                        )}>
                        <div className="overflow-hidden">
                          <div className="mx-2 border-t border-slate-200 dark:border-slate-800" />
                          <div className="p-4 text-center space-y-3">
                            <div className="grid grid-cols-3 gap-2">
                              <div className="py-1.5">
                                <span className="block text-2xl font-semibold tabular-nums text-black dark:text-white">
                                  {relogioDetalhado.horas}
                                </span>
                                <span className="block text-[10px] uppercase tracking-wider text-neutral-600 dark:text-slate-400 mt-0.5">
                                  Horas
                                </span>
                              </div>
                              <div className="py-1.5">
                                <span className="block text-2xl font-semibold tabular-nums text-black dark:text-white">
                                  {relogioDetalhado.minutos}
                                </span>
                                <span className="block text-[10px] uppercase tracking-wider text-neutral-600 dark:text-slate-400 mt-0.5">
                                  Minutos
                                </span>
                              </div>
                              <div className="py-1.5">
                                <span className="block text-2xl font-semibold tabular-nums text-[#FF2D75]">
                                  {relogioDetalhado.segundos}
                                </span>
                                <span className="block text-[10px] uppercase tracking-wider text-neutral-600 dark:text-slate-400 mt-0.5">
                                  Segundos
                                </span>
                              </div>
                            </div>

                            {relogioDetalhado.dataCompleta && (
                              <p className="text-[11px] text-neutral-700 dark:text-slate-400">
                                {relogioDetalhado.dataCompleta}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* DIREITA: CÁPSULA EXPANSÍVEL DE AÇÕES (PESQUISA + NOTIFICAÇÕES) + CÁPSULA DO UTILIZADOR */}
            <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-2.5">
              <div
                ref={refAcoes}
                className={cn(
                  "relative h-10 transition-all duration-300 ease-out",
                  perfilBloqueado
                    ? "w-[46px]"
                    : pesquisaAberta
                      ? "w-[min(260px,calc(100vw-7rem))] sm:w-[320px]"
                      : "w-[80px] sm:w-[116px]",
                )}>
                <div
                  className={cn(
                    "absolute right-0 top-0 z-50 overflow-hidden border border-slate-300 bg-white shadow-xs transition-all duration-300 ease-out dark:border-slate-800 dark:bg-[#07182E]",
                    acoesExpandidas
                      ? "w-[min(290px,calc(100vw-1.25rem))] sm:w-[330px] rounded-[18px] shadow-xl border-slate-400 dark:border-slate-700"
                      : "w-full rounded-[20px] hover:border-slate-400 dark:hover:border-slate-700",
                  )}>
                  {/* Linha superior fixa da cápsula de ações */}
                  <div className="flex h-10 items-center justify-end gap-1 px-1.5">
                    {!perfilBloqueado && (
                      <div className="flex items-center flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            setNotificacoesAbertas(false);
                            setDropdownUtilizadorAberto(false);
                            setPesquisaAberta((v) => !v);
                          }}
                          aria-label="Pesquisar"
                          title="Pesquisar"
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer",
                            pesquisaAberta
                              ? "text-[#FF2D75] bg-[#FF2D75]/10"
                              : "text-black hover:bg-slate-100 hover:text-[#FF2D75] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white",
                          )}>
                          <Search className="h-4 w-4" />
                        </button>

                        <div
                          className={cn(
                            "overflow-hidden transition-all duration-300 ease-out flex items-center flex-1",
                            pesquisaAberta
                              ? "opacity-100 pl-1.5 pr-1"
                              : "w-0 opacity-0 pointer-events-none",
                          )}>
                          <input
                            ref={refInputPesquisa}
                            type="text"
                            value={termoPesquisa}
                            onChange={(e) => setTermoPesquisa(e.target.value)}
                            placeholder={placeholderPesquisa}
                            className="w-full bg-transparent text-xs text-black placeholder:text-neutral-500 focus:outline-none dark:text-white dark:placeholder:text-slate-400"
                          />
                          {termoPesquisa && (
                            <button
                              type="button"
                              onClick={() => setTermoPesquisa("")}
                              className="ml-1 text-neutral-600 hover:text-black dark:text-slate-400 dark:hover:text-white cursor-pointer"
                              aria-label="Limpar pesquisa">
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {!perfilBloqueado && (
                      <button
                        type="button"
                        onClick={() => {
                          setPesquisaAberta(false);
                          setDropdownUtilizadorAberto(false);
                          setNotificacoesAbertas((v) => !v);
                        }}
                        aria-label="Notificações"
                        title="Notificações"
                        className={cn(
                          "relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer",
                          notificacoesAbertas
                            ? "text-[#FF2D75] bg-[#FF2D75]/10"
                            : "text-black hover:bg-slate-100 hover:text-[#FF2D75] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white",
                        )}>
                        <Bell className="h-4 w-4" />
                        {totalNotificacoes > 0 && (
                          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#FF2D75]" />
                        )}
                      </button>
                    )}

                    <Link
                      href={rotaPerfil}
                      onClick={() => {
                        setPesquisaAberta(false);
                        setNotificacoesAbertas(false);
                      }}
                      title="Perfil e definições"
                      className={cn(
                        "h-8 w-8 shrink-0 items-center justify-center rounded-full text-black transition-colors hover:bg-slate-100 hover:text-[#FF2D75] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white",
                        perfilBloqueado ? "flex" : "hidden sm:flex",
                      )}>
                      <Settings className="h-4 w-4" />
                    </Link>
                  </div>

                  {/* Área expansível integrada da PESQUISA */}
                  <div
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
                      pesquisaAberta
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0 pointer-events-none",
                    )}>
                    <div className="overflow-hidden">
                      <div className="mx-2 border-t border-slate-200 dark:border-slate-800" />
                      <div className="p-1.5 space-y-0.5 max-h-64 overflow-y-auto sem-barra">
                        {itensFiltradosPesquisa.length > 0 ? (
                          itensFiltradosPesquisa.map((item) => {
                            const Icone = item.icone;
                            return (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => {
                                  setPesquisaAberta(false);
                                  setTermoPesquisa("");
                                }}
                                className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-xs text-black transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/70">
                                <Icone className="h-3.5 w-3.5 shrink-0 text-[#FF2D75]" />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate font-medium">
                                    {item.rotulo}
                                  </p>
                                  {item.descricao && (
                                    <p className="truncate text-[10px] text-neutral-600 dark:text-slate-400">
                                      {item.descricao}
                                    </p>
                                  )}
                                </div>
                              </Link>
                            );
                          })
                        ) : (
                          <p className="px-3 py-3 text-xs text-neutral-600 dark:text-slate-400 text-center">
                            Nenhum resultado encontrado.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Área expansível integrada das NOTIFICAÇÕES */}
                  <div
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
                      notificacoesAbertas
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0 pointer-events-none",
                    )}>
                    <div className="overflow-hidden">
                      <div className="mx-2 border-t border-slate-200 dark:border-slate-800" />
                      <div className="flex items-center justify-between px-3.5 pt-2.5 pb-1">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-700 dark:text-slate-400">
                          Notificações
                        </span>
                        {totalNotificacoes > 0 && (
                          <span className="rounded-full bg-[#FF2D75] px-2 py-0.5 text-[10px] font-semibold text-white">
                            {totalNotificacoes} pendente
                            {totalNotificacoes > 1 ? "s" : ""}
                          </span>
                        )}
                      </div>

                      <div className="px-2.5 pt-2">
                        <AtivadorNotificacoesPush modo="compacto" />
                      </div>

                      <div className="p-1.5 space-y-1 max-h-64 overflow-y-auto sem-barra">
                        {itensNotificacoes.length > 0 ? (
                          itensNotificacoes.map((item) => {
                            const Icone = item.icone;
                            return (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setNotificacoesAbertas(false)}
                                className="flex items-start gap-2.5 rounded-[10px] px-3 py-2.5 text-xs text-black transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/70">
                                <Icone className="mt-0.5 h-4 w-4 shrink-0 text-[#FF2D75]" />
                                <div className="min-w-0 flex-1">
                                  <p className="font-medium leading-snug">
                                    {item.rotulo}
                                  </p>
                                  <p className="mt-0.5 text-[11px] text-neutral-700 dark:text-slate-400">
                                    Tem {item.contador} item
                                    {(item.contador ?? 0) > 1 ? "s" : ""}{" "}
                                    pendente
                                    {(item.contador ?? 0) > 1 ? "s" : ""}.
                                    Clique para abrir.
                                  </p>
                                </div>
                                <span className="mt-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF2D75] px-1.5 text-[10px] font-semibold text-white">
                                  {item.contador}
                                </span>
                              </Link>
                            );
                          })
                        ) : (
                          <div className="px-3 py-4 text-center">
                            <p className="text-xs font-medium text-black dark:text-slate-200">
                              Sem novas notificações
                            </p>
                            <p className="mt-0.5 text-[11px] text-neutral-700 dark:text-slate-400">
                              Está tudo em dia na sua conta.
                            </p>
                          </div>
                        )}
                      </div>

                      {rotaNotificacoes && (
                        <>
                          <div className="mx-2 border-t border-slate-200 dark:border-slate-800" />
                          <div className="p-1.5">
                            <Link
                              href={rotaNotificacoes}
                              onClick={() => setNotificacoesAbertas(false)}
                              className="block w-full rounded-[10px] px-3 py-2 text-center text-xs font-medium text-[#FF2D75] transition-colors hover:bg-[#FF2D75]/10">
                              Ver todas as pendências
                            </Link>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Cápsula Expansível do Utilizador (expande suavemente revelando as opções integradas) */}
              <div
                ref={refDropdown}
                className="relative h-10 min-w-[44px] sm:min-w-[215px]">
                <div
                  className={cn(
                    "absolute right-0 top-0 z-50 w-max sm:w-full min-w-[44px] overflow-hidden border border-slate-300 bg-white shadow-xs transition-all duration-300 ease-out dark:border-slate-800 dark:bg-[#07182E]",
                    dropdownUtilizadorAberto
                      ? "min-w-[215px] rounded-[18px] shadow-xl border-slate-400 dark:border-slate-700"
                      : "rounded-[20px] hover:border-slate-400 dark:hover:border-slate-700",
                  )}>
                  {/* Cabeçalho fixo do card (Avatar + Nome + Email + Seta) */}
                  <button
                    type="button"
                    onClick={() => {
                      setPesquisaAberta(false);
                      setNotificacoesAbertas(false);
                      setDropdownUtilizadorAberto((v) => !v);
                    }}
                    className="flex h-10 w-full items-center gap-2.5 pl-1.5 pr-3 cursor-pointer">
                    {fotoUrl ? (
                      <img
                        src={fotoUrl}
                        alt={nomeUtilizador || "Utilizador"}
                        className="h-7 w-7 shrink-0 rounded-full object-cover border border-slate-300 dark:border-slate-700"
                      />
                    ) : (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FF2D75] text-[10px] font-semibold text-white">
                        {iniciais}
                      </div>
                    )}

                    <div
                      className={cn(
                        "flex-1 text-left leading-tight min-w-0",
                        dropdownUtilizadorAberto ? "block" : "hidden sm:block",
                      )}>
                      <p className="truncate text-xs font-medium text-black dark:text-white">
                        {nomeUtilizador || tituloPortal}
                      </p>
                      <p className="truncate text-[10px] text-neutral-700 dark:text-slate-400">
                        {emailUtilizador || "tmeduca.ao"}
                      </p>
                    </div>

                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 shrink-0 text-neutral-700 dark:text-slate-400 transition-transform duration-300",
                        dropdownUtilizadorAberto
                          ? "block rotate-180"
                          : "hidden sm:block",
                      )}
                    />
                  </button>

                  {/* Área expansível integrada dentro do mesmo card */}
                  <div
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
                      dropdownUtilizadorAberto
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0 pointer-events-none",
                    )}>
                    <div className="overflow-hidden">
                      <div className="mx-2 border-t border-slate-200 dark:border-slate-800" />
                      <div className="p-1.5 space-y-0.5">
                        <Link
                          href={rotaPerfil}
                          onClick={() => setDropdownUtilizadorAberto(false)}
                          className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-xs text-black transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/70">
                          <User className="h-3.5 w-3.5 text-[#FF2D75]" />O Meu
                          Perfil
                        </Link>

                        <button
                          type="button"
                          onClick={() =>
                            definirTema(temaEscuro ? "light" : "dark")
                          }
                          className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-xs text-black transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/70 cursor-pointer">
                          {temaEscuro ? (
                            <Sun className="h-3.5 w-3.5 text-[#FF2D75]" />
                          ) : (
                            <Moon className="h-3.5 w-3.5 text-[#0A192F]" />
                          )}
                          {temaEscuro ? "Modo Claro" : "Modo Escuro"}
                        </button>

                        <Link
                          href="/"
                          onClick={() => setDropdownUtilizadorAberto(false)}
                          className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-xs text-black transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/70">
                          <Home className="h-3.5 w-3.5 text-[#0A192F] dark:text-slate-400" />
                          Voltar ao Site
                        </Link>
                      </div>

                      <div className="mx-2 border-t border-slate-200 dark:border-slate-800" />
                      <div className="p-1.5">
                        <button
                          type="button"
                          onClick={terminarSessao}
                          className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-xs text-[#FF2D75] transition-colors hover:bg-[#FF2D75]/10 cursor-pointer">
                          <LogOut className="h-3.5 w-3.5" />
                          Terminar Sessão
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* CONTEÚDO PRINCIPAL */}
        <main
          className={cn(
            "flex-1 w-full overflow-x-clip mx-auto px-3 pb-8 pt-2 sm:px-6 lg:px-8",
            temCascaMobile &&
              "px-4 pt-4 pb-[calc(84px+env(safe-area-inset-bottom))] lg:px-8 lg:pt-2 lg:pb-8",
            maxWidthConteudo,
          )}>
          <TransicaoPagina>{children}</TransicaoPagina>
        </main>

        {temCascaMobile && itensBarraInferior && (
          <BarraInferiorMobile
            itens={itensBarraInferior}
            extras={extrasBarraInferior}
          />
        )}
      </div>

      {/* DRAWER MOBILE */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden transition-opacity duration-300",
          menuMobileAberto
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none",
        )}>
        <div
          onClick={() => setMenuMobileAberto(false)}
          className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        />
        <div
          className={cn(
            "absolute top-0 bottom-0 left-0 w-[280px] max-w-[85vw] bg-[#0A192F] text-white shadow-2xl flex flex-col transition-transform duration-300",
            menuMobileAberto ? "translate-x-0" : "-translate-x-full",
          )}>
          <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
            <LogoTMEduca tamanho="sm" variante="horizontal" corTexto="claro" />
            <button
              type="button"
              onClick={() => setMenuMobileAberto(false)}
              aria-label="Fechar menu"
              className="rounded-full p-1.5 text-slate-300 hover:bg-white/10 cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-3 space-y-1">
            {itens.map((item) => {
              const Icone = item.icone;
              const ativo = estaAtivo(item.href, item.exato);
              const ehPerfil = item.href === rotaPerfil;
              const bloqueado = perfilBloqueado && !ehPerfil;

              if (bloqueado) {
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() =>
                      notificarFuncionalidadeBloqueada(item.rotulo)
                    }
                    className="flex w-full items-center gap-3 rounded-full bg-transparent px-3.5 py-2.5 text-left text-xs text-slate-500 opacity-50 cursor-not-allowed">
                    <Icone className="h-4 w-4 shrink-0" />
                    <span className="truncate flex-1">{item.rotulo}</span>
                    <Lock className="h-3.5 w-3.5 shrink-0" />
                  </button>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuMobileAberto(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-full px-3.5 py-2.5 text-xs transition-colors",
                    ativo
                      ? "bg-[#FF2D75] text-white font-semibold"
                      : "bg-transparent text-slate-300 hover:text-white",
                  )}>
                  <Icone className="h-4 w-4 shrink-0" />
                  <span className="truncate flex-1">{item.rotulo}</span>
                  {(item.contador ?? 0) > 0 && (
                    <span className="rounded-full bg-[#FF2D75] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      {item.contador}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-white/10 p-3 space-y-2">
            <button
              type="button"
              onClick={terminarSessao}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#FF2D75] bg-transparent px-3 py-2 text-xs font-medium text-white transition-all duration-500 hover:bg-[#FF2D75] cursor-pointer">
              <LogOut className="h-3.5 w-3.5" />
              Terminar Sessão
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
