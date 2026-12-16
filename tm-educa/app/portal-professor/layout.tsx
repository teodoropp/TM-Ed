import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShellPortalProfessor } from "@/componentes/professores/ShellPortalProfessor";
import { obterUtilizadorAutenticado } from "@/modulos/autenticacao/consultas";
import { avaliarOnboardingProfessor } from "@/modulos/autenticacao/onboarding";
import { obterDisciplinasAtivas } from "@/modulos/catalogo/consultas";
import { acaoTerminarSessao } from "@/modulos/autenticacao/acoes";
import { baseDados } from "@/servicos/base-dados";

export const metadata: Metadata = {
  title: "Portal do Professor",
  description: "Área exclusiva de explicadores e docentes credenciados da TM-Educa",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default async function LayoutPortalProfessor({
  children,
}: {
  children: React.ReactNode;
}) {
  const utilizador = await obterUtilizadorAutenticado();

  if (!utilizador || !utilizador.perfilProfessor || utilizador.funcao !== "PROFESSOR") {
    redirect("/entrar?callbackUrl=/portal-professor");
  }

  const perfilId = utilizador.perfilProfessor.id;

  const agora = new Date();
  const inicioHoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate(), 0, 0, 0);
  const fimHoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate(), 23, 59, 59);

  /* Contadores em tempo real para os badges da navegação */
  const [propostasPendentes, aulasHoje, disciplinasCatalogo, linhasBi] = await Promise.all([
    baseDados.propostaMatching.count({
      where: {
        professorId: perfilId,
        estado: "Pendente",
      },
    }),
    baseDados.aula.count({
      where: {
        acompanhamento: {
          professorId: perfilId,
        },
        dataHoraInicio: {
          gte: inicioHoje,
          lte: fimHoje,
        },
        estado: {
          in: ["Agendada"],
        },
      },
    }),
    obterDisciplinasAtivas(),
    baseDados.$queryRaw<Array<{ bi_numero: string | null; bi_anexo_url: string | null }>>`
      SELECT bi_numero, bi_anexo_url FROM perfis_professores WHERE id = ${perfilId} LIMIT 1
    `,
  ]);

  const biNumeroAtual = linhasBi[0]?.bi_numero ?? utilizador.perfilProfessor.biNumero ?? "";
  const biAnexoUrlAtual = linhasBi[0]?.bi_anexo_url ?? utilizador.perfilProfessor.biAnexoUrl ?? "";

  const contadores = {
    propostas: propostasPendentes,
    aulasHoje,
  };

  const estadoOnboarding = avaliarOnboardingProfessor({
    telefone: utilizador.telefone,
    formacaoAcademica: utilizador.perfilProfessor.formacaoAcademica,
    biografia: utilizador.perfilProfessor.biografia,
    biAnexoUrl: biAnexoUrlAtual,
    totalDisciplinas: utilizador.perfilProfessor.disciplinasLecionadas?.length ?? 0,
    totalZonas: utilizador.perfilProfessor.zonasAtendimento?.length ?? 0,
  });

  const dadosOnboardingProfessor = {
    telefone: utilizador.telefone || "",
    formacaoAcademica: utilizador.perfilProfessor.formacaoAcademica || "",
    anosExperiencia: utilizador.perfilProfessor.anosExperiencia || 0,
    biografia: utilizador.perfilProfessor.biografia || "",
    disciplinasIds: (utilizador.perfilProfessor.disciplinasLecionadas || []).map(
      (d) => d.disciplinaId
    ),
    municipios: (utilizador.perfilProfessor.zonasAtendimento || []).map(
      (z) => z.municipio
    ),
    biNumero: biNumeroAtual,
    biAnexoUrl: biAnexoUrlAtual,
    disciplinasDisponiveis: disciplinasCatalogo.map((d) => ({
      id: d.id,
      nome: d.nome,
    })),
  };

  return (
    <ShellPortalProfessor
      nomeUtilizador={utilizador.nomeCompleto}
      emailUtilizador={utilizador.email}
      fotoUrl={utilizador.perfilProfessor.fotoUrl}
      contadores={contadores}
      aoTerminarSessao={acaoTerminarSessao}
      estadoOnboarding={estadoOnboarding}
      dadosOnboardingProfessor={dadosOnboardingProfessor}
    >
      {children}
    </ShellPortalProfessor>
  );
}
