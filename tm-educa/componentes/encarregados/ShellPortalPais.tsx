"use client";

import * as React from "react";
import {
  LayoutDashboard,
  GraduationCap,
  ClipboardList,
  CalendarClock,
  Star,
  CreditCard,
  Calculator,
  ShieldAlert,
  UserCog,
  FileSignature,
  FolderArchive,
  Building2,
  type LucideIcon,
} from "lucide-react";
import {
  GRUPOS_NAVEGACAO_PAIS,
  type GrupoNavegacaoPais,
  type ChaveContadorPais,
  type NomeIconePais,
} from "@/configuracao/navegacao-pais";
import type { EstadoOnboarding } from "@/modulos/autenticacao/onboarding";
import {
  GuiaOnboardingPortal,
  type DadosIniciaisOnboardingEncarregado,
} from "@/componentes/onboarding/GuiaOnboardingPortal";
import {
  ShellPortalFlutuante,
  type ItemMenuFlutuante,
} from "@/componentes/layout/ShellPortalFlutuante";
import type { ItemBarraInferior } from "@/componentes/layout/BarraInferiorMobile";

const MAPA_ICONES: Record<NomeIconePais, LucideIcon> = {
  dashboard: LayoutDashboard,
  filhos: GraduationCap,
  escola: Building2,
  pedidos: ClipboardList,
  acompanhamentos: CalendarClock,
  avaliacoes: Star,
  pagamentos: CreditCard,
  precos: Calculator,
  contratos: FileSignature,
  documentos: FolderArchive,
  ocorrencias: ShieldAlert,
  perfil: UserCog,
};

const ROTULOS_CURTOS_TOPO: Record<string, string> = {
  "/portal-encarregado": "Início",
  "/portal-encarregado/alunos": "Filhos",
  "/portal-encarregado/pedidos": "Pedidos",
  "/portal-encarregado/acompanhamentos": "Aulas",
  "/portal-encarregado/pagamentos": "Pagamentos",
  "/portal-encarregado/contratos": "Contratos",
};

interface ContextoMenuPais {
  recolhido: boolean;
  alternarRecolha: () => void;
  menuMobileAberto: boolean;
  setMenuMobileAberto: (aberto: boolean) => void;
}

export const ContextoMenuPais = React.createContext<ContextoMenuPais | null>(
  null
);

export function ProvedorMenuPais({ children }: { children: React.ReactNode }) {
  const [recolhido, setRecolhido] = React.useState(false);
  const [menuMobileAberto, setMenuMobileAberto] = React.useState(false);

  const valor = React.useMemo(
    () => ({
      recolhido,
      alternarRecolha: () => setRecolhido((v) => !v),
      menuMobileAberto,
      setMenuMobileAberto,
    }),
    [recolhido, menuMobileAberto]
  );

  return (
    <ContextoMenuPais.Provider value={valor}>
      {children}
    </ContextoMenuPais.Provider>
  );
}

export function useMenuPais(): ContextoMenuPais {
  const contexto = React.useContext(ContextoMenuPais);
  if (!contexto) {
    throw new Error(
      "useMenuPais tem de ser utilizado dentro de ProvedorMenuPais."
    );
  }
  return contexto;
}

interface ShellPortalPaisProps {
  children: React.ReactNode;
  nomeUtilizador?: string | null;
  emailUtilizador?: string | null;
  fotoUrl?: string | null;
  grupos?: GrupoNavegacaoPais[];
  contadores?: Partial<Record<ChaveContadorPais, number>>;
  aoTerminarSessao?: () => void | Promise<void>;
  estadoOnboarding?: EstadoOnboarding;
  dadosOnboardingEncarregado?: DadosIniciaisOnboardingEncarregado;
}

export function ShellPortalPais({
  children,
  nomeUtilizador,
  emailUtilizador,
  fotoUrl,
  grupos = GRUPOS_NAVEGACAO_PAIS,
  contadores = {},
  estadoOnboarding,
  dadosOnboardingEncarregado,
}: ShellPortalPaisProps) {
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
    (contadores.pagamentos ?? 0) + (contadores.avaliacoes ?? 0);

  /* Quatro destinos da barra inferior (dois de cada lado do botão central). */
  const itensBarraInferior: ItemBarraInferior[] = React.useMemo(
    () => [
      { rotulo: "Início", href: "/portal-encarregado", icone: LayoutDashboard, exato: true },
      { rotulo: "Filhos", href: "/portal-encarregado/alunos", icone: GraduationCap },
      { rotulo: "Aulas", href: "/portal-encarregado/acompanhamentos", icone: CalendarClock },
      {
        rotulo: "Pagar",
        href: "/portal-encarregado/pagamentos",
        icone: CreditCard,
        contador: contadores.pagamentos ?? 0,
      },
    ],
    [contadores.pagamentos],
  );

  /* Resto do portal, na folha do botão central. */
  const extrasBarraInferior: ItemBarraInferior[] = React.useMemo(
    () => [
      { rotulo: "Vida Escolar", href: "/portal-encarregado/escola", icone: Building2 },
      { rotulo: "Pedidos", href: "/portal-encarregado/pedidos", icone: ClipboardList },
      {
        rotulo: "Avaliações",
        href: "/portal-encarregado/avaliacoes",
        icone: Star,
        contador: contadores.avaliacoes ?? 0,
      },
      { rotulo: "Preçário", href: "/portal-encarregado/precos", icone: Calculator },
      { rotulo: "Contratos", href: "/portal-encarregado/contratos", icone: FileSignature },
      { rotulo: "Documentos", href: "/portal-encarregado/documentos", icone: FolderArchive },
      { rotulo: "Ocorrências", href: "/portal-encarregado/ocorrencias", icone: ShieldAlert },
      { rotulo: "Perfil", href: "/portal-encarregado/perfil", icone: UserCog },
    ],
    [contadores.avaliacoes],
  );

  return (
    <ProvedorMenuPais>
      <ShellPortalFlutuante
        classeTipografia="portal-tipografia"
        tituloPortal="Portal dos Pais"
        rotaInicio="/portal-encarregado"
        rotaPerfil="/portal-encarregado/perfil"
        rotaNotificacoes="/portal-encarregado/pagamentos"
        nomeUtilizador={nomeUtilizador}
        emailUtilizador={emailUtilizador}
        fotoUrl={fotoUrl}
        itens={itensFlutuantes}
        totalNotificacoes={totalNotificacoes}
        perfilBloqueado={perfilBloqueado}
        placeholderPesquisa="Pesquisar educandos, aulas, faturas..."
        maxWidthConteudo="max-w-none"
        itensBarraInferior={perfilBloqueado ? undefined : itensBarraInferior}
        extrasBarraInferior={extrasBarraInferior}
      >
        {estadoOnboarding ? (
          <GuiaOnboardingPortal
            estado={estadoOnboarding}
            nomeUtilizador={nomeUtilizador}
            emailUtilizador={emailUtilizador}
            dadosEncarregado={dadosOnboardingEncarregado}
          >
            {children}
          </GuiaOnboardingPortal>
        ) : (
          children
        )}
      </ShellPortalFlutuante>
    </ProvedorMenuPais>
  );
}
