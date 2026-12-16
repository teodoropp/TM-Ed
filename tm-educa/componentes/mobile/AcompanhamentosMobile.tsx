/** @format */

"use client";

import * as React from "react";
import Link from "next/link";
import {
  CabecalhoMovel,
  CARTAO_MOVEL,
  ChipMovel,
  LinhaMovel,
  SeccaoMovel,
  SegmentadoMovel,
  VazioMovel,
  BOTAO_PRIMARIO_MOVEL,
  type TomChip,
} from "@/componentes/mobile/primitivas";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  CalendarClock,
  CheckCheck,
  Clock3,
  GraduationCap,
  MapPin,
  UserCheck,
  Wallet,
} from "lucide-react";

export interface AulaMovel {
  id: string;
  numeroSessao: number;
  dataHoraInicio: Date | string;
  dataHoraFim: Date | string;
  modalidade: string;
  estado: string;
  sumario: string | null;
}

export interface AcompanhamentoMovel {
  id: string;
  codigo: string;
  estado: string;
  disciplina: string;
  aluno: string;
  professor: string;
  telefoneProfessor: string;
  frequenciaSemanal: number;
  duracaoMinutos: number;
  horarioPreferencial: string;
  modalidade: string;
  local: string;
  mensalidade: string;
  precoPorAula: string;
  aulas: AulaMovel[];
}

const ROTULOS_ESTADO: Record<string, string> = {
  Agendada: "Agendada",
  Realizada: "Realizada",
  Cancelada: "Cancelada",
  Reagendada: "Reagendada",
  Substituida: "Substituída",
  Aluno_Ausente: "Aluno ausente",
  Professor_Ausente: "Falta do professor",
};

