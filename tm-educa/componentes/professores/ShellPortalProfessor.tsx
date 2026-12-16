"use client";

import * as React from "react";
import {
  LayoutDashboard,
  Calendar,
  GraduationCap,
  Users,
  Inbox,
  Clock,
  DollarSign,
  UserCheck,
  MessageSquare,
  Building2,
  type LucideIcon,
} from "lucide-react";
import {
  GRUPOS_NAVEGACAO_PROFESSOR,
  type GrupoNavegacaoProfessor,
  type ChaveContadorProfessor,
  type NomeIconeProfessor,
} from "@/configuracao/navegacao-professor";
import type { EstadoOnboarding } from "@/modulos/autenticacao/onboarding";
import {
  GuiaOnboardingPortal,
  type DadosIniciaisOnboardingProfessor,
} from "@/componentes/onboarding/GuiaOnboardingPortal";
import {
  ShellPortalFlutuante,
  type ItemMenuFlutuante,
} from "@/componentes/layout/ShellPortalFlutuante";
import type { ItemBarraInferior } from "@/componentes/layout/BarraInferiorMobile";

const MAPA_ICONES: Record<NomeIconeProfessor, LucideIcon> = {
  dashboard: LayoutDashboard,
  agenda: Calendar,
  aulas: GraduationCap,
  alunos: Users,
  propostas: Inbox,
  disponibilidade: Clock,
  remuneracoes: DollarSign,
  perfil: UserCheck,
  comunicacao: MessageSquare,
  escola: Building2,
};

const ROTULOS_CURTOS_TOPO: Record<string, string> = {
  "/portal-professor": "Início",
  "/portal-professor/agenda": "Agenda",
  "/portal-professor/aulas": "Aulas",
  "/portal-professor/alunos": "Alunos",
  "/portal-professor/propostas": "Propostas",
  "/portal-professor/remuneracoes": "Finanças",
};

interface ContextoMenuProfessor {
  recolhido: boolean;
  alternarRecolha: () => void;
  menuMobileAberto: boolean;
  setMenuMobileAberto: (aberto: boolean) => void;
}

const ContextoMenu = React.createContext<ContextoMenuProfessor | null>(null);

export function useMenuProfessor(): ContextoMenuProfessor {
  const contexto = React.useContext(ContextoMenu);
  if (!contexto) {
    throw new Error(
      "useMenuProfessor deve ser usado dentro de um ShellPortalProfessor."
    );
  }
  return contexto;
}

interface ShellPortalProfessorProps {
  children: React.ReactNode;
  nomeUtilizador?: string | null;
  emailUtilizador?: string | null;
  fotoUrl?: string | null;
  grupos?: GrupoNavegacaoProfessor[];
  contadores?: Partial<Record<ChaveContadorProfessor, number>>;
  aoTerminarSessao?: () => void | Promise<void>;
  estadoOnboarding?: EstadoOnboarding;
  dadosOnboardingProfessor?: DadosIniciaisOnboardingProfessor;
}

export function ShellPortalProfessor({
  children,
  nomeUtilizador,
  emailUtilizador,
  fotoUrl,
  grupos = GRUPOS_NAVEGACAO_PROFESSOR,
  contadores = {},
  estadoOnboarding,
  dadosOnboardingProfessor,
}: ShellPortalProfessorProps) {
  const [recolhido, setRecolhido] = React.useState(false);
  const [menuMobileAberto, setMenuMobileAberto] = React.useState(false);

  const perfilBloqueado = estadoOnboarding
    ? !estadoOnboarding.perfilCompleto
    : false;

  const itensFlutuantes: ItemMenuFlutuante[] = React.useMemo(
    () =>
      grupos.flatMap((g) =>
        g.itens.map((item) => ({
          grupo: g.rotulo,
          rotulo: item.rotulo,
          rotuloCurto: ROTULOS_CURTOS_TOPO[item.href],
          descricao: item.descricao,
          href: item.href,
          icone: MAPA_ICONES[item.icone],
          contador: item.contador ? contadores[item.contador] ?? 0 : 0,
          exato: item.exato,
          noTopo: Boolean(ROTULOS_CURTOS_TOPO[item.href]),
        }))
      ),
    [grupos, contadores]
  );

  const totalNotificacoes =
    (contadores.propostas ?? 0) + (contadores.aulasHoje ?? 0);

  /* Quatro destinos da barra inferior em telemóvel. */
  const itensBarraInferior: ItemBarraInferior[] = React.useMemo(
    () => [
      { rotulo: "Início", href: "/portal-professor", icone: LayoutDashboard, exato: true },
      {
        rotulo: "Agenda",
        href: "/portal-professor/agenda",
        icone: Calendar,
        contador: contadores.aulasHoje ?? 0,
      },
      { rotulo: "Aulas", href: "/portal-professor/aulas", icone: GraduationCap },
      {
        rotulo: "Propostas",
        href: "/portal-professor/propostas",
        icone: Inbox,
        contador: contadores.propostas ?? 0,
      },
    ],
    [contadores.aulasHoje, contadores.propostas],
  );

  const extrasBarraInferior: ItemBarraInferior[] = React.useMemo(
    () => [
      { rotulo: "Alunos", href: "/portal-professor/alunos", icone: Users },
      { rotulo: "Comunicação", href: "/portal-professor/comunicacao", icone: MessageSquare },
      { rotulo: "Horários", href: "/portal-professor/disponibilidade", icone: Clock },
      { rotulo: "Remunerações", href: "/portal-professor/remuneracoes", icone: DollarSign },
      { rotulo: "Perfil", href: "/portal-professor/perfil", icone: UserCheck },
    ],
    [],
  );

  return (
    <ContextoMenu.Provider
      value={{
        recolhido,
        alternarRecolha: () => setRecolhido((v) => !v),
        menuMobileAberto,
        setMenuMobileAberto,
      }}
    >
      <ShellPortalFlutuante
        classeTipografia="portal-tipografia"
        tituloPortal="Portal do Professor"
        rotaInicio="/portal-professor"
        rotaPerfil="/portal-professor/perfil"
        rotaNotificacoes="/portal-professor/propostas"
        nomeUtilizador={nomeUtilizador}
        emailUtilizador={emailUtilizador}
        fotoUrl={fotoUrl}
        itens={itensFlutuantes}
        totalNotificacoes={totalNotificacoes}
        perfilBloqueado={perfilBloqueado}
        placeholderPesquisa="Pesquisar agenda, alunos, aulas..."
        itensBarraInferior={perfilBloqueado ? undefined : itensBarraInferior}
        extrasBarraInferior={extrasBarraInferior}
      >
        <div className="px-0 py-0 lg:px-1 lg:py-4">
          {estadoOnboarding ? (
            <GuiaOnboardingPortal
              estado={estadoOnboarding}
              nomeUtilizador={nomeUtilizador}
              emailUtilizador={emailUtilizador}
              dadosProfessor={dadosOnboardingProfessor}
            >
              {children}
            </GuiaOnboardingPortal>
          ) : (
            children
          )}
        </div>
      </ShellPortalFlutuante>
    </ContextoMenu.Provider>
  );
}
