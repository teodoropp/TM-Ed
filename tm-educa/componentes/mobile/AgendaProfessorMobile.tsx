/** @format */

"use client";

import * as React from "react";
import { ModalSumarioAula } from "@/componentes/professores/ModalSumarioAula";
import {
  CabecalhoMovel,
  CARTAO_MOVEL,
  ChipMovel,
  VazioMovel,
  BOTAO_PRIMARIO_MOVEL,
  BOTAO_NEUTRO_MOVEL,
} from "@/componentes/mobile/primitivas";
import type { AulaDocenteMovel } from "@/componentes/mobile/AulasProfessorMobile";
import { cn } from "@/lib/utils";
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, Phone, User } from "lucide-react";

const DIAS_CURTOS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function inicioDaSemana(data: Date) {
  const d = new Date(data);
  const diaSemana = d.getDay();
  const recuo = diaSemana === 0 ? 6 : diaSemana - 1; // semana começa à segunda
  d.setDate(d.getDate() - recuo);
  d.setHours(0, 0, 0, 0);
  return d;
}

function mesmoDia(a: Date, b: Date) {
  return (
    a.getDate() === b.getDate() &&
    a.getMonth() === b.getMonth() &&
    a.getFullYear() === b.getFullYear()
  );
}

function formatarHora(d: Date | string) {
  return new Intl.DateTimeFormat("pt-PT", { hour: "2-digit", minute: "2-digit" }).format(
    new Date(d),
  );
}

