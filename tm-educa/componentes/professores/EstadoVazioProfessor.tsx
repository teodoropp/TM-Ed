import React from "react";
import Link from "next/link";
import { type LucideIcon } from "lucide-react";
import { Botao } from "@/componentes/ui/botao";

interface PropsEstadoVazioProfessor {
  icone: LucideIcon;
  titulo: string;
  descricao: string;
  acao?: {
    rotulo: string;
    href: string;
  };
}

export function EstadoVazioProfessor({
  icone: Icone,
  titulo,
  descricao,
  acao,
}: PropsEstadoVazioProfessor) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[5px] border border-slate-200 bg-white p-8 text-center sm:p-10 dark:border-slate-800 dark:bg-[#07182E]">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
        <Icone className="h-5 w-5" />
      </div>
      <h3 className="text-base font-medium text-slate-900 dark:text-white">
        {titulo}
      </h3>
      <p className="mt-1.5 max-w-md text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-normal">
        {descricao}
      </p>
      {acao && (
        <div className="mt-5">
          <Link href={acao.href}>
            <Botao className="gap-2 bg-gradient-to-r from-[#FF2D75] to-[#e11d62] hover:from-emerald-700 hover:to-[#e11d62] text-white shadow-xs rounded-[5px] text-xs font-normal">
              {acao.rotulo}
            </Botao>
          </Link>
        </div>
      )}
    </div>
  );
}
