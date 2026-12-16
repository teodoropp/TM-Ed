/** @format */

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { AtivadorNotificacoesPush } from "@/componentes/notificacoes/AtivadorNotificacoesPush";
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  Calculator,
  CalendarClock,
  CheckCheck,
  ChevronRight,
  ClipboardList,
  Clock,
  CreditCard,
  GraduationCap,
  Plus,
  Star,
  UserCheck,
  type LucideIcon,
} from "lucide-react";

export interface AulaResumoMovel {
  id: string;
  dataHoraInicio: Date | string;
  duracaoMinutos: number;
  disciplina: string;
  aluno: string;
  professor: string | null;
  modalidade?: string;
}

export interface FilhoResumoMovel {
  id: string;
  nome: string;
  anoEscolar: string;
  acompanhamentos: number;
}

export interface PedidoResumoMovel {
  id: string;
  disciplina: string;
  aluno: string;
  estado: string;
  rotuloEstado: string;
}

export interface SessaoRecenteMovel {
  id: string;
  titulo: string;
  legenda: string;
  porConfirmar: boolean;
}

interface InicioMobileProps {
  primeiroNome: string;
  proximaAula: AulaResumoMovel | null;
  valorPendente: string;
  faturasPendentes: number;
  faturasEmAtraso: number;
  avaliacoesPendentes: number;
  filhos: FilhoResumoMovel[];
  pedidosEmCurso: PedidoResumoMovel[];
  sessoesRecentes: SessaoRecenteMovel[];
}

const ATALHOS: { rotulo: string; href: string; icone: LucideIcon }[] = [
  { rotulo: "Novo pedido", href: "/portal-encarregado/pedidos/novo", icone: Award },
  { rotulo: "Preçário", href: "/portal-encarregado/precos", icone: Calculator },
  { rotulo: "Avaliações", href: "/portal-encarregado/avaliacoes", icone: Star },
  { rotulo: "Pedidos", href: "/portal-encarregado/pedidos", icone: ClipboardList },
];

function saudacao() {
  const hora = new Date().getHours();
  if (hora < 12) return "Bom dia";
  if (hora < 19) return "Boa tarde";
  return "Boa noite";
}

function formatarDiaLongo(d: Date | string) {
  return new Intl.DateTimeFormat("pt-PT", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(d));
}

function formatarHora(d: Date | string) {
  return new Intl.DateTimeFormat("pt-PT", { hour: "2-digit", minute: "2-digit" }).format(
    new Date(d),
  );
}

function formatarDuracao(minutos: number) {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (horas > 0 && resto > 0) return `${horas}h ${resto}min`;
  if (horas > 0) return `${horas}h`;
  return `${resto}min`;
}

function quandoE(d: Date | string) {
  const data = new Date(d);
  const hoje = new Date();
  const amanha = new Date(hoje);
  amanha.setDate(hoje.getDate() + 1);

  const mesmoDia = (a: Date, b: Date) =>
    a.getDate() === b.getDate() &&
    a.getMonth() === b.getMonth() &&
    a.getFullYear() === b.getFullYear();

  if (mesmoDia(data, hoje)) return "Hoje";
  if (mesmoDia(data, amanha)) return "Amanhã";
  return formatarDiaLongo(data);
}