export function AgendaProfessorMobile({ aulas }: { aulas: AulaDocenteMovel[] }) {
  const hoje = React.useMemo(() => new Date(), []);
  const [semana, setSemana] = React.useState(() => inicioDaSemana(hoje));
  const [diaEscolhido, setDiaEscolhido] = React.useState(() => {
    const d = new Date(hoje);
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [aulaAberta, setAulaAberta] = React.useState<AulaDocenteMovel | null>(null);

  const dias = React.useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date(semana);
        d.setDate(semana.getDate() + i);
        return d;
      }),
    [semana],
  );

  const aulasDoDia = (dia: Date) =>
    aulas
      .filter((aula) => mesmoDia(new Date(aula.dataHoraInicio), dia))
      .sort(
        (a, b) =>
          new Date(a.dataHoraInicio).getTime() - new Date(b.dataHoraInicio).getTime(),
      );

  const listaDoDia = aulasDoDia(diaEscolhido);

  const rotuloSemana = `${new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "short",
  }).format(dias[0])} – ${new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "short",
  }).format(dias[6])}`;

  const mudarSemana = (passo: number) => {
    const nova = new Date(semana);
    nova.setDate(semana.getDate() + passo * 7);
    setSemana(nova);
    setDiaEscolhido(nova);
  };

  return (
    <div>
      <CabecalhoMovel
        titulo="A minha agenda"
        descricao="As sessões da semana, dia a dia, com os contactos à mão."
      />

      {/* NAVEGAÇÃO DA SEMANA */}
      <div className="mb-2.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => mudarSemana(-1)}
          aria-label="Semana anterior"
          className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-slate-200 text-slate-500 active:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <p className="flex-1 text-center text-[12.5px] font-semibold capitalize text-slate-700 dark:text-slate-200">
          {rotuloSemana}
        </p>

        <button
          type="button"
          onClick={() => mudarSemana(1)}
          aria-label="Semana seguinte"
          className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-slate-200 text-slate-500 active:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* TIRA DOS DIAS */}
      <div className="mb-3.5 grid grid-cols-7 gap-1.5">
        {dias.map((dia) => {
          const total = aulasDoDia(dia).length;
          const escolhido = mesmoDia(dia, diaEscolhido);
          const eHoje = mesmoDia(dia, hoje);

          return (
            <button
              key={dia.toISOString()}
              type="button"
              onClick={() => setDiaEscolhido(dia)}
              className={cn(
                "rounded-[11px] border py-2 text-center transition-colors",
                escolhido
                  ? "border-[#FF2D75] bg-[#FF2D75] text-white"
                  : "border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-[#07182E] dark:text-slate-200",
              )}
            >
              <span
                className={cn(
                  "block text-[9.5px] font-bold uppercase",
                  escolhido ? "text-white/70" : "text-slate-400",
                )}
              >
                {DIAS_CURTOS[dia.getDay()]}
              </span>
              <span
                className={cn(
                  "mt-0.5 block text-[15px] font-semibold tabular-nums",
                  eHoje && !escolhido && "text-[#FF2D75]",
                )}
              >
                {dia.getDate()}
              </span>
              <span
                className={cn(
                  "mx-auto mt-1 block h-[5px] w-[5px] rounded-full",
                  total > 0
                    ? escolhido
                      ? "bg-white"
                      : "bg-[#FF2D75]"
                    : "bg-transparent",
                )}
              />
            </button>
          );
        })}
      </div>

      {/* AULAS DO DIA */}
      {listaDoDia.length === 0 ? (
        <div className={CARTAO_MOVEL}>
          <VazioMovel
            icone={CalendarDays}
            titulo="Sem aulas neste dia"
            descricao="Escolha outro dia na tira acima ou navegue para outra semana."
          />
        </div>
      ) : (
        listaDoDia.map((aula) => {
          const pendente =
            aula.estado === "Agendada" && new Date(aula.dataHoraFim).getTime() < Date.now();
          const futura = new Date(aula.dataHoraInicio).getTime() > Date.now();
          const local = aula.acompanhamento.municipio
            ? `${aula.acompanhamento.municipio}${
                aula.acompanhamento.bairro ? `, ${aula.acompanhamento.bairro}` : ""
              }`
            : null;

          return (
            <div
              key={aula.id}
              className={cn(
                "mb-2.5 flex gap-3 rounded-[12px] border p-3.5",
                pendente
                  ? "border-[#FF2D75]/35 bg-[#FF2D75]/[0.03] dark:bg-[#FF2D75]/[0.06]"
                  : "border-slate-200 bg-white dark:border-slate-800 dark:bg-[#07182E]",
              )}
            >
              <div className="flex w-[52px] shrink-0 flex-col items-center justify-center rounded-[10px] bg-[#0A192F] py-2 text-white">
                <span className="text-[13px] font-semibold tabular-nums">
                  {formatarHora(aula.dataHoraInicio)}
                </span>
                <span className="mt-0.5 text-[9.5px] text-slate-400">
                  {aula.duracaoMinutos}m
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-[13px] font-semibold text-slate-900 dark:text-white">
                    {aula.acompanhamento.disciplina.nome}
                  </p>
                  {pendente ? (
                    <ChipMovel tom="perigo">Sem sumário</ChipMovel>
                  ) : aula.estado === "Realizada" ? (
                    <ChipMovel tom="verde">Dada</ChipMovel>
                  ) : (
                    <ChipMovel tom="rosa">Agendada</ChipMovel>
                  )}
                </div>

                <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-slate-600 dark:text-slate-300">
                  <User className="h-3 w-3 shrink-0 text-slate-400" />
                  <span className="truncate">{aula.acompanhamento.aluno.nomeCompleto}</span>
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-slate-400">
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span className="truncate">
                    {aula.modalidade}
                    {local ? ` · ${local}` : ""}
                  </span>
                </p>

                <div className="mt-2.5 flex gap-2">
                  {aula.acompanhamento.encarregado.utilizador.telefone && (
                    <a
                      href={`tel:${aula.acompanhamento.encarregado.utilizador.telefone}`}
                      className={cn(BOTAO_NEUTRO_MOVEL, "h-9 flex-1 px-2 text-[11.5px]")}
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Ligar
                    </a>
                  )}
                  {!futura && (
                    <button
                      type="button"
                      onClick={() => setAulaAberta(aula)}
                      className={cn(
                        aula.sumario ? BOTAO_NEUTRO_MOVEL : BOTAO_PRIMARIO_MOVEL,
                        "h-9 flex-1 px-2 text-[11.5px]",
                      )}
                    >
                      {aula.sumario ? "Ver sumário" : "Sumário"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}

      {aulaAberta && (
        <ModalSumarioAula
          aula={aulaAberta}
          aberto
          aoFechar={() => setAulaAberta(null)}
          aoConcluir={() => setAulaAberta(null)}
        />
      )}
    </div>
  );
}
