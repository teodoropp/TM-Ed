export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { obterEscolaLogada } from "@/modulos/escolas/consultas";
import { GestaoComunicacaoEscola } from "@/componentes/escolas/GestaoEscolaInterativa";

export default async function PaginaComunicacaoEscola() {
  const escola = await obterEscolaLogada();
  if (!escola) redirect("/portal-escola");

  return (
    <div className="container mx-auto max-w-7xl space-y-5 px-0 py-0 lg:px-8 lg:py-6">
      <div>
        <h1 className="text-xl font-bold text-black dark:text-white">
          Comunicação Escola ↔ Pais
        </h1>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
          Envie comunicados oficiais com Push ou converse diretamente com cada encarregado.
        </p>
      </div>
      <GestaoComunicacaoEscola
        escolaId={escola.id}
        turmas={escola.turmas}
        matriculas={escola.matriculas}
        comunicados={escola.comunicados}
        mensagens={escola.mensagens}
      />
    </div>
  );
}