function formatarDia(d: Date | string) {
  return new Intl.DateTimeFormat("pt-PT", {
    weekday: "short",
    day: "2-digit",
    month: "short",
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

function classificar(aula: AulaMovel) {
  const fim = new Date(aula.dataHoraFim).getTime();
  const passada = fim < Date.now();
  const naoDada = passada && aula.estado === "Agendada";
  return { passada, naoDada };
}

function tomAula(aula: AulaMovel, naoDada: boolean): TomChip {
  if (naoDada) return "perigo";
  if (aula.estado === "Realizada") return "verde";
  if (aula.estado === "Agendada") return "rosa";
  if (aula.estado === "Cancelada") return "perigo";
  return "neutro";
}

function CartaoAula({ aula, destacar }: { aula: AulaMovel; destacar?: boolean }) {
  const { naoDada } = classificar(aula);

  return (
    <Link
      href={`/portal-encarregado/aulas/${aula.id}`}
      className={cn(
        "mb-2.5 block rounded-[12px] border p-3.5 last:mb-0",
        naoDada
          ? "border-[#FF2D75]/35 bg-[#FF2D75]/[0.03] dark:bg-[#FF2D75]/[0.06]"
          : destacar
            ? "border-[#FF2D75]/40 bg-white dark:bg-[#07182E]"
            : "border-slate-200 bg-white dark:border-slate-800 dark:bg-[#07182E]",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium tabular-nums text-slate-400">
              Sessão {aula.numeroSessao}
            </span>
            {destacar && (
              <span className="rounded-[5px] bg-[#FF2D75] px-1.5 py-[2px] text-[9.5px] font-bold text-white">
                Próxima
              </span>
            )}
          </div>
          <p className="mt-1 text-[13px] font-semibold capitalize text-slate-900 dark:text-white">
            {formatarDia(aula.dataHoraInicio)} · {formatarHora(aula.dataHoraInicio)}–
            {formatarHora(aula.dataHoraFim)}
          </p>
          <p className="mt-0.5 text-[11.5px] text-slate-400">{aula.modalidade}</p>
        </div>

        <ChipMovel tom={tomAula(aula, naoDada)}>
          {naoDada ? "Não dada" : ROTULOS_ESTADO[aula.estado] ?? aula.estado}
        </ChipMovel>
      </div>

      {(aula.sumario || naoDada) && (
        <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
          {aula.sumario ?? "O explicador ainda não submeteu o sumário desta sessão."}
        </p>
      )}

      {naoDada && (
        <span className={cn(BOTAO_PRIMARIO_MOVEL, "mt-3 w-full")}>Confirmar realizada</span>
      )}
    </Link>
  );
}

export function AcompanhamentosMobile({
  acompanhamentos,
}: {
  acompanhamentos: AcompanhamentoMovel[];
}) {
  const [activo, setActivo] = React.useState(acompanhamentos[0]?.id ?? "");
  const [separadorSessoes, setSeparadorSessoes] = React.useState<
    "seguinte" | "nao_confirmadas"
  >("seguinte");

  if (acompanhamentos.length === 0) {
    return (
      <div>
        <CabecalhoMovel
          titulo="Aulas e acompanhamentos"
          descricao="Planos de tutoria, explicadores e calendário das sessões."
        />
        <div className={CARTAO_MOVEL}>
          <VazioMovel
            icone={BookOpen}
            titulo="Nenhum acompanhamento ativo"
            descricao="Assim que um pedido for confirmado e o contrato formalizado, o plano e o calendário aparecem aqui."
            acao={
              <Link href="/portal-encarregado/pedidos" className={BOTAO_PRIMARIO_MOVEL}>
                Ver pedidos em curso
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const acomp = acompanhamentos.find((a) => a.id === activo) ?? acompanhamentos[0];

  const porConfirmar = acomp.aulas
    .filter((aula) => classificar(aula).naoDada)
    .sort(
      (a, b) =>
        new Date(a.dataHoraInicio).getTime() - new Date(b.dataHoraInicio).getTime(),
    );
  const futuras = acomp.aulas
    .filter((aula) => aula.estado === "Agendada" && !classificar(aula).naoDada)
    .sort(
      (a, b) =>
        new Date(a.dataHoraInicio).getTime() - new Date(b.dataHoraInicio).getTime(),
    );
  const passadas = acomp.aulas
    .filter((aula) => classificar(aula).passada && aula.estado !== "Agendada")
    .sort(
      (a, b) =>
        new Date(b.dataHoraInicio).getTime() - new Date(a.dataHoraInicio).getTime(),
    );

  const aulaASeguir = futuras[0] ?? porConfirmar[0] ?? null;
  const realizadas = acomp.aulas.filter((aula) => aula.estado === "Realizada").length;

  return (
    <div>
      <CabecalhoMovel
        titulo="Aulas e acompanhamentos"
        descricao="Planos de tutoria, explicadores e calendário das sessões."
      />

      {acompanhamentos.length > 1 && (
        <SegmentadoMovel
          className="mb-3"
          activo={acomp.id}
          aoEscolher={setActivo}
          opcoes={acompanhamentos.map((a) => ({
            id: a.id,
            rotulo: `${a.disciplina} · ${a.aluno.split(" ")[0]}`,
          }))}
        />
      )}

      {/* CARTÃO DO PLANO */}
      <div className="rounded-[12px] bg-[#0A192F] p-4 text-white">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-white/10">
            <GraduationCap className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold">{acomp.disciplina}</p>
            <p className="truncate text-[12px] text-slate-300">{acomp.aluno}</p>
          </div>
          <span className="ml-auto shrink-0 rounded-[7px] bg-white/10 px-2 py-[3px] text-[10.5px] font-semibold">
            {acomp.estado}
          </span>
        </div>

        <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
              Sessões
            </p>
            <p className="mt-0.5 text-[15px] font-semibold tabular-nums">{acomp.aulas.length}</p>
          </div>
          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
              Realizadas
            </p>
            <p className="mt-0.5 text-[15px] font-semibold tabular-nums">{realizadas}</p>
          </div>
          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
              Por confirmar
            </p>
            <p
              className={cn(
                "mt-0.5 text-[15px] font-semibold tabular-nums",
                porConfirmar.length > 0 && "text-[#FF6E9C]",
              )}
            >
              {porConfirmar.length}
            </p>
          </div>
        </div>
      </div>

      {/* PLANO CONTRATADO */}
      <SeccaoMovel titulo="O plano" />
      <div className={CARTAO_MOVEL}>
        <LinhaMovel
          icone={UserCheck}
          titulo={acomp.professor}
          legenda={acomp.telefoneProfessor}
          sufixo={<ChipMovel tom="neutro">Explicador</ChipMovel>}
        />
        <LinhaMovel
          icone={Clock3}
          titulo={`${acomp.frequenciaSemanal}x/semana · ${formatarDuracao(acomp.duracaoMinutos)}`}
          legenda={acomp.horarioPreferencial}
        />
        <LinhaMovel icone={MapPin} titulo={acomp.modalidade} legenda={acomp.local} />
        <LinhaMovel
          icone={Wallet}
          titulo={acomp.mensalidade}
          legenda={`${acomp.precoPorAula} por sessão`}
          sufixo={<ChipMovel tom="rosa">Mensalidade</ChipMovel>}
        />
      </div>

      {/* SEPARADORES DE SESSÕES: A SEGUIR vs NÃO CONFIRMADAS */}
      <SeccaoMovel titulo="Sessões" />
      <SegmentadoMovel
        className="mb-3"
        activo={separadorSessoes}
        aoEscolher={(id) =>
          setSeparadorSessoes(id as "seguinte" | "nao_confirmadas")
        }
        opcoes={[
          { id: "seguinte", rotulo: "A seguir" },
          {
            id: "nao_confirmadas",
            rotulo: "Não confirmadas",
            contador: porConfirmar.length,
          },
        ]}
      />

      {separadorSessoes === "seguinte" ? (
        aulaASeguir ? (
          <div>
            <CartaoAula aula={aulaASeguir} destacar />
            {porConfirmar.length > 0 && futuras.length > 0 && (
              <button
                type="button"
                onClick={() => setSeparadorSessoes("nao_confirmadas")}
                className="mt-2.5 flex w-full items-center justify-between rounded-[10px] border border-slate-200 bg-white px-3.5 py-2.5 text-left text-[12px] font-medium text-slate-700 transition-colors active:bg-slate-50 dark:border-slate-800 dark:bg-[#07182E] dark:text-slate-300"
              >
                <span>
                  {porConfirmar.length}{" "}
                  {porConfirmar.length === 1
                    ? "aula pendente de confirmação"
                    : "aulas pendentes de confirmação"}
                </span>
                <span className="font-semibold text-[#FF2D75]">Ver</span>
              </button>
            )}
          </div>
        ) : (
          <div className={CARTAO_MOVEL}>
            <VazioMovel
              icone={CalendarClock}
              titulo="Sem sessões agendadas"
              descricao="As aulas são geradas automaticamente a partir do plano contratado."
            />
          </div>
        )
      ) : porConfirmar.length === 0 ? (
        <div className={CARTAO_MOVEL}>
          <VazioMovel
            icone={CheckCheck}
            titulo="Tudo confirmado"
            descricao="Não existem aulas passadas pendentes de confirmação."
          />
        </div>
      ) : (
        porConfirmar.map((aula) => <CartaoAula key={aula.id} aula={aula} />)
      )}

      {passadas.length > 0 && (
        <>
          <SeccaoMovel titulo="Já realizadas" />
          <div className={CARTAO_MOVEL}>
            {passadas.slice(0, 8).map((aula) => (
              <LinhaMovel
                key={aula.id}
                icone={aula.estado === "Realizada" ? CheckCheck : Clock3}
                titulo={`Sessão ${aula.numeroSessao} · ${formatarDia(aula.dataHoraInicio)}`}
                legenda={aula.sumario ?? ROTULOS_ESTADO[aula.estado] ?? aula.estado}
                href={`/portal-encarregado/aulas/${aula.id}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