export function InicioMobile({
  primeiroNome,
  proximaAula,
  valorPendente,
  faturasPendentes,
  faturasEmAtraso,
  avaliacoesPendentes,
  filhos,
  pedidosEmCurso,
  sessoesRecentes,
}: InicioMobileProps) {
  const dataHoje = new Intl.DateTimeFormat("pt-PT", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <div className="tm-stagger space-y-4">
      {/* CABEÇALHO LIMPO */}
      <div className="flex items-center justify-between gap-3 px-0.5">
        <div className="min-w-0">
          <h1 className="truncate text-[20px] font-bold tracking-tight text-black dark:text-white">
            {saudacao()}, {primeiroNome}
          </h1>
          <p className="mt-0.5 text-[12px] capitalize text-slate-500 dark:text-slate-400">
            {dataHoje}
          </p>
        </div>
        <Link
          href="/portal-encarregado/pedidos/novo"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-[8px] bg-[#FF2D75] px-3 py-2 text-[12px] font-semibold text-white active:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Pedir apoio
        </Link>
      </div>

      {/* BANNER PARA ATIVAR NOTIFICAÇÕES NO TELEMÓVEL */}
      <AtivadorNotificacoesPush modo="banner" />

      {/* BENTO HERO: PRÓXIMA AULA */}
      {proximaAula ? (
        <Link
          href="/portal-encarregado/acompanhamentos"
          className="tm-interativo block rounded-[10px] border border-white/10 border-l-[3px] border-l-[#FF2D75] bg-gradient-to-br from-[#0A192F] via-[#0B1E38] to-[#071426] p-4 text-white shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-widest text-[#FF6E9C]">
              <CalendarClock className="h-3.5 w-3.5" />
              Próxima aula · {quandoE(proximaAula.dataHoraInicio)}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/90">
              Agenda
              <ArrowUpRight className="h-3.5 w-3.5 text-[#FF6E9C]" />
            </span>
          </div>

          <p className="mt-2.5 text-[18px] font-bold leading-snug tracking-tight">
            {proximaAula.disciplina}
          </p>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-slate-300">
            <span className="inline-flex items-center gap-1 font-medium text-white">
              <Clock className="h-3.5 w-3.5 text-[#FF6E9C]" />
              {formatarHora(proximaAula.dataHoraInicio)} ({formatarDuracao(proximaAula.duracaoMinutos)})
            </span>
            <span>{proximaAula.aluno}</span>
            {proximaAula.modalidade && <span>· {proximaAula.modalidade}</span>}
          </div>

          <div className="mt-3.5 flex items-center justify-between border-t border-white/10 pt-3 text-[12px]">
            <span className="inline-flex min-w-0 items-center gap-2 text-slate-200">
              <UserCheck className="h-4 w-4 shrink-0 text-[#FF6E9C]" />
              <span className="truncate">
                {proximaAula.professor ?? "Explicador a atribuir"}
              </span>
            </span>
            <span className="shrink-0 text-[11px] text-slate-400">Explicador</span>
          </div>
        </Link>
      ) : (
        <div className="rounded-[10px] border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
          <CalendarClock className="mx-auto h-6 w-6 text-[#FF2D75]" />
          <p className="mt-2.5 text-[14px] font-semibold text-black dark:text-white">
            Sem aulas agendadas
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-slate-600 dark:text-slate-400">
            Assim que um acompanhamento ficar activo, a próxima sessão aparece aqui.
          </p>
          <Link
            href="/portal-encarregado/pedidos/novo"
            className="mt-4 inline-flex items-center gap-1.5 rounded-[8px] bg-[#FF2D75] px-4 py-2 text-[12px] font-semibold text-white"
          >
            Pedir um explicador
          </Link>
        </div>
      )}

      {/* BENTO 2 COLUNAS: FINANCEIRO + ESTADO */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/portal-encarregado/pagamentos"
          className={cn(
            "flex flex-col justify-between rounded-[10px] border p-3.5 shadow-sm transition-colors",
            faturasEmAtraso > 0
              ? "border-[#FF2D75]/40 bg-[#FF2D75]/[0.04] dark:bg-[#FF2D75]/[0.08]"
              : "border-slate-200 bg-white dark:border-slate-800 dark:bg-[#07182E]",
          )}
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <CreditCard className="h-3.5 w-3.5 text-[#FF2D75]" />
              Pagamentos
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
          </div>

          <div className="mt-3">
            <p
              className={cn(
                "truncate text-[16px] font-bold tabular-nums",
                faturasPendentes > 0
                  ? "text-[#FF2D75]"
                  : "text-black dark:text-white",
              )}
            >
              {faturasPendentes > 0 ? valorPendente : "Em dia"}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
              {faturasPendentes > 0
                ? `${faturasPendentes} ${faturasPendentes === 1 ? "fatura" : "faturas"}${faturasEmAtraso > 0 ? ` · ${faturasEmAtraso} atraso` : ""}`
                : "Sem faturas pendentes"}
            </p>
          </div>
        </Link>

        {avaliacoesPendentes > 0 ? (
          <Link
            href="/portal-encarregado/avaliacoes"
            className="flex flex-col justify-between rounded-[10px] border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-[#07182E]"
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <Star className="h-3.5 w-3.5 text-[#FF2D75]" />
                Avaliações
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
            </div>
            <div className="mt-3">
              <p className="text-[16px] font-bold tabular-nums text-black dark:text-white">
                {avaliacoesPendentes} por fazer
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[#FF2D75] font-medium">
                Avaliar explicador
              </p>
            </div>
          </Link>
        ) : (
          <Link
            href="/portal-encarregado/alunos"
            className="flex flex-col justify-between rounded-[10px] border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-[#07182E]"
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <GraduationCap className="h-3.5 w-3.5 text-[#FF2D75]" />
                Filhos
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
            </div>
            <div className="mt-3">
              <p className="text-[16px] font-bold tabular-nums text-black dark:text-white">
                {filhos.length} {filhos.length === 1 ? "aluno" : "alunos"}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                Perfis escolares
              </p>
            </div>
          </Link>
        )}
      </div>

      {/* ATALHOS RÁPIDOS (2x2 SEM CAIXAS DE ÍCONE) */}
      <div className="grid grid-cols-2 gap-2.5">
        {ATALHOS.map((atalho) => (
          <Link
            key={atalho.href}
            href={atalho.href}
            className="tm-interativo flex items-center gap-2.5 rounded-[10px] border border-slate-200 bg-white px-3.5 py-3 text-[12.5px] font-semibold text-black shadow-sm dark:border-slate-800 dark:bg-[#07182E] dark:text-white"
          >
            <atalho.icone className="h-4 w-4 shrink-0 text-[#FF2D75]" />
            <span className="truncate">{atalho.rotulo}</span>
          </Link>
        ))}
      </div>

      {/* OS MEUS FILHOS (LISTA LIMPA COM LINHAS FINAS) */}
      <section className="rounded-[10px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <h2 className="text-[12px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Os meus filhos
          </h2>
          <Link
            href="/portal-encarregado/alunos/novo"
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#FF2D75]"
          >
            <Plus className="h-3.5 w-3.5" />
            Adicionar
          </Link>
        </div>

        {filhos.length === 0 ? (
          <div className="px-4 py-6 text-center">
            <p className="text-[13px] font-medium text-slate-600 dark:text-slate-400">
              Ainda não adicionou nenhum filho.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 px-4 dark:divide-slate-800">
            {filhos.map((filho) => (
              <Link
                key={filho.id}
                href={`/portal-encarregado/alunos/${filho.id}`}
                className="flex items-center gap-3 py-3 transition-opacity active:opacity-70"
              >
                <GraduationCap className="h-4 w-4 shrink-0 text-[#0A192F] dark:text-slate-300" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-black dark:text-white">
                    {filho.nome}
                  </p>
                  <p className="truncate text-[11.5px] text-slate-500 dark:text-slate-400">
                    {filho.anoEscolar}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] font-semibold text-[#FF2D75]">
                  {filho.acompanhamentos === 0
                    ? "Sem apoio"
                    : `${filho.acompanhamentos} ${filho.acompanhamentos === 1 ? "apoio" : "apoios"}`}
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* PEDIDOS EM CURSO */}
      {pedidosEmCurso.length > 0 && (
        <section className="rounded-[10px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <h2 className="text-[12px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Pedidos em curso
            </h2>
            <Link
              href="/portal-encarregado/pedidos"
              className="text-[12px] font-semibold text-[#FF2D75]"
            >
              Ver todos
            </Link>
          </div>
          <div className="divide-y divide-slate-100 px-4 dark:divide-slate-800">
            {pedidosEmCurso.slice(0, 3).map((pedido) => (
              <Link
                key={pedido.id}
                href={`/portal-encarregado/pedidos/${pedido.id}`}
                className="flex items-center gap-3 py-3 transition-opacity active:opacity-70"
              >
                <ClipboardList className="h-4 w-4 shrink-0 text-[#0A192F] dark:text-slate-300" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-black dark:text-white">
                    {pedido.disciplina} · {pedido.aluno}
                  </p>
                  <p className="truncate text-[11.5px] text-slate-500 dark:text-slate-400">
                    {pedido.rotuloEstado}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ÚLTIMAS SESSÕES */}
      <section className="rounded-[10px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <h2 className="text-[12px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Últimas sessões
          </h2>
          <Link
            href="/portal-encarregado/acompanhamentos"
            className="text-[12px] font-semibold text-[#FF2D75]"
          >
            Ver agenda
          </Link>
        </div>

        {sessoesRecentes.length === 0 ? (
          <div className="px-4 py-6 text-center">
            <p className="text-[13px] font-medium text-slate-600 dark:text-slate-400">
              Ainda não há sessões realizadas.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 px-4 dark:divide-slate-800">
            {sessoesRecentes.map((sessao) => (
              <Link
                key={sessao.id}
                href={`/portal-encarregado/aulas/${sessao.id}`}
                className="flex items-center gap-3 py-3 transition-opacity active:opacity-70"
              >
                {sessao.porConfirmar ? (
                  <AlertTriangle className="h-4 w-4 shrink-0 text-[#FF2D75]" />
                ) : (
                  <CheckCheck className="h-4 w-4 shrink-0 text-[#0A192F] dark:text-slate-300" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-black dark:text-white">
                    {sessao.titulo}
                  </p>
                  <p
                    className={cn(
                      "truncate text-[11.5px]",
                      sessao.porConfirmar
                        ? "font-medium text-[#FF2D75]"
                        : "text-slate-500 dark:text-slate-400",
                    )}
                  >
                    {sessao.legenda}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
