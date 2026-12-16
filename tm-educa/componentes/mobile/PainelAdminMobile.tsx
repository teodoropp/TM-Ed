/** @format */

import * as React from "react";
import Link from "next/link";
import {
  CARTAO_MOVEL,
  ChipMovel,
  LinhaMovel,
  SeccaoMovel,
  VazioMovel,
} from "@/componentes/mobile/primitivas";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  BookOpen,
  CalendarClock,
  ClipboardList,
  FileText,
  School,
  ShieldAlert,
  Star,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface PedidoAdminMovel {
  id: string;
  aluno: string;
  disciplina: string;
  anoEscolar: string;
  rotuloEstado: string;
}

interface PainelAdminMobileProps {
  receitaLiquidada: string;
  margemBruta: string;
  margemPercentual: number;
  pendenteReceber: string;
  pedidosEmAberto: number;
  ocorrenciasUrgentes: number;
  ocorrenciasAbertas: number;
  totalAlunos: number;
  totalProfessores: number;
  totalAvaliacoes: number;
  mediaQualidade: number;
  aulas: { rotulo: string; valor: number; cor: string }[];
  pedidosRecentes: PedidoAdminMovel[];
}

const ATALHOS: { rotulo: string; href: string; icone: LucideIcon }[] = [
  { rotulo: "Pedidos", href: "/administracao/pedidos", icone: ClipboardList },
  { rotulo: "Contratos", href: "/administracao/contratos", icone: FileText },
  { rotulo: "Aulas", href: "/administracao/aulas", icone: CalendarClock },
  { rotulo: "Catálogo", href: "/administracao/catalogo", icone: BookOpen },
];

