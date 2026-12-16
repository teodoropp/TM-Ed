import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { obterUtilizadorAutenticado } from "@/modulos/autenticacao/consultas";
import { obterEscolaLogada } from "@/modulos/escolas/consultas";
import { ShellPortalEscola } from "@/componentes/escolas/ShellPortalEscola";

export const metadata: Metadata = {
  title: "Portal da Escola | TM-Educa",
  robots: { index: false, follow: false },
};

export default async function LayoutPortalEscola({
  children,
}: {
  children: React.ReactNode;
}) {
  const utilizador = await obterUtilizadorAutenticado();

  if (
    !utilizador ||
    (utilizador.funcao !== "ESCOLA" && utilizador.funcao !== "ADMINISTRADOR")
  ) {
    redirect("/entrar?callbackUrl=/portal-escola");
  }

  const escola = await obterEscolaLogada();
  const propinasPendentes = escola
    ? escola.propinas.filter((p) => p.estado !== "Pago").length
    : 0;

  return (
    <ShellPortalEscola
      nomeEscola={escola?.nome || utilizador.nomeCompleto}
      emailUtilizador={utilizador.email}
      logoUrl={escola?.logoUrl}
      propinasPendentes={propinasPendentes}
    >
      {children}
    </ShellPortalEscola>
  );
}
