import Link from "next/link";
import { Cartao } from "@/componentes/ui/cartao";
import { Badge } from "@/componentes/ui/badge";
import { Botao } from "@/componentes/ui/botao";
import { GraduationCap, School, ArrowRight, Pencil, CheckCircle2 } from "lucide-react";

export interface PropriedadesCartaoAluno {
  aluno: {
    id: string;
    nomeCompleto: string;
    anoEscolar: string;
    sistemaEnsino: string;
    escola: string | null;
    dificuldades: string | null;
    objectivos: string | null;
  };
  temExplicador?: boolean;
  detalheExplicador?: string | null;
}

/** Linha de facto curto: rótulo à esquerda, valor à direita. */
function LinhaFacto({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-2.5 text-xs dark:border-slate-800/80">
      <dt className="shrink-0 text-slate-500 dark:text-slate-400">{rotulo}</dt>
      <dd className="min-w-0 truncate text-right font-medium text-slate-800 dark:text-slate-200">{valor}</dd>
    </div>
  );
}

/** Bloco de texto longo: rótulo por cima, com um ponto de cor a identificar a natureza. */
function BlocoTexto({ rotulo, valor, ponto }: { rotulo: string; valor: string; ponto: string }) {
  return (
    <div className="border-t border-slate-100 px-5 py-3 dark:border-slate-800/80">
      <dt className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
        <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${ponto}`} />
        {rotulo}
      </dt>
      <dd className="mt-1 line-clamp-2 text-xs leading-5 text-slate-700 dark:text-slate-300">{valor}</dd>
    </div>
  );
}

export function CartaoAluno({ aluno, temExplicador = false, detalheExplicador }: PropriedadesCartaoAluno) {
  return (
    <Cartao className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-colors hover:border-[#FF2D75]/40 dark:border-slate-800 dark:bg-slate-900">
      {/* Identificação */}
      <div className="flex items-start gap-3 p-5 pb-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FF2D75]/10 text-[#FF2D75] ring-1 ring-[#FF2D75]/20">
          <GraduationCap className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">
            {aluno.nomeCompleto}
          </h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <School className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{aluno.escola || "Escola não especificada"}</span>
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <Badge variante="info" className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
            {aluno.anoEscolar}
          </Badge>
          {temExplicador && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-2.5 w-2.5" />
              Apoio ativo
            </span>
          )}
        </div>
      </div>

      {/* Percurso */}
      <dl className="flex-1">
        <LinhaFacto rotulo="Sistema de ensino" valor={aluno.sistemaEnsino} />
        {temExplicador && detalheExplicador && (
          <LinhaFacto rotulo="Explicador" valor={detalheExplicador} />
        )}
        {aluno.dificuldades && (
          <BlocoTexto rotulo="Dificuldades" valor={aluno.dificuldades} ponto="bg-amber-500" />
        )}
        {aluno.objectivos && (
          <BlocoTexto rotulo="Objectivos" valor={aluno.objectivos} ponto="bg-sky-500" />
        )}
      </dl>

      {/* Acções */}
      <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 dark:border-slate-800/80">
        <Link href={`/portal-encarregado/alunos/${aluno.id}`}>
          <Botao variante="fantasma" tamanho="sm" className="gap-1.5 rounded-xl text-xs hover:text-slate-900 dark:hover:text-white">
            <Pencil className="h-3.5 w-3.5" />
            Editar
          </Botao>
        </Link>

        {temExplicador ? (
          <Link href="/portal-encarregado/acompanhamentos">
            <Botao variante="contorno" tamanho="sm" className="gap-1.5 rounded-xl text-xs">
              Ver acompanhamento
              <ArrowRight className="h-3 w-3" />
            </Botao>
          </Link>
        ) : (
          <Link href={`/portal-encarregado/pedidos/novo?alunoId=${aluno.id}`}>
            <Botao tamanho="sm" className="gap-1.5 rounded-xl bg-[#FF2D75] text-xs text-white shadow-sm hover:bg-[#E11D48]">
              Solicitar apoio
              <ArrowRight className="h-3 w-3" />
            </Botao>
          </Link>
        )}
      </div>
    </Cartao>
  );
}
