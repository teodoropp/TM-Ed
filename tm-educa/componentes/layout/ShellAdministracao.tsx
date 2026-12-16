/** @format */

"use client";

import * as React from "react";
import {
  LayoutDashboard,
  ClipboardList,
  CalendarClock,
  FileSignature,
  BookOpen,
  Receipt,
  ShieldAlert,
  Star,
  Layers,
  Tag,
  Wallet,
  GraduationCap,
  Users,
  UserCheck,
  UserCog,
  Settings,
  type LucideIcon,
} from "lucide-react";
import {
  GRUPOS_NAVEGACAO_ADMIN,
  type NomeIconeAdmin,
} from "@/configuracao/navegacao-admin";
import { ProvedorMenuAdmin } from "@/componentes/layout/contexto-menu-admin";
import {
  ShellPortalFlutuante,
  type ItemMenuFlutuante,
} from "@/componentes/layout/ShellPortalFlutuante";
import type { ItemBarraInferior } from "@/componentes/layout/BarraInferiorMobile";

const MAPA_ICONES_ADMIN: Record<NomeIconeAdmin, LucideIcon> = {
  painel: LayoutDashboard,
  pedidos: ClipboardList,
  acompanhamentos: CalendarClock,
  contratos: FileSignature,
  aulas: BookOpen,
  financeiro: Receipt,
  ocorrencias: ShieldAlert,
  avaliacoes: Star,
  catalogo: Layers,
  precos: Tag,
  remuneracoes: Wallet,
  disciplinas: BookOpen,
  utilizadores: Users,
  encarregados: UserCog,
  alunos: GraduationCap,
  professores: UserCheck,
  configuracoes: Settings,
};

const ROTULOS_CURTOS_TOPO: Record<string, string> = {
  "/administracao": "Painel",
  "/administracao/pedidos": "Pedidos",
  "/administracao/acompanhamentos": "Acompanhamentos",
  "/administracao/financeiro": "Finanças",
  "/administracao/utilizadores": "Utilizadores",
  "/administracao/catalogo": "Catálogo",
};

interface ShellAdministracaoProps {
  children: React.ReactNode;
  nomeUtilizador?: string | null;
  emailUtilizador?: string | null;
  fotoUrl?: string | null;
  aoTerminarSessao?: () => void | Promise<void>;
}

/**
 * Contentor do painel de administração com barra superior flutuante
 * e barra lateral fina de ícones.
 */
export function ShellAdministracao({
  children,
  nomeUtilizador,
  emailUtilizador,
  fotoUrl,
}: ShellAdministracaoProps) {
  const itensFlutuantes: ItemMenuFlutuante[] = React.useMemo(
    () =>
      GRUPOS_NAVEGACAO_ADMIN.flatMap((g) =>
        g.itens.map((item) => ({
          grupo: g.rotulo,
          rotulo: item.rotulo,
          rotuloCurto: ROTULOS_CURTOS_TOPO[item.href],
          href: item.href,
          icone: MAPA_ICONES_ADMIN[item.icone],
          exato: item.exato,
          noTopo: Boolean(ROTULOS_CURTOS_TOPO[item.href]),
        }))
      ),
    []
  );

  /* Quatro destinos da barra inferior em telemóvel. */
  const itensBarraInferior: ItemBarraInferior[] = React.useMemo(
    () => [
      { rotulo: "Painel", href: "/administracao", icone: LayoutDashboard, exato: true },
      { rotulo: "Pedidos", href: "/administracao/pedidos", icone: ClipboardList },
      { rotulo: "Finanças", href: "/administracao/financeiro", icone: Receipt },
      { rotulo: "Pessoas", href: "/administracao/utilizadores", icone: Users },
    ],
    [],
  );

  const extrasBarraInferior: ItemBarraInferior[] = React.useMemo(
    () => [
      {
        rotulo: "Acompanh.",
        href: "/administracao/acompanhamentos",
        icone: CalendarClock,
      },
      { rotulo: "Contratos", href: "/administracao/contratos", icone: FileSignature },
      { rotulo: "Aulas", href: "/administracao/aulas", icone: BookOpen },
      { rotulo: "Avaliações", href: "/administracao/avaliacoes", icone: Star },
      { rotulo: "Ocorrências", href: "/administracao/ocorrencias", icone: ShieldAlert },
      { rotulo: "Catálogo", href: "/administracao/catalogo", icone: Layers },
      { rotulo: "Preçário", href: "/administracao/catalogo/precos", icone: Tag },
      { rotulo: "Remunerações", href: "/administracao/catalogo/remuneracoes", icone: Wallet },
      { rotulo: "Definições", href: "/administracao/configuracoes", icone: Settings },
    ],
    [],
  );

  return (
    <ProvedorMenuAdmin>
      <ShellPortalFlutuante
        classeTipografia="admin-tipografia"
        tituloPortal="Administração"
        rotaInicio="/administracao"
        rotaPerfil="/administracao/perfil"
        rotaNotificacoes="/administracao/pedidos"
        nomeUtilizador={nomeUtilizador}
        emailUtilizador={emailUtilizador}
        fotoUrl={fotoUrl}
        itens={itensFlutuantes}
        placeholderPesquisa="Pesquisar pedidos, explicadores, faturas..."
        maxWidthConteudo="max-w-none"
        itensBarraInferior={itensBarraInferior}
        extrasBarraInferior={extrasBarraInferior}
      >
        {children}
      </ShellPortalFlutuante>
    </ProvedorMenuAdmin>
  );
}
