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
  Calendar,
  Clock3,
  DollarSign,
  GraduationCap,
  Inbox,
  MapPin,
  PencilLine,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface AulaProfessorMovel {
  id: string;
  dataHoraInicio: Date | string;
  duracaoMinutos: number;
  estado: string;
  aluno: string;
  disciplina: string;
  modalidade: string;
  local: string | null;
}

interface InicioProfessorMobileProps {
  primeiroNome: string;
  aulasHoje: AulaProfessorMovel[];
  proximasAulas: AulaProfessorMovel[];
  porSumariar: AulaProfessorMovel[];
  propostasPendentes: number;
  totalAlunos: number;
  totalLiquidado: string;
}

const ATALHOS: { rotulo: string; href: string; icone: LucideIcon }[] = [
  { rotulo: "Agenda", href: "/portal-professor/agenda", icone: Calendar },
  { rotulo: "Sumários", href: "/portal-professor/aulas", icone: PencilLine },
  { rotulo: "Alunos", href: "/portal-professor/alunos", icone: Users },
  { rotulo: "Horários", href: "/portal-professor/disponibilidade", icone: Clock3 },
];

function saudacao() {
  const hora = new Date().getHours();
  if (hora < 12) return "Bom dia";
  if (hora < 19) return "Boa tarde";
  return "Boa noite";
}

function formatarHora(d: Date | string) {
  return new Intl.DateTimeFormat("pt-PT", { hour: "2-digit", minute: "2-digit" }).format(
    new Date(d),
  );
}

function formatarDia(d: Date | string) {
  return new Intl.DateTimeFormat("pt-PT", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  }).format(new Date(d));
}

