/** @format */

import * as React from "react";
import Link from "next/link";
import {
  CabecalhoMovel,
  CARTAO_MOVEL,
  ChipMovel,
  VazioMovel,
  BOTAO_PRIMARIO_MOVEL,
  BOTAO_NEUTRO_MOVEL,
} from "@/componentes/mobile/primitivas";
import { cn } from "@/lib/utils";
import { CheckCircle2, Pencil, Plus, School, Users } from "lucide-react";

export interface AlunoMovel {
  id: string;
  nomeCompleto: string;
  anoEscolar: string;
  sistemaEnsino: string;
  escola: string | null;
  dificuldades: string | null;
  temExplicador: boolean;
  detalheExplicador: string | null;
}

function iniciais(nome: string) {
  return nome
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? "")
    .join("");
}

export function AlunosMobile({ alunos }: { alunos: AlunoMovel[] }) {
  return (
    <div>
      <CabecalhoMovel
        titulo="Os meus filhos"
        descricao="Ano escolar, escola, dificuldades e objectivos de cada educando."
        acao={
          <Link
            href="/portal-encarregado/alunos/novo"
            aria-label="Adicionar filho"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FF2D75] text-white"
          >
            <Plus className="h-[18px] w-[18px]" />
          </Link>
        }
      />

      {alunos.length === 0 ? (
        <div className={CARTAO_MOVEL}>
          <VazioMovel
            icone={Users}
            titulo="Nenhum filho registado"
            descricao="Registe o perfil escolar do seu filho para pedir explicações ao domicílio ou online."
            acao={
              <Link href="/portal-encarregado/alunos/novo" className={BOTAO_PRIMARIO_MOVEL}>
                Registar primeiro filho
              </Link>
            }
          />
        </div>
      ) : (
        alunos.map((aluno) => (
          <div
            key={aluno.id}
            className="mb-2.5 rounded-[12px] border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#07182E]"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FF2D75]/10 text-[13px] font-bold text-[#FF2D75]">
                {iniciais(aluno.nomeCompleto)}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold text-slate-900 dark:text-white">
                  {aluno.nomeCompleto}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-slate-400">
                  <School className="h-3 w-3 shrink-0" />
                  <span className="truncate">{aluno.escola || "Escola não indicada"}</span>
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <ChipMovel tom="neutro">{aluno.anoEscolar}</ChipMovel>
              <ChipMovel tom="neutro">{aluno.sistemaEnsino}</ChipMovel>
              {aluno.temExplicador ? (
                <ChipMovel tom="verde">
                  <CheckCircle2 className="mr-1 h-3 w-3" />
                  {aluno.detalheExplicador ?? "Com explicador"}
                </ChipMovel>
              ) : (
                <ChipMovel tom="ambar">Sem explicador</ChipMovel>
              )}
            </div>

            {aluno.dificuldades && (
              <p className="mt-2.5 line-clamp-2 border-t border-slate-100 pt-2.5 text-[11.5px] leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
                {aluno.dificuldades}
              </p>
            )}

            <div className="mt-3 flex gap-2">
              <Link
                href={`/portal-encarregado/alunos/${aluno.id}`}
                className={cn(BOTAO_NEUTRO_MOVEL, "flex-1")}
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar
              </Link>
              <Link
                href={
                  aluno.temExplicador
                    ? "/portal-encarregado/acompanhamentos"
                    : "/portal-encarregado/pedidos/novo"
                }
                className={cn(BOTAO_PRIMARIO_MOVEL, "flex-1")}
              >
                {aluno.temExplicador ? "Ver acompanhamento" : "Pedir apoio"}
              </Link>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
