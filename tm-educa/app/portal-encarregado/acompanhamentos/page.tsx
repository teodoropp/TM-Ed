export const dynamic = "force-dynamic";

import Link from "next/link";
import { redirect } from "next/navigation";
import { obterUtilizadorAutenticado } from "@/modulos/autenticacao/consultas";
import { obterMeusAcompanhamentosEncarregado } from "@/modulos/contratos/consultas";
import { GrelhaAgendaAulas } from "@/componentes/calendario/grelha-agenda-aulas";
import { formatarKz } from "@/regras/calculo-preco";
import { Botao } from "@/componentes/ui/botao";
import { CabecalhoPaginaPais } from "@/componentes/encarregados/CabecalhoPaginaPais";
import { EstadoVazioPais } from "@/componentes/encarregados/EstadoVazioPais";
import {
  AcompanhamentosMobile,
  type AcompanhamentoMovel,
} from "@/componentes/mobile/AcompanhamentosMobile";
import {
  BookOpen,
  GraduationCap,
  Clock,
  MapPin,
  UserCheck,
  Award,
  CalendarClock,
} from "lucide-react";

export const metadata = {
  title: "Acompanhamentos & Aulas | Portal dos Pais",
};

const ROTULO = "flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400";

export default async function PaginaAcompanhamentosEncarregado() {
  const utilizador = await obterUtilizadorAutenticado();
  if (!utilizador || utilizador.funcao !== "ENCARREGADO") {
    redirect("/entrar?callbackUrl=/portal-encarregado/acompanhamentos");
  }

  const acompanhamentos = await obterMeusAcompanhamentosEncarregado();
  const agora = new Date();

  const paraMovel: AcompanhamentoMovel[] = acompanhamentos.map((acomp) => ({
    id: acomp.id,
    codigo: acomp.codigo,
    estado: acomp.estado,
    disciplina: acomp.disciplina.nome,
    aluno: acomp.aluno.nomeCompleto,
    professor: acomp.professor.utilizador.nomeCompleto,
    telefoneProfessor: acomp.professor.utilizador.telefone,
    frequenciaSemanal: acomp.frequenciaSemanal,
    duracaoMinutos: acomp.duracaoMinutos,
    horarioPreferencial: acomp.horarioPreferencial,
    modalidade: acomp.modalidade,
    local: acomp.municipio
      ? `${acomp.municipio}${acomp.bairro ? `, ${acomp.bairro}` : ""}`
      : "Sessão online",
    mensalidade: formatarKz(acomp.estimativaMensalKz),
    precoPorAula: formatarKz(acomp.precoPorAulaKz),
    aulas: acomp.aulas.map((aula) => ({
      id: aula.id,
      numeroSessao: aula.numeroSessao,
      dataHoraInicio: aula.dataHoraInicio,
      dataHoraFim: aula.dataHoraFim,
      modalidade: aula.modalidade,
      estado: aula.estado,
      sumario: aula.sumario,
    })),
  }));

  return (
    <div className="container mx-auto max-w-6xl space-y-5 px-0 py-0 lg:px-8 lg:py-8">
      {/* TELEMÓVEL */}
      <div className="lg:hidden">
        <AcompanhamentosMobile acompanhamentos={paraMovel} />
      </div>

      <div className="hidden lg:block">
      <CabecalhoPaginaPais
        titulo="Acompanhamentos e Aulas"
        descricao="Consulte os planos de tutoria ativos, os dados dos explicadores e o calendário oficial de sessões dos seus filhos."
        icone={CalendarClock}
        acoes={
          <Link href="/portal-encarregado/pedidos/novo">
            <Botao className="gap-2 shadow-sm">
              <Award className="h-4 w-4" />
              Novo Acompanhamento
            </Botao>
          </Link>
        }
      />
      </div>

      <div className="hidden lg:block">
      {acompanhamentos.length === 0 ? (
        <EstadoVazioPais
          icone={BookOpen}
          tom="aviso"
          titulo="Nenhum acompanhamento ativo"
          descricao="Assim que um pedido de apoio for confirmado e o contrato formalizado, o plano e o calendário oficial das aulas surgirão aqui."
          acao={{
            rotulo: "Ver Pedidos em Curso",
            href: "/portal-encarregado/pedidos",
          }}
        />
      ) : (
        <div className="space-y-5">
          {acompanhamentos.map((acomp) => {
            const aulas = acomp.aulas.map((aula) => ({
              id: aula.id,
              numeroSessao: aula.numeroSessao,
              dataHoraInicio: aula.dataHoraInicio,
              dataHoraFim: aula.dataHoraFim,
              duracaoMinutos: aula.duracaoMinutos,
              modalidade: aula.modalidade,
              estado: aula.estado,
              sumario: aula.sumario,
            }));

            const realizadas = aulas.filter((aula) => aula.estado === "Realizada").length;
            const porConfirmar = aulas.filter(
              (aula) => aula.estado === "Agendada" && new Date(aula.dataHoraFim) < agora,
            ).length;
            const agendadas = aulas.filter(
              (aula) => aula.estado === "Agendada" && new Date(aula.dataHoraFim) >= agora,
            ).length;

            const contagens = [
              { rotulo: "Sessões", valor: aulas.length, destaque: false },
              { rotulo: "Realizadas", valor: realizadas, destaque: false },
              { rotulo: "Por confirmar", valor: porConfirmar, destaque: porConfirmar > 0 },
              { rotulo: "Agendadas", valor: agendadas, destaque: false },
            ];

            return (
              <div
                key={acomp.id}
                className="overflow-hidden rounded-[5px] border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                {/* CABEÇALHO DO ACOMPANHAMENTO */}
                <div className="flex h-[52px] shrink-0 items-center gap-3 border-b border-slate-100 px-5 dark:border-slate-800">
                  <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    <GraduationCap className="h-[15px] w-[15px]" />
                  </span>
                  <h2 className="truncate text-[13.5px] font-semibold text-slate-900 dark:text-white">
                    {acomp.disciplina.nome} · {acomp.aluno.nomeCompleto}
                  </h2>
                  <span className="hidden shrink-0 font-mono text-[11px] text-slate-400 sm:inline">
                    {acomp.codigo}
                    {acomp.contrato && ` · ${acomp.contrato.numeroContrato}`}
                  </span>
                  <span className="ml-auto shrink-0 rounded-[5px] border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                    {acomp.estado}
                  </span>
                </div>

                {/* FAIXA DE CONTAGENS */}
                <div className="grid grid-cols-2 border-b border-slate-100 bg-slate-50/50 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-800/30">
                  {contagens.map((item, indice) => (
                    <div
                      key={item.rotulo}
                      className={`border-slate-100 px-5 py-2.5 sm:border-l sm:border-t-0 sm:first:border-l-0 dark:border-slate-800 ${
                        indice % 2 === 1 ? "border-l" : ""
                      } ${indice >= 2 ? "border-t" : ""}`}
                    >
                      <p className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                        {item.rotulo}
                      </p>
                      <p
                        className={`mt-0.5 text-[15px] font-semibold tabular-nums ${
                          item.destaque ? "text-[#FF2D75]" : "text-slate-900 dark:text-white"
                        }`}
                      >
                        {item.valor}
                      </p>
                    </div>
                  ))}
                </div>

                {/* AGENDA + PLANO CONTRATADO */}
                <div className="grid grid-cols-12">
                  <div className="col-span-12 lg:col-span-8">
                    <GrelhaAgendaAulas aulas={aulas} tipoPortal="ENCARREGADO" variante="integrada" />
                  </div>

                  <div className="col-span-12 border-t border-slate-100 lg:col-span-4 lg:border-t-0 lg:border-l dark:border-slate-800">
                    <div className="border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
                      <span className={ROTULO}>
                        <UserCheck className="h-3 w-3 text-slate-400" /> Explicador titular
                      </span>
                      <p className="mt-1 text-[13px] font-semibold text-slate-900 dark:text-white">
                        {acomp.professor.utilizador.nomeCompleto}
                      </p>
                      <p className="text-[11.5px] text-slate-400">{acomp.professor.utilizador.telefone}</p>
                    </div>

                    <div className="border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
                      <span className={ROTULO}>
                        <Clock className="h-3 w-3 text-slate-400" /> Ritmo de aulas
                      </span>
                      <p className="mt-1 text-[13px] font-semibold text-slate-900 dark:text-white">
                        {acomp.frequenciaSemanal}x/semana · {acomp.duracaoMinutos} min
                      </p>
                      <p className="text-[11.5px] text-slate-400">{acomp.horarioPreferencial}</p>
                    </div>

                    <div className="border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
                      <span className={ROTULO}>
                        <MapPin className="h-3 w-3 text-slate-400" /> Modalidade
                      </span>
                      <p className="mt-1 text-[13px] font-semibold text-slate-900 dark:text-white">
                        {acomp.modalidade}
                      </p>
                      <p className="text-[11.5px] text-slate-400">
                        {acomp.municipio ? `${acomp.municipio}${acomp.bairro ? `, ${acomp.bairro}` : ""}` : "Sessão online"}
                      </p>
                    </div>

                    <div className="px-5 py-3.5">
                      <span className={ROTULO}>Mensalidade contratada</span>
                      <p className="mt-1 text-base font-semibold text-[#FF2D75]">
                        {formatarKz(acomp.estimativaMensalKz)}
                      </p>
                      <p className="text-[11.5px] text-slate-400">
                        {formatarKz(acomp.precoPorAulaKz)} por sessão
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
}
