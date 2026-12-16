export const dynamic = "force-dynamic";

import Link from "next/link";
import { redirect } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  CalendarClock,
  CreditCard,
  Star,
  ClipboardList,
  GraduationCap,
  PlusCircle,
  Award,
  ArrowUpRight,
  ArrowRight,
  Clock,
  CheckCircle2,
  Calculator,
  UserCheck,
} from "lucide-react";

import { obterUtilizadorAutenticado } from "@/modulos/autenticacao/consultas";
import { obterMeusAlunos } from "@/modulos/alunos/consultas";
import { obterMeusPedidos } from "@/modulos/pedidos/consultas";
import { obterCobrancasEncarregado } from "@/modulos/financeiro/consultas";
import { obterAcompanhamentosParaAvaliar } from "@/modulos/qualidade/consultas";
import { obterAulasEncarregado } from "@/modulos/aulas/consultas";
import { obterMeusAcompanhamentosEncarregado } from "@/modulos/contratos/consultas";
import { obterDetalheEstadoPedido } from "@/regras/maquina-estados-pedido";
import { formatarKz } from "@/regras/calculo-preco";

import { Badge } from "@/componentes/ui/badge";
import { Botao } from "@/componentes/ui/botao";
import { InicioMobile } from "@/componentes/mobile/InicioMobile";

export const metadata = {
  title: "Portal dos Pais | TM-Educa",
};

const formatarData = (data: Date | string) =>
  new Intl.DateTimeFormat("pt-PT", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  }).format(new Date(data));

const formatarHora = (data: Date | string) =>
  new Intl.DateTimeFormat("pt-PT", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(data));

const formatarDuracao = (minutos: number) => {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (horas > 0 && resto > 0) return `${horas}h ${resto}min`;
  if (horas > 0) return `${horas}h`;
  return `${resto}min`;
};

