export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { obterEscolaLogada } from "@/modulos/escolas/consultas";
import { GestaoNotasEscola } from "@/componentes/escolas/GestaoEscolaInterativa";

export default async function PaginaNotasEscola() {
  const escola = await obterEscolaLogada();
  if (!escola) redirect("/portal-escola");

  return (
    <div className="container mx-auto max-w-7xl space-y-5 px-0 py-0 lg:px-8 lg:py-6">
      <div>
        <h1 className="text-xl font-bold text-black dark:text-white">
          Notas & Pautas Trimestrais
        </h1>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
          Lance as classificações dos alunos; os encarregados recebem notificação imediata no telemóvel.
        </p>
      </div>
      <GestaoNotasEscola
        escolaId={escola.id}
        matriculas={escola.matriculas}
        notas={escola.notas}
      />
    </div>
  );
}
