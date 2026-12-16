export const dynamic = "force-dynamic";

import Link from "next/link";
import { redirect } from "next/navigation";
import { obterPerfilEncarregadoLogado } from "@/modulos/encarregados/consultas";
import { CabecalhoPaginaPais } from "@/componentes/encarregados/CabecalhoPaginaPais";
import { FormularioPerfilEncarregado } from "@/componentes/encarregados/FormularioPerfilEncarregado";
import { Pencil, ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Editar Perfil | Portal dos Pais",
};

export default async function PaginaEditarPerfilEncarregado() {
  const perfil = await obterPerfilEncarregadoLogado();

  if (!perfil) {
    redirect("/entrar?callbackUrl=/portal-encarregado/perfil/editar");
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 py-0 lg:space-y-6 lg:py-4">
      <CabecalhoPaginaPais
        titulo="Editar Perfil"
        descricao="Atualize o seu contacto telefónico, profissão e morada das aulas ao domicílio."
        icone={Pencil}
        caminho={[
          { rotulo: "O Meu Perfil", href: "/portal-encarregado/perfil" },
          { rotulo: "Editar Perfil" },
        ]}
        acoes={
          <Link
            href="/portal-encarregado/perfil"
            className="inline-flex items-center gap-1.5 rounded-[5px] border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-black transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-[#07182E] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao Perfil
          </Link>
        }
      />

      <FormularioPerfilEncarregado
        dadosIniciais={{
          nomeCompleto: perfil.utilizador.nomeCompleto,
          email: perfil.utilizador.email,
          telefone: perfil.utilizador.telefone || "",
          nif: perfil.nif || "",
          profissao: perfil.profissao || "",
          municipio: perfil.municipio || "",
          bairro: perfil.bairro || "",
          endereco: perfil.endereco || "",
          fotoUrl: perfil.fotoUrl,
        }}
      />
    </div>
  );
}
