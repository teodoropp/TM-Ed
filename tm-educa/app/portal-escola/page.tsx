export const dynamic = "force-dynamic";

import Link from "next/link";
import {
  Users,
  GraduationCap,
  UserCheck,
  CreditCard,
  Megaphone,
  CheckSquare,
  Award,
  MessageSquare,
  ArrowUpRight,
  Building2,
} from "lucide-react";
import { obterEscolaLogada } from "@/modulos/escolas/consultas";
import { formatarKz } from "@/regras/calculo-preco";

export default async function PaginaPortalEscola() {
  const escola = await obterEscolaLogada();

  if (!escola) {
    return (
      <div className="mx-auto max-w-3xl rounded-[10px] border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#07182E]">
        <Building2 className="mx-auto h-8 w-8 text-[#FF2D75]" />
        <h1 className="mt-3 text-lg font-bold text-black dark:text-white">
          Nenhuma escola configurada
        </h1>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Crie uma conta com o perfil Escola em /registar para começar a gerir turmas, assiduidade, notas e propinas.
        </p>
      </div>
    );
  }

  const propinasPendentes = escola.propinas.filter((p) => p.estado !== "Pago");
  const totalPendenteKz = propinasPendentes.reduce((acc, p) => acc + p.valorKz, 0);
  const totalPresencas = escola.presencas.length;
  const totalFaltas = escola.presencas.filter((p) => p.estado === "Falta").length;
  const taxaPresenca =
    totalPresencas > 0
      ? Math.round(((totalPresencas - totalFaltas) / totalPresencas) * 100)
      : 100;

  const atalhos = [
    {
      rotulo: "Turmas & Matrículas",
      desc: "Criar turmas, matricular alunos e vincular professores",
      href: "/portal-escola/turmas",
      icone: Users,
    },
    {
      rotulo: "Chamada Diária",
      desc: "Registar presenças e enviar alerta Push de falta ao pai",
      href: "/portal-escola/assiduidade",
      icone: CheckSquare,
    },
    {
      rotulo: "Lançar Notas",
      desc: "Pautas trimestrais visíveis no Portal dos Pais",
      href: "/portal-escola/notas",
      icone: Award,
    },
    {
      rotulo: "Comunicados & Mensagens",
      desc: "Avisos Push em massa e conversa direta com pais",
      href: "/portal-escola/comunicacao",
      icone: MessageSquare,
    },
  ];

  return (
    <div className="tm-stagger container mx-auto max-w-7xl space-y-5 px-0 py-0 lg:px-8 lg:py-6">
      {/* LINHA 1: HERO BENTO DA ESCOLA (8) + FINANCEIRO PROPINAS (4) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-[10px] border border-white/10 border-l-[3px] border-l-[#FF2D75] bg-gradient-to-br from-[#0A192F] via-[#0B1E38] to-[#071426] p-6 text-white shadow-sm lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#FF6E9C]">
                Gestão Escolar · {escola.codigo} · Plano {escola.plano}
              </p>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white">
                {escola.nome}
              </h1>
              <p className="mt-1 text-xs text-slate-300">
                Gerencie turmas, assiduidade, pautas, propinas e comunicação direta com os encarregados.
              </p>
            </div>

            <Link
              href="/portal-escola/comunicacao"
              className="tm-btn-fluido inline-flex h-9 items-center gap-2 rounded-[6px] bg-[#FF2D75] px-4 text-xs font-semibold text-white hover:bg-[#e11d62]"
            >
              <Megaphone className="h-4 w-4" />
              Novo Comunicado Push
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-4 sm:grid-cols-4 sm:divide-x sm:divide-white/10">
            <div className="sm:pr-4">
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                Turmas
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-white">
                {escola.turmas.length}
              </p>
            </div>
            <div className="sm:px-4">
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                Alunos Activos
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-white">
                {escola.matriculas.length}
              </p>
            </div>
            <div className="sm:px-4">
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                Professores
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-white">
                {escola.professores.length}
              </p>
            </div>
            <div className="sm:pl-4">
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                Assiduidade
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-white">
                {taxaPresenca}%
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[10px] border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4 dark:border-slate-800 dark:bg-[#07182E]">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <CreditCard className="h-4 w-4 text-[#FF2D75]" />
                Propinas Escolares
              </span>
              <Link
                href="/portal-escola/propinas"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF2D75] hover:underline"
              >
                Gerir
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4">
              <p className="text-2xl font-bold tabular-nums text-[#FF2D75]">
                {formatarKz(totalPendenteKz)}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {propinasPendentes.length} propina(s) por liquidar ·{" "}
                {escola.propinas.length - propinasPendentes.length} paga(s)
              </p>
            </div>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
            <Link
              href="/portal-escola/propinas"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-black hover:text-[#FF2D75] dark:text-white"
            >
              Emitir propina mensal com aviso Push →
            </Link>
          </div>
        </div>
      </section>

      {/* LINHA 2: ATALHOS RÁPIDOS EM BENTO GRID */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {atalhos.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="tm-interativo group flex flex-col justify-between rounded-[10px] border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#07182E]"
          >
            <div className="flex items-center justify-between">
              <item.icone className="h-5 w-5 text-[#FF2D75]" />
              <ArrowUpRight className="h-4 w-4 text-slate-300 transition-colors group-hover:text-[#FF2D75] dark:text-slate-600" />
            </div>
            <div className="mt-3">
              <p className="text-sm font-bold text-black dark:text-white">
                {item.rotulo}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {item.desc}
              </p>
            </div>
          </Link>
        ))}
      </section>

      {/* LINHA 3: COMUNICADOS RECENTES (6) + ÚLTIMAS MATRÍCULAS (6) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-[10px] border border-slate-200 bg-white shadow-sm lg:col-span-6 dark:border-slate-800 dark:bg-[#07182E]">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-black dark:text-white">
              <Megaphone className="h-4 w-4 text-[#FF2D75]" />
              Comunicados recentes
            </span>
            <Link
              href="/portal-escola/comunicacao"
              className="text-xs font-semibold text-[#FF2D75] hover:underline"
            >
              Ver todos
            </Link>
          </div>
          {escola.comunicados.length === 0 ? (
            <p className="p-6 text-center text-xs text-slate-500">
              Ainda não publicou comunicados. Publique o primeiro aviso Push para os pais.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 px-5 dark:divide-slate-800">
              {escola.comunicados.slice(0, 4).map((c) => (
                <div key={c.id} className="py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-black dark:text-white">
                      {c.titulo}
                    </p>
                    <span className="shrink-0 rounded-[5px] border border-[#FF2D75]/30 bg-[#FF2D75]/[0.07] px-2 py-0.5 text-[10.5px] font-semibold text-[#FF2D75]">
                      {c.turma ? c.turma.nome : "Toda a escola"}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                    {c.mensagem}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[10px] border border-slate-200 bg-white shadow-sm lg:col-span-6 dark:border-slate-800 dark:bg-[#07182E]">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-black dark:text-white">
              <GraduationCap className="h-4 w-4 text-[#FF2D75]" />
              Alunos matriculados
            </span>
            <Link
              href="/portal-escola/turmas"
              className="text-xs font-semibold text-[#FF2D75] hover:underline"
            >
              Gerir matrículas
            </Link>
          </div>
          {escola.matriculas.length === 0 ? (
            <p className="p-6 text-center text-xs text-slate-500">
              Ainda não existem alunos matriculados. Crie uma turma e matricule o primeiro aluno.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 px-5 dark:divide-slate-800">
              {escola.matriculas.slice(0, 5).map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-black dark:text-white">
                      {m.aluno.nomeCompleto}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {m.numeroEstudante} · Encarregado: {m.aluno.encarregado.utilizador.nomeCompleto}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-[5px] border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-black dark:border-slate-700 dark:text-slate-200">
                    {m.turma.nome}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