export default async function PaginaPortalEncarregado() {
  const utilizador = await obterUtilizadorAutenticado();

  if (!utilizador || !utilizador.perfilEncarregado) {
    redirect("/entrar?callbackUrl=/portal-encarregado");
  }

  const perfilId = utilizador.perfilEncarregado.id;

  const [
    alunos,
    pedidos,
    cobrancas,
    acompanhamentosParaAvaliar,
    aulas,
    acompanhamentos,
  ] = await Promise.all([
    obterMeusAlunos(),
    obterMeusPedidos(),
    obterCobrancasEncarregado(perfilId),
    obterAcompanhamentosParaAvaliar(perfilId),
    obterAulasEncarregado(perfilId),
    obterMeusAcompanhamentosEncarregado(),
  ]);

  const agora = new Date();

  const proximasAulas = aulas
    .filter((a) => new Date(a.dataHoraInicio) >= agora && a.estado === "Agendada")
    .sort(
      (a, b) =>
        new Date(a.dataHoraInicio).getTime() - new Date(b.dataHoraInicio).getTime(),
    );

  const aulasRealizadas = aulas.filter((a) => a.estado === "Realizada").length;
  const totalAulas = aulas.filter((a) => a.estado !== "Agendada").length;

  const cobrancasPendentes = cobrancas.filter(
    (c) => c.estado === "Pendente" || c.estado === "EmAnalise",
  );
  const valorPendenteKz = cobrancasPendentes.reduce((acc, c) => acc + c.valorKz, 0);

  const pendentesAvaliacao = acompanhamentosParaAvaliar.filter(
    (a) => a.avaliacoes.length === 0,
  );

  const pedidosEmCurso = pedidos.filter((p) =>
    ["EmAnalise", "AProcurarProfessor", "AAguardarConfirmacao"].includes(p.estado),
  );

  const taxaRealizacao =
    totalAulas > 0 ? Math.round((aulasRealizadas / totalAulas) * 100) : 0;

  const proximaAula = proximasAulas[0];

  const acoesRapidas = [
    {
      rotulo: "Solicitar apoio",
      descricao: "Pedir novo explicador",
      href: "/portal-encarregado/pedidos/novo",
      icone: Award,
    },
    {
      rotulo: "Pagamentos",
      descricao: "Faturas e comprovativos",
      href: "/portal-encarregado/pagamentos",
      icone: CreditCard,
    },
    {
      rotulo: "Avaliar explicador",
      descricao: "Partilhar parecer",
      href: "/portal-encarregado/avaliacoes",
      icone: Star,
    },
    {
      rotulo: "Simular custos",
      descricao: "Consultar preçário",
      href: "/portal-encarregado/precos",
      icone: Calculator,
    },
  ];

  /* ------------------------------------------------ dados da vista móvel */

  const cobrancasEmAtraso = cobrancasPendentes.filter(
    (c) => c.estado !== "EmAnalise" && new Date(c.dataVencimento) < agora,
  ).length;

  const sessoesRecentes = aulas
    .filter((a) => new Date(a.dataHoraFim) < agora && a.estado !== "Cancelada")
    .sort(
      (a, b) =>
        new Date(b.dataHoraInicio).getTime() - new Date(a.dataHoraInicio).getTime(),
    )
    .slice(0, 4)
    .map((aula) => {
      const porConfirmar = aula.estado === "Agendada";
      return {
        id: aula.id,
        titulo: `${aula.acompanhamento.disciplina.nome} · sessão ${aula.numeroSessao}`,
        legenda: porConfirmar
          ? `${formatarData(aula.dataHoraInicio)} · por confirmar`
          : `${formatarData(aula.dataHoraInicio)} · ${aula.sumario ?? "sem sumário"}`,
        porConfirmar,
      };
    });

  const filhosMovel = alunos.map((aluno) => ({
    id: aluno.id,
    nome: aluno.nomeCompleto,
    anoEscolar: aluno.anoEscolar,
    acompanhamentos: acompanhamentos.filter((a) => a.alunoId === aluno.id).length,
  }));

  const pedidosMovel = pedidosEmCurso.slice(0, 3).map((pedido) => ({
    id: pedido.id,
    disciplina: pedido.disciplina.nome,
    aluno: pedido.aluno.nomeCompleto,
    estado: pedido.estado,
    rotuloEstado: obterDetalheEstadoPedido(pedido.estado).rotulo,
  }));

  return (
    <div className="container mx-auto max-w-7xl px-0 py-0 lg:px-8 lg:py-6">
      {/* TELEMÓVEL */}
      <div className="lg:hidden">
        <InicioMobile
          primeiroNome={utilizador.nomeCompleto.split(" ")[0]}
          proximaAula={
            proximaAula
              ? {
                  id: proximaAula.id,
                  dataHoraInicio: proximaAula.dataHoraInicio,
                  duracaoMinutos: proximaAula.duracaoMinutos,
                  disciplina: proximaAula.acompanhamento.disciplina.nome,
                  aluno: proximaAula.acompanhamento.aluno.nomeCompleto,
                  professor:
                    proximaAula.acompanhamento.professor?.utilizador.nomeCompleto ?? null,
                  modalidade: proximaAula.modalidade,
                }
              : null
          }
          valorPendente={formatarKz(valorPendenteKz)}
          faturasPendentes={cobrancasPendentes.length}
          faturasEmAtraso={cobrancasEmAtraso}
          avaliacoesPendentes={pendentesAvaliacao.length}
          filhos={filhosMovel}
          pedidosEmCurso={pedidosMovel}
          sessoesRecentes={sessoesRecentes}
        />
      </div>

      {/* DESKTOP — BENTO GRID EXECUTIVO */}
      <div className="hidden space-y-5 lg:block">
        {/* LINHA 1: HERO + KPIs (8) | RESUMO FINANCEIRO & PENDÊNCIAS (4) */}
        <section className="grid grid-cols-12 gap-5">
          <div className="col-span-8 flex flex-col justify-between rounded-[8px] border border-white/10 border-l-[3px] border-l-[#FF2D75] bg-gradient-to-br from-[#0A192F] via-[#0B1E38] to-[#071426] p-6 text-white shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#FF6E9C]">
                  Portal dos Pais · Visão Geral
                </p>
                <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white">
                  Olá, {utilizador.nomeCompleto.split(" ")[0]}
                </h1>
                <p className="mt-1 text-xs text-slate-300">
                  Acompanhe o progresso escolar, sessões agendadas e mensalidades num só lugar.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <Link href="/portal-encarregado/pedidos/novo">
                  <Botao className="h-9 gap-2 rounded-[6px] bg-[#FF2D75] px-4 text-xs font-semibold text-white hover:bg-[#e11d62]">
                    <PlusCircle className="h-4 w-4" />
                    Solicitar Apoio
                  </Botao>
                </Link>
                <Link
                  href="/portal-encarregado/alunos/novo"
                  className="inline-flex h-9 items-center gap-2 rounded-[6px] border border-white/20 px-3.5 text-xs font-medium text-white transition-colors hover:bg-white/10"
                >
                  <GraduationCap className="h-4 w-4" />
                  Adicionar Filho
                </Link>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-4 divide-x divide-white/10 border-t border-white/10 pt-4">
              <Link href="/portal-encarregado/alunos" className="pr-4 transition-opacity hover:opacity-80">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                  Filhos
                </p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-white">{alunos.length}</p>
              </Link>
              <Link href="/portal-encarregado/acompanhamentos" className="px-4 transition-opacity hover:opacity-80">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                  Acompanhamentos
                </p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-white">{acompanhamentos.length}</p>
              </Link>
              <Link href="/portal-encarregado/acompanhamentos" className="px-4 transition-opacity hover:opacity-80">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                  Aulas realizadas
                </p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-white">
                  {aulasRealizadas}
                  <span className="ml-1.5 text-xs font-normal text-slate-400">({taxaRealizacao}%)</span>
                </p>
              </Link>
              <Link href="/portal-encarregado/pedidos" className="pl-4 transition-opacity hover:opacity-80">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                  Pedidos em curso
                </p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-white">{pedidosEmCurso.length}</p>
              </Link>
            </div>
          </div>

          <div className="col-span-4 flex flex-col justify-between rounded-[8px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <CreditCard className="h-4 w-4 text-[#FF2D75]" />
                  Situação Financeira
                </span>
                <Link
                  href="/portal-encarregado/pagamentos"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF2D75] hover:underline"
                >
                  Pagamentos
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-4">
                {cobrancasPendentes.length > 0 ? (
                  <>
                    <p className="text-2xl font-bold tabular-nums text-[#FF2D75]">
                      {formatarKz(valorPendenteKz)}
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {cobrancasPendentes.length}{" "}
                      {cobrancasPendentes.length === 1 ? "mensalidade por liquidar" : "mensalidades por liquidar"}
                      {cobrancasEmAtraso > 0 ? ` · ${cobrancasEmAtraso} em atraso` : ""}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xl font-bold text-black dark:text-white">Tudo em dia</p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      Não existem mensalidades pendentes de pagamento.
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100 pt-2 dark:divide-slate-800 dark:border-slate-800">
              {pendentesAvaliacao.length > 0 && (
                <Link
                  href="/portal-encarregado/avaliacoes"
                  className="flex items-center justify-between py-2 text-xs font-medium text-black transition-colors hover:text-[#FF2D75] dark:text-slate-200"
                >
                  <span className="inline-flex items-center gap-2">
                    <Star className="h-3.5 w-3.5 text-[#FF2D75]" />
                    {pendentesAvaliacao.length}{" "}
                    {pendentesAvaliacao.length === 1 ? "avaliação pendente" : "avaliações pendentes"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                </Link>
              )}
              {pedidosEmCurso.length > 0 && (
                <Link
                  href="/portal-encarregado/pedidos"
                  className="flex items-center justify-between py-2 text-xs font-medium text-black transition-colors hover:text-[#FF2D75] dark:text-slate-200"
                >
                  <span className="inline-flex items-center gap-2">
                    <ClipboardList className="h-3.5 w-3.5 text-[#FF2D75]" />
                    {pedidosEmCurso.length}{" "}
                    {pedidosEmCurso.length === 1 ? "pedido em análise" : "pedidos em análise"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                </Link>
              )}
              {pendentesAvaliacao.length === 0 && pedidosEmCurso.length === 0 && (
                <p className="flex items-center gap-2 py-2 text-xs text-slate-500 dark:text-slate-400">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#FF2D75]" />
                  Sem tarefas adicionais pendentes.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* LINHA 2: PRÓXIMA AULA (7) | ACÇÕES RÁPIDAS (5) */}
        <section className="grid grid-cols-12 gap-5">
          <div className="col-span-7 flex flex-col rounded-[8px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
            <PainelCabecalho
              icone={CalendarClock}
              titulo="Próxima aula"
              ligacao={{ rotulo: "Ver agenda", href: "/portal-encarregado/acompanhamentos" }}
            />

            {proximaAula ? (
              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-[6px] bg-[#0A192F] text-white">
                      <span className="text-lg font-bold leading-none">
                        {new Date(proximaAula.dataHoraInicio).getDate()}
                      </span>
                      <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#FF6E9C]">
                        {new Intl.DateTimeFormat("pt-PT", { month: "short" }).format(
                          new Date(proximaAula.dataHoraInicio),
                        )}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold text-black dark:text-white">
                        {proximaAula.acompanhamento.disciplina.nome}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        {proximaAula.acompanhamento.aluno.nomeCompleto} ·{" "}
                        {formatarDuracao(proximaAula.duracaoMinutos)}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                        <UserCheck className="h-3.5 w-3.5 text-[#FF2D75]" />
                        {proximaAula.acompanhamento.professor?.utilizador.nomeCompleto ?? "Explicador a atribuir"}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border border-[#FF2D75]/30 bg-[#FF2D75]/[0.07] px-3 py-1.5 text-xs font-bold text-[#FF2D75]">
                    <Clock className="h-3.5 w-3.5" />
                    {formatarHora(proximaAula.dataHoraInicio)}
                  </span>
                </div>

                {proximasAulas.length > 1 && (
                  <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2 dark:divide-slate-800 dark:border-slate-800">
                    {proximasAulas.slice(1, 3).map((aula) => (
                      <div
                        key={aula.id}
                        className="flex items-center justify-between gap-3 py-2 text-xs"
                      >
                        <span className="truncate font-medium text-black dark:text-slate-200">
                          {aula.acompanhamento.aluno.nomeCompleto} ·{" "}
                          {aula.acompanhamento.disciplina.nome}
                        </span>
                        <span className="shrink-0 text-slate-500 dark:text-slate-400">
                          {formatarData(aula.dataHoraInicio)} · {formatarHora(aula.dataHoraInicio)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <EstadoVazioPainel
                icone={CalendarClock}
                titulo="Sem aulas agendadas de momento"
                descricao="Assim que um acompanhamento for formalizado, as sessões surgirão aqui."
                ligacao={{ rotulo: "Solicitar acompanhamento →", href: "/portal-encarregado/pedidos/novo" }}
              />
            )}
          </div>

          <div className="col-span-5 flex flex-col rounded-[8px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
            <PainelCabecalho icone={Award} titulo="Acções rápidas" />
            <div className="grid flex-1 grid-cols-2 gap-3 p-4">
              {acoesRapidas.map((acao) => (
                <Link
                  key={acao.href + acao.rotulo}
                  href={acao.href}
                  className="group flex flex-col justify-between rounded-[6px] border border-slate-200 p-3.5 transition-colors hover:border-[#FF2D75]/50 dark:border-slate-800 dark:hover:border-[#FF2D75]/50"
                >
                  <div className="flex items-center justify-between">
                    <acao.icone className="h-4 w-4 text-[#FF2D75]" />
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 transition-colors group-hover:text-[#FF2D75] dark:text-slate-600" />
                  </div>
                  <div className="mt-3">
                    <p className="text-xs font-bold text-black dark:text-white">
                      {acao.rotulo}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {acao.descricao}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* LINHA 3: OS MEUS FILHOS (6) | PEDIDOS RECENTES (6) */}
        <section className="grid grid-cols-12 gap-5">
          <div className="col-span-6 flex flex-col rounded-[8px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
            <PainelCabecalho
              icone={GraduationCap}
              titulo="Os meus filhos"
              ligacao={{ rotulo: `Gerir todos (${alunos.length})`, href: "/portal-encarregado/alunos" }}
            />

            {alunos.length === 0 ? (
              <EstadoVazioPainel
                icone={GraduationCap}
                titulo="Ainda não registou nenhum filho"
                descricao="Registe o perfil escolar do seu filho para solicitar explicações."
                ligacao={{ rotulo: "Adicionar filho →", href: "/portal-encarregado/alunos/novo" }}
              />
            ) : (
              <ul className="flex-1 divide-y divide-slate-100 px-5 dark:divide-slate-800">
                {alunos.map((aluno) => {
                  const acompAtivo = acompanhamentos.find(
                    (a) => a.alunoId === aluno.id && a.estado === "Activo",
                  );

                  return (
                    <li key={aluno.id}>
                      <Link
                        href={`/portal-encarregado/alunos/${aluno.id}`}
                        className="flex items-center justify-between gap-3 py-3.5 transition-opacity hover:opacity-75"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-black dark:text-white">
                              {aluno.nomeCompleto}
                            </span>
                            <span className="rounded-[5px] border border-slate-200 px-2 py-0.5 text-[10.5px] font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
                              {aluno.anoEscolar}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            {aluno.escola || "Escola não especificada"} · {aluno.sistemaEnsino}
                            {acompAtivo ? ` · ${acompAtivo.disciplina.nome}` : ""}
                          </p>
                        </div>

                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="col-span-6 flex flex-col rounded-[8px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
            <PainelCabecalho
              icone={ClipboardList}
              titulo="Pedidos recentes"
              ligacao={{ rotulo: `Ver todos (${pedidos.length})`, href: "/portal-encarregado/pedidos" }}
            />

            {pedidos.length === 0 ? (
              <EstadoVazioPainel
                icone={ClipboardList}
                titulo="Ainda não submeteu nenhum pedido"
                descricao="Quando pedir um explicador, o estado do pedido aparece aqui."
                ligacao={{ rotulo: "Solicitar apoio →", href: "/portal-encarregado/pedidos/novo" }}
              />
            ) : (
              <ul className="flex-1 divide-y divide-slate-100 px-5 dark:divide-slate-800">
                {pedidos.slice(0, 4).map((pedido) => {
                  const detalhe = obterDetalheEstadoPedido(pedido.estado);
                  return (
                    <li key={pedido.id}>
                      <Link
                        href={`/portal-encarregado/pedidos/${pedido.id}`}
                        className="flex items-center justify-between gap-3 py-3.5 transition-opacity hover:opacity-75"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-black dark:text-white">
                            {pedido.disciplina.nome} · {pedido.anoEscolar.nome}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            {pedido.aluno.nomeCompleto} · {formatarKz(pedido.estimativaMensalKz)}/mês
                          </p>
                        </div>
                        <Badge
                          variante={detalhe.variante}
                          className="shrink-0 rounded-[5px] px-2.5 py-0.5 text-[11px] font-semibold"
                        >
                          {detalhe.rotulo}
                        </Badge>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function PainelCabecalho({
  icone: Icone,
  titulo,
  ligacao,
}: {
  icone: LucideIcon;
  titulo: string;
  ligacao?: { rotulo: string; href: string };
}) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
      <span className="inline-flex items-center gap-2 text-sm font-bold text-black dark:text-white">
        <Icone className="h-4 w-4 text-[#FF2D75]" />
        {titulo}
      </span>
      {ligacao && (
        <Link
          href={ligacao.href}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#FF2D75] hover:underline"
        >
          {ligacao.rotulo}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}

function EstadoVazioPainel({
  icone: Icone,
  titulo,
  descricao,
  ligacao,
}: {
  icone: LucideIcon;
  titulo: string;
  descricao: string;
  ligacao?: { rotulo: string; href: string };
}) {
  return (
    <div className="flex min-h-[160px] flex-1 flex-col items-center justify-center px-6 py-8 text-center">
      <Icone className="h-6 w-6 text-[#FF2D75]" />
      <p className="mt-2.5 text-sm font-semibold text-black dark:text-white">{titulo}</p>
      <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500 dark:text-slate-400">
        {descricao}
      </p>
      {ligacao && (
        <Link
          href={ligacao.href}
          className="mt-3 text-xs font-semibold text-[#FF2D75] hover:underline"
        >
          {ligacao.rotulo}
        </Link>
      )}
    </div>
  );
}
