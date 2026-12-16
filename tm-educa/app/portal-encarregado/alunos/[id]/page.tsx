export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { obterAlunoPorId } from "@/modulos/alunos/consultas";
import { FormularioAluno } from "@/componentes/alunos/formulario-aluno";
import { CabecalhoPaginaPais } from "@/componentes/encarregados/CabecalhoPaginaPais";
import { BotaoRemoverAluno } from "@/componentes/alunos/BotaoRemoverAluno";
import { UserCheck, TriangleAlert } from "lucide-react";

export const metadata = {
  title: "Editar Perfil do Filho",
};

interface ParametrosPagina {
  params: Promise<{ id: string }>;
}

export default async function PaginaDetalhesAluno({ params }: ParametrosPagina) {
  const { id } = await params;
  const aluno = await obterAlunoPorId(id);

  if (!aluno) {
    notFound();
  }

  return (
    <div className="container mx-auto max-w-7xl space-y-5 px-0 py-0 lg:px-8 lg:py-8">
      <CabecalhoPaginaPais
        titulo={aluno.nomeCompleto}
        descricao="Quanto mais completo o perfil, melhor a equipa escolhe o explicador."
        icone={UserCheck}
        caminho={[
          { rotulo: "Os Meus Filhos", href: "/portal-encarregado/alunos" },
          { rotulo: "Editar Perfil" },
        ]}
      />

      <FormularioAluno
        alunoInicial={{
          id: aluno.id,
          nomeCompleto: aluno.nomeCompleto,
          dataNascimento: aluno.dataNascimento,
          sexo: aluno.sexo,
          anoEscolar: aluno.anoEscolar,
          sistemaEnsino: aluno.sistemaEnsino,
          escola: aluno.escola,
          dificuldades: aluno.dificuldades,
          objectivos: aluno.objectivos,
          observacoes: aluno.observacoes,
        }}
      />

      {/* ZONA DE RISCO — dentro da mesma grelha, para alinhar com a coluna do formulário */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[5px] border border-rose-200 bg-rose-50/60 px-5 py-4 lg:col-span-8 dark:border-rose-900/50 dark:bg-rose-950/20">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-semibold text-rose-900 dark:text-rose-300">
              <TriangleAlert className="h-4 w-4 shrink-0" />
              Remover este filho
            </p>
            <p className="mt-0.5 text-[11px] text-rose-700 dark:text-rose-400/80">
              Apaga o perfil e o histórico de acompanhamento. Não pode ser desfeito.
            </p>
          </div>

          <BotaoRemoverAluno
            alunoId={aluno.id}
            nomeAluno={aluno.nomeCompleto}
          />
        </section>
      </div>
    </div>
  );
}