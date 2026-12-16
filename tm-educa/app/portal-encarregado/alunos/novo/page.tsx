import { FormularioAluno } from "@/componentes/alunos/formulario-aluno";
import { CabecalhoPaginaPais } from "@/componentes/encarregados/CabecalhoPaginaPais";
import { UserPlus } from "lucide-react";

export const metadata = {
  title: "Registar Filho | Portal dos Pais",
};

export default function PaginaNovoAluno() {
  return (
    <div className="container mx-auto max-w-7xl space-y-5 px-0 py-0 lg:px-8 lg:py-8">
      <CabecalhoPaginaPais
        titulo="Registar Novo Filho"
        descricao="Introduza as informações escolares e as necessidades pedagógicas do seu filho. Estes dados são usados para encontrar o explicador ideal."
        icone={UserPlus}
        caminho={[
          { rotulo: "Os Meus Filhos", href: "/portal-encarregado/alunos" },
          { rotulo: "Registar Filho" },
        ]}
      />

      <FormularioAluno />
    </div>
  );
}
