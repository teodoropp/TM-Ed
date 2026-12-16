/** @format */

"use client";

import * as React from "react";
import {
  LayoutDashboard,
  Users,
  CheckSquare,
  Award,
  MessageSquare,
  CreditCard,
} from "lucide-react";
import {
  ShellPortalFlutuante,
  type ItemMenuFlutuante,
} from "@/componentes/layout/ShellPortalFlutuante";
import type { ItemBarraInferior } from "@/componentes/layout/BarraInferiorMobile";

interface ShellPortalEscolaProps {
  children: React.ReactNode;
  nomeEscola: string;
  emailUtilizador?: string | null;
  logoUrl?: string | null;
  propinasPendentes?: number;
}

export function ShellPortalEscola({
  children,
  nomeEscola,
  emailUtilizador,
  logoUrl,
  propinasPendentes = 0,
}: ShellPortalEscolaProps) {
  const itensFlutuantes: ItemMenuFlutuante[] = React.useMemo(
    () => [
      {
        grupo: "Gestão Escolar",
        rotulo: "Visão Geral",
        rotuloCurto: "Início",
        descricao: "Resumo da escola e indicadores",
        href: "/portal-escola",
        icone: LayoutDashboard,
        exato: true,
        noTopo: true,
      },
      {
        grupo: "Gestão Escolar",
        rotulo: "Turmas & Alunos",
        rotuloCurto: "Turmas",
        descricao: "Turmas, matrículas e professores",
        href: "/portal-escola/turmas",
        icone: Users,
        noTopo: true,
      },
      {
        grupo: "Pedagógico",
        rotulo: "Assiduidade",
        rotuloCurto: "Chamada",
        descricao: "Registo diário de presenças e faltas",
        href: "/portal-escola/assiduidade",
        icone: CheckSquare,
        noTopo: true,
      },
      {
        grupo: "Pedagógico",
        rotulo: "Notas & Pautas",
        rotuloCurto: "Notas",
        descricao: "Lançamento de classificações trimestrais",
        href: "/portal-escola/notas",
        icone: Award,
        noTopo: true,
      },
      {
        grupo: "Comunicação & Finanças",
        rotulo: "Comunicação",
        rotuloCurto: "Mensagens",
        descricao: "Comunicados Push e mensagens com pais",
        href: "/portal-escola/comunicacao",
        icone: MessageSquare,
        noTopo: true,
      },
      {
        grupo: "Comunicação & Finanças",
        rotulo: "Propinas",
        rotuloCurto: "Propinas",
        descricao: "Emissão e controlo de propinas",
        href: "/portal-escola/propinas",
        icone: CreditCard,
        contador: propinasPendentes,
        noTopo: true,
      },
    ],
    [propinasPendentes],
  );

  const itensBarraInferior: ItemBarraInferior[] = React.useMemo(
    () => [
      { rotulo: "Início", href: "/portal-escola", icone: LayoutDashboard, exato: true },
      { rotulo: "Turmas", href: "/portal-escola/turmas", icone: Users },
      { rotulo: "Chamada", href: "/portal-escola/assiduidade", icone: CheckSquare },
      { rotulo: "Mensagens", href: "/portal-escola/comunicacao", icone: MessageSquare },
    ],
    [],
  );

  const extrasBarraInferior: ItemBarraInferior[] = React.useMemo(
    () => [
      { rotulo: "Notas & Pautas", href: "/portal-escola/notas", icone: Award },
      {
        rotulo: "Propinas",
        href: "/portal-escola/propinas",
        icone: CreditCard,
        contador: propinasPendentes,
      },
    ],
    [propinasPendentes],
  );

  return (
    <ShellPortalFlutuante
      classeTipografia="portal-tipografia"
      tituloPortal={nomeEscola}
      rotaInicio="/portal-escola"
      rotaPerfil="/portal-escola"
      rotaNotificacoes="/portal-escola/comunicacao"
      nomeUtilizador={nomeEscola}
      emailUtilizador={emailUtilizador}
      fotoUrl={logoUrl}
      itens={itensFlutuantes}
      totalNotificacoes={propinasPendentes}
      placeholderPesquisa="Pesquisar turmas, notas, propinas..."
      maxWidthConteudo="max-w-none"
      itensBarraInferior={itensBarraInferior}
      extrasBarraInferior={extrasBarraInferior}
    >
      {children}
    </ShellPortalFlutuante>
  );
}
