import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShellPortalPais } from "@/componentes/encarregados/ShellPortalPais";
import { obterUtilizadorAutenticado } from "@/modulos/autenticacao/consultas";
import { avaliarOnboardingEncarregado } from "@/modulos/autenticacao/onboarding";
import { obterCobrancasEncarregado } from "@/modulos/financeiro/consultas";
import { obterAcompanhamentosParaAvaliar } from "@/modulos/qualidade/consultas";
import { obterEstadoContratualEncarregado } from "@/modulos/contratos/consultas";
import { obterFotoEncarregadoPorUtilizadorId } from "@/modulos/encarregados/consultas";
import { BannerAlertaContratoPais } from "@/componentes/encarregados/BannerAlertaContratoPais";
import { acaoTerminarSessao } from "@/modulos/autenticacao/acoes";

export const metadata: Metadata = {
  title: "Portal dos Pais",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default async function LayoutPortalEncarregado({
  children,
}: {
  children: React.ReactNode;
}) {
  const utilizador = await obterUtilizadorAutenticado();

  if (!utilizador || !utilizador.perfilEncarregado) {
    redirect("/entrar?callbackUrl=/portal-encarregado");
  }

  const perfilId = utilizador.perfilEncarregado.id;

  /* Contadores de pendências exibidos no menu lateral e estado contratual. */
  const [cobrancas, acompanhamentos, estadoContrato, fotoUrl] = await Promise.all([
    obterCobrancasEncarregado(perfilId),
    obterAcompanhamentosParaAvaliar(perfilId),
    obterEstadoContratualEncarregado(),
    obterFotoEncarregadoPorUtilizadorId(utilizador.id),
  ]);

  const contadores = {
    pagamentos: cobrancas.filter(
      (c) => c.estado === "Pendente" || c.estado === "EmAnalise"
    ).length,
    avaliacoes: acompanhamentos.filter((a) => a.avaliacoes.length === 0).length,
  };

  const estadoOnboarding = avaliarOnboardingEncarregado({
    telefone: utilizador.telefone,
    profissao: utilizador.perfilEncarregado.profissao,
    municipio: utilizador.perfilEncarregado.municipio,
    bairro: utilizador.perfilEncarregado.bairro,
    endereco: utilizador.perfilEncarregado.endereco,
  });

  const dadosOnboardingEncarregado = {
    telefone: utilizador.telefone || "",
    profissao: utilizador.perfilEncarregado.profissao || "",
    municipio: utilizador.perfilEncarregado.municipio || "",
    bairro: utilizador.perfilEncarregado.bairro || "",
    endereco: utilizador.perfilEncarregado.endereco || "",
  };

  return (
    <ShellPortalPais
      nomeUtilizador={utilizador.nomeCompleto}
      emailUtilizador={utilizador.email}
      fotoUrl={fotoUrl}
      contadores={contadores}
      aoTerminarSessao={acaoTerminarSessao}
      estadoOnboarding={estadoOnboarding}
      dadosOnboardingEncarregado={dadosOnboardingEncarregado}
    >
      {estadoOnboarding.perfilCompleto && estadoContrato && (
        <BannerAlertaContratoPais
          assinadoPeloPai={estadoContrato.assinadoPeloPai}
          diasRestantes={estadoContrato.diasRestantes}
          prazoExpirado={estadoContrato.prazoExpirado}
        />
      )}
      {children}
    </ShellPortalPais>
  );
}
