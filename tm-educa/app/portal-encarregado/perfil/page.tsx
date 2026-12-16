export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { obterPerfilEncarregadoLogado } from "@/modulos/encarregados/consultas";
import { avaliarOnboardingEncarregado } from "@/modulos/autenticacao/onboarding";
import { CabecalhoPaginaPais } from "@/componentes/encarregados/CabecalhoPaginaPais";
import { VisualizadorPerfilEncarregado } from "@/componentes/encarregados/VisualizadorPerfilEncarregado";
import { UserCheck } from "lucide-react";

export const metadata = {
  title: "O Meu Perfil | Portal dos Pais",
};

export default async function PaginaPerfilEncarregado() {
  const perfil = await obterPerfilEncarregadoLogado();

  if (!perfil) {
    redirect("/entrar?callbackUrl=/portal-encarregado/perfil");
  }

  const estadoOnboarding = avaliarOnboardingEncarregado({
    telefone: perfil.utilizador.telefone,
    profissao: perfil.profissao,
    municipio: perfil.municipio,
    bairro: perfil.bairro,
    endereco: perfil.endereco,
  });

  return (
    <div className="mx-auto max-w-7xl space-y-5 py-0 lg:space-y-6 lg:py-4">
      <CabecalhoPaginaPais
        titulo="O Meu Perfil"
        descricao="Consulte os seus dados pessoais, morada das aulas ao domicílio e resumo familiar."
        icone={UserCheck}
      />

      <VisualizadorPerfilEncarregado
        perfil={{
          id: perfil.id,
          fotoUrl: perfil.fotoUrl,
          nif: perfil.nif,
          profissao: perfil.profissao,
          municipio: perfil.municipio,
          bairro: perfil.bairro,
          endereco: perfil.endereco,
          utilizador: {
            nomeCompleto: perfil.utilizador.nomeCompleto,
            email: perfil.utilizador.email,
            telefone: perfil.utilizador.telefone,
          },
          alunos: (perfil.alunos || []).map((a) => ({
            id: a.id,
            nomeCompleto: a.nomeCompleto,
            anoEscolar: a.anoEscolar,
            escola: a.escola,
            sistemaEnsino: a.sistemaEnsino,
          })),
          perfilCompleto: estadoOnboarding.perfilCompleto,
        }}
      />
    </div>
  );
}