export function PainelAdminMobile({
  receitaLiquidada,
  margemBruta,
  margemPercentual,
  pendenteReceber,
  pedidosEmAberto,
  ocorrenciasUrgentes,
  ocorrenciasAbertas,
  totalAlunos,
  totalProfessores,
  totalAvaliacoes,
  mediaQualidade,
  aulas,
  pedidosRecentes,
}: PainelAdminMobileProps) {
  const totalAulas = aulas.reduce((soma, a) => soma + a.valor, 0);

  const kpis = [
    {
      rotulo: "Alunos",
      valor: totalAlunos,
      detalhe: "em acompanhamento",
      icone: Users,
      href: "/administracao/utilizadores/alunos",
    },
    {
      rotulo: "Explicadores",
      valor: totalProfessores,
      detalhe: "credenciados",
      icone: School,
      href: "/administracao/utilizadores/professores",
    },
    {
      rotulo: "Avaliações",
      valor: totalAvaliacoes,
      detalhe: `média ${mediaQualidade.toFixed(1).replace(".", ",")}`,
      icone: Star,
      href: "/administracao/avaliacoes",
    },
    {
      rotulo: "Ocorrências",
      valor: ocorrenciasAbertas,
      detalhe: "em aberto",
      icone: ShieldAlert,
      href: "/administracao/ocorrencias",
    },
  ];

  return (
    <div>
      <div className="mb-3.5 px-0.5">
        <h1 className="text-[20px] font-semibold tracking-tight text-slate-900 dark:text-white">
          Painel
        </h1>
        <p className="mt-0.5 text-[12px] text-slate-400">
          Estado da rede: operação, finanças e qualidade.
        </p>
      </div>

      {/* FINANCEIRO */}
      <Link
        href="/administracao/financeiro"
        className="relative block overflow-hidden rounded-[12px] bg-[#0A192F] p-4 text-white"
      >
        <span
          aria-hidden="true"
          className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#FF2D75]/15"
        />
        <p className="relative text-[10.5px] font-bold uppercase tracking-wider text-[#FF9DBD]">
          Receita liquidada
        </p>
        <p className="relative mt-1.5 text-[26px] font-semibold leading-none tracking-tight tabular-nums">
          {receitaLiquidada}
        </p>

        <div className="relative mt-3.5 grid grid-cols-2 gap-3 border-t border-white/10 pt-3">
          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
              Margem bruta
            </p>
            <p className="mt-0.5 text-[14px] font-semibold tabular-nums">
              {margemBruta}
              <span className="text-[11px] font-medium text-slate-400">
                {" "}
                · {margemPercentual}%
              </span>
            </p>
          </div>
          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
              Por receber
            </p>
            <p className="mt-0.5 text-[14px] font-semibold tabular-nums">{pendenteReceber}</p>
          </div>
        </div>
      </Link>

      {/* A PRECISAR DE SI */}
      {(pedidosEmAberto > 0 || ocorrenciasUrgentes > 0) && (
        <>
          <SeccaoMovel titulo="A precisar de si" />

          {pedidosEmAberto > 0 && (
            <Link
              href="/administracao/pedidos"
              className="mb-2.5 flex items-center gap-3 rounded-[12px] border border-l-[3px] border-[#FF2D75]/30 border-l-[#FF2D75] bg-[#FF2D75]/[0.03] p-3.5 dark:bg-[#FF2D75]/[0.06]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#FF2D75]/10 text-[#FF2D75]">
                <ClipboardList className="h-[17px] w-[17px]" />
              </span>
              <span className="min-w-0">
                <span className="block text-[12.5px] font-semibold text-slate-900 dark:text-white">
                  {pedidosEmAberto} {pedidosEmAberto === 1 ? "pedido" : "pedidos"} em aberto
                </span>
                <span className="block text-[11.5px] text-slate-400">
                  Triagem e atribuição de explicador.
                </span>
              </span>
              <span className="ml-auto shrink-0 rounded-[9px] bg-[#FF2D75] px-3.5 py-2 text-[11.5px] font-semibold text-white">
                Triar
              </span>
            </Link>
          )}

          {ocorrenciasUrgentes > 0 && (
            <Link
              href="/administracao/ocorrencias"
              className="mb-2.5 flex items-center gap-3 rounded-[12px] border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#07182E]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-rose-50 text-rose-500 dark:bg-rose-950/40">
                <AlertTriangle className="h-[17px] w-[17px]" />
              </span>
              <span className="min-w-0">
                <span className="block text-[12.5px] font-semibold text-slate-900 dark:text-white">
                  {ocorrenciasUrgentes}{" "}
                  {ocorrenciasUrgentes === 1 ? "ocorrência urgente" : "ocorrências urgentes"}
                </span>
                <span className="block text-[11.5px] text-slate-400">
                  Incidentes por resolver com prioridade.
                </span>
              </span>
              <ChipMovel tom="perigo" className="ml-auto">
                Ver
              </ChipMovel>
            </Link>
          )}
        </>
      )}

      {/* KPIs */}
      <SeccaoMovel titulo="A rede" />
      <div className="grid grid-cols-2 gap-2.5">
        {kpis.map((kpi) => (
          <Link
            key={kpi.rotulo}
            href={kpi.href}
            className="rounded-[12px] border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#07182E]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
              <kpi.icone className="h-[16px] w-[16px]" />
            </span>
            <p className="mt-2.5 text-[20px] font-semibold leading-none tabular-nums text-slate-900 dark:text-white">
              {kpi.valor}
            </p>
            <p className="mt-1 text-[11.5px] font-medium text-slate-600 dark:text-slate-300">
              {kpi.rotulo}
            </p>
            <p className="text-[11px] text-slate-400">{kpi.detalhe}</p>
          </Link>
        ))}
      </div>

      {/* AULAS */}
      <SeccaoMovel
        titulo="Aulas da rede"
        acao={
          <Link href="/administracao/aulas" className="text-[11px] font-semibold text-[#FF2D75]">
            Ver todas
          </Link>
        }
      />
      <div className={cn(CARTAO_MOVEL, "p-3.5")}>
        <p className="text-[12px] text-slate-500 dark:text-slate-400">
          <strong className="text-[14px] font-semibold tabular-nums text-slate-900 dark:text-white">
            {totalAulas}
          </strong>{" "}
          sessões registadas
        </p>

        <div className="mt-3 space-y-2">
          {aulas.map((fatia) => {
            const pct = totalAulas > 0 ? Math.round((fatia.valor / totalAulas) * 100) : 0;
            return (
              <div key={fatia.rotulo}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[11.5px] text-slate-600 dark:text-slate-300">
                    {fatia.rotulo}
                  </span>
                  <span className="text-[11.5px] font-semibold tabular-nums text-slate-900 dark:text-white">
                    {fatia.valor}
                    <span className="font-medium text-slate-400"> · {pct}%</span>
                  </span>
                </div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <span
                    className="block h-full rounded-full"
                    style={{ width: `${pct}%`, backgroundColor: fatia.cor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ATALHOS */}
      <SeccaoMovel titulo="Atalhos" />
      <div className="grid grid-cols-4 gap-2">
        {ATALHOS.map((atalho) => (
          <Link
            key={atalho.href}
            href={atalho.href}
            className="flex flex-col items-center gap-2 rounded-[12px] border border-slate-200 bg-white px-1.5 py-3 text-center dark:border-slate-800 dark:bg-[#07182E]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[#FF2D75]/10 text-[#FF2D75]">
              <atalho.icone className="h-[16px] w-[16px]" />
            </span>
            <span className="text-[10px] font-semibold leading-tight text-slate-600 dark:text-slate-300">
              {atalho.rotulo}
            </span>
          </Link>
        ))}
      </div>

      {/* PEDIDOS RECENTES */}
      <SeccaoMovel
        titulo="Pedidos recentes"
        acao={
          <Link href="/administracao/pedidos" className="text-[11px] font-semibold text-[#FF2D75]">
            Ver todos
          </Link>
        }
      />
      <div className={CARTAO_MOVEL}>
        {pedidosRecentes.length === 0 ? (
          <VazioMovel
            icone={ClipboardList}
            titulo="Sem pedidos registados"
            descricao="Os pedidos submetidos pelas famílias aparecem aqui para triagem."
          />
        ) : (
          pedidosRecentes.map((pedido) => (
            <LinhaMovel
              key={pedido.id}
              icone={Wallet}
              titulo={pedido.aluno}
              legenda={`${pedido.disciplina} · ${pedido.anoEscolar}`}
              sufixo={<ChipMovel tom="neutro">{pedido.rotuloEstado}</ChipMovel>}
              href={`/administracao/pedidos/${pedido.id}`}
            />
          ))
        )}
      </div>
    </div>
  );
}