export function InicioProfessorMobile({
  primeiroNome,
  aulasHoje,
  proximasAulas,
  porSumariar,
  propostasPendentes,
  totalAlunos,
  totalLiquidado,
}: InicioProfessorMobileProps) {
  const agora = Date.now();
  const proximaDeHoje =
    aulasHoje.find((a) => new Date(a.dataHoraInicio).getTime() >= agora) ?? aulasHoje[0];

  const dataHoje = new Intl.DateTimeFormat("pt-PT", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <div>
      <div className="mb-3.5 px-0.5">
        <h1 className="text-[20px] font-semibold tracking-tight text-slate-900 dark:text-white">
          {saudacao()}, {primeiroNome}
        </h1>
        <p className="mt-0.5 text-[12px] capitalize text-slate-400">{dataHoje}</p>
      </div>

      {/* O DIA */}
      {proximaDeHoje ? (
        <Link
          href="/portal-professor/agenda"
          className="relative block overflow-hidden rounded-[12px] bg-[#0A192F] p-4 text-white"
        >
          <span
            aria-hidden="true"
            className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#FF2D75]/15"
          />
          <p className="relative text-[10.5px] font-bold uppercase tracking-wider text-[#FF9DBD]">
            Hoje · {aulasHoje.length} {aulasHoje.length === 1 ? "aula" : "aulas"}
          </p>
          <p className="relative mt-1.5 text-[17px] font-semibold">
            {formatarHora(proximaDeHoje.dataHoraInicio)} · {proximaDeHoje.disciplina}
          </p>
          <p className="relative mt-0.5 text-[12px] text-slate-300">
            {proximaDeHoje.aluno} · {proximaDeHoje.duracaoMinutos} min
          </p>

          <div className="relative mt-3.5 flex items-center gap-2.5 border-t border-white/10 pt-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10">
              <MapPin className="h-[15px] w-[15px]" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[12px]">{proximaDeHoje.modalidade}</span>
              {proximaDeHoje.local && (
                <span className="block truncate text-[11px] text-slate-400">
                  {proximaDeHoje.local}
                </span>
              )}
            </span>
            <span className="ml-auto shrink-0 rounded-[9px] bg-[#FF2D75] px-3 py-2 text-[11.5px] font-semibold">
              Ver agenda
            </span>
          </div>
        </Link>
      ) : (
        <div className={CARTAO_MOVEL}>
          <VazioMovel
            icone={Calendar}
            titulo="Hoje não tem aulas"
            descricao="Aproveite para rever a sua disponibilidade ou responder a propostas pendentes."
          />
        </div>
      )}

      {/* A PRECISAR DE SI */}
      {(porSumariar.length > 0 || propostasPendentes > 0) && (
        <>
          <SeccaoMovel titulo="A precisar de si" />

          {porSumariar.length > 0 && (
            <Link
              href="/portal-professor/aulas"
              className="mb-2.5 flex items-center gap-3 rounded-[12px] border border-l-[3px] border-[#FF2D75]/30 border-l-[#FF2D75] bg-[#FF2D75]/[0.03] p-3.5 dark:bg-[#FF2D75]/[0.06]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#FF2D75]/10 text-[#FF2D75]">
                <PencilLine className="h-[17px] w-[17px]" />
              </span>
              <span className="min-w-0">
                <span className="block text-[12.5px] font-semibold text-slate-900 dark:text-white">
                  {porSumariar.length}{" "}
                  {porSumariar.length === 1 ? "aula por sumariar" : "aulas por sumariar"}
                </span>
                <span className="block text-[11.5px] text-slate-400">
                  Sem sumário a aula conta como não dada.
                </span>
              </span>
              <span className="ml-auto shrink-0 rounded-[9px] bg-[#FF2D75] px-3.5 py-2 text-[11.5px] font-semibold text-white">
                Registar
              </span>
            </Link>
          )}

          {propostasPendentes > 0 && (
            <Link
              href="/portal-professor/propostas"
              className="mb-2.5 flex items-center gap-3 rounded-[12px] border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#07182E]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-amber-50 text-amber-500 dark:bg-amber-950/40">
                <Inbox className="h-[17px] w-[17px]" />
              </span>
              <span className="min-w-0">
                <span className="block text-[12.5px] font-semibold text-slate-900 dark:text-white">
                  {propostasPendentes}{" "}
                  {propostasPendentes === 1 ? "proposta nova" : "propostas novas"}
                </span>
                <span className="block text-[11.5px] text-slate-400">
                  Aguardam a sua resposta.
                </span>
              </span>
              <ChipMovel tom="rosa" className="ml-auto">
                Ver
              </ChipMovel>
            </Link>
          )}
        </>
      )}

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

      {/* NÚMEROS */}
      <SeccaoMovel titulo="Os seus números" />
      <div className="grid grid-cols-2 gap-2.5">
        <Link
          href="/portal-professor/alunos"
          className="rounded-[12px] border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#07182E]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
            <Users className="h-[16px] w-[16px]" />
          </span>
          <p className="mt-2.5 text-[20px] font-semibold leading-none tabular-nums text-slate-900 dark:text-white">
            {totalAlunos}
          </p>
          <p className="mt-1 text-[11.5px] text-slate-400">Alunos acompanhados</p>
        </Link>

        <Link
          href="/portal-professor/remuneracoes"
          className="rounded-[12px] border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#07182E]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
            <DollarSign className="h-[16px] w-[16px]" />
          </span>
          <p className="mt-2.5 text-[16px] font-semibold leading-none tabular-nums text-slate-900 dark:text-white">
            {totalLiquidado}
          </p>
          <p className="mt-1 text-[11.5px] text-slate-400">Total liquidado</p>
        </Link>
      </div>

      {/* AULAS DE HOJE */}
      {aulasHoje.length > 0 && (
        <>
          <SeccaoMovel
            titulo="O dia de hoje"
            acao={
              <Link
                href="/portal-professor/agenda"
                className="text-[11px] font-semibold text-[#FF2D75]"
              >
                Ver agenda
              </Link>
            }
          />
          <div className={CARTAO_MOVEL}>
            {aulasHoje.map((aula) => (
              <LinhaMovel
                key={aula.id}
                icone={GraduationCap}
                destaque={aula.id === proximaDeHoje?.id}
                titulo={`${formatarHora(aula.dataHoraInicio)} · ${aula.disciplina}`}
                legenda={`${aula.aluno} · ${aula.modalidade}`}
                sufixo={
                  aula.estado === "Realizada" ? (
                    <ChipMovel tom="verde">Dada</ChipMovel>
                  ) : (
                    <ChipMovel tom="rosa">Por dar</ChipMovel>
                  )
                }
              />
            ))}
          </div>
        </>
      )}

      {/* PRÓXIMAS */}
      <SeccaoMovel titulo="Próximas sessões" />
      <div className={CARTAO_MOVEL}>
        {proximasAulas.length === 0 ? (
          <VazioMovel
            icone={Calendar}
            titulo="Sem sessões marcadas"
            descricao="As aulas aparecem aqui assim que um acompanhamento lhe for atribuído."
          />
        ) : (
          proximasAulas.map((aula) => (
            <LinhaMovel
              key={aula.id}
              icone={Calendar}
              titulo={`${formatarDia(aula.dataHoraInicio)} · ${formatarHora(aula.dataHoraInicio)}`}
              legenda={`${aula.disciplina} · ${aula.aluno}`}
            />
          ))
        )}
      </div>
    </div>
  );
}
