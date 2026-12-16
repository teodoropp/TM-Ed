/** @format */

"use client";

import * as React from "react";
import { ModalSumarioAula } from "@/componentes/professores/ModalSumarioAula";
import {
  CabecalhoMovel,
  CARTAO_MOVEL,
  ChipMovel,
  SeccaoMovel,
  SegmentadoMovel,
  VazioMovel,
  BOTAO_PRIMARIO_MOVEL,
  BOTAO_NEUTRO_MOVEL,
  type TomChip,
} from "@/componentes/mobile/primitivas";
import { cn } from "@/lib/utils";
import { BookOpen, CheckCheck, MapPin, Phone, User } from "lucide-react";

export interface AulaDocenteMovel {
  id: string;
  dataHoraInicio: Date | string;
  dataHoraFim: Date | string;
  duracaoMinutos: number;
  modalidade: string;
  estado: string;
  sumario?: string | null;
  trabalhosDeCasa?: string | null;
  observacoesPedagogicas?: string | null;
  acompanhamento: {
    aluno: { nomeCompleto: string; anoEscolar: string };
    disciplina: { nome: string };
    encarregado: { utilizador: { nomeCompleto: string; telefone: string | null } };
    municipio?: string | null;
    bairro?: string | null;
  };
}

const ROTULOS: Record<string, string> = {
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

function tom(aula: AulaDocenteMovel, pendente: boolean): TomChip {
  if (pendente) return "perigo";
  if (aula.estado === "Realizada") return "verde";
  if (aula.estado === "Agendada") return "rosa";
  if (aula.estado === "Cancelada") return "perigo";
  return "neutro";
}

export function AulasProfessorMobile({ aulas }: { aulas: AulaDocenteMovel[] }) {
  const [aba, setAba] = React.useState<"pendentes" | "proximas" | "feitas">("pendentes");
  const [aulaAberta, setAulaAberta] = React.useState<AulaDocenteMovel | null>(null);

  const agora = Date.now();

  const pendentes = aulas
    .filter((a) => a.estado === "Agendada" && new Date(a.dataHoraFim).getTime() < agora)
    .sort(
      (a, b) =>
        new Date(b.dataHoraInicio).getTime() - new Date(a.dataHoraInicio).getTime(),
    );

  const proximas = aulas
    .filter((a) => a.estado === "Agendada" && new Date(a.dataHoraFim).getTime() >= agora)
    .sort(
      (a, b) =>
        new Date(a.dataHoraInicio).getTime() - new Date(b.dataHoraInicio).getTime(),
    );

  const feitas = aulas
    .filter((a) => a.estado !== "Agendada")
    .sort(
      (a, b) =>
        new Date(b.dataHoraInicio).getTime() - new Date(a.dataHoraInicio).getTime(),
    );

  const lista = aba === "pendentes" ? pendentes : aba === "proximas" ? proximas : feitas;

  return (
    <div>
      <CabecalhoMovel
        titulo="Aulas e sumários"
        descricao="Registe o sumário e a presença logo a seguir a cada sessão."
      />

      {pendentes.length > 0 && (
        <div className="mb-3 flex items-center gap-3 rounded-[12px] border border-l-[3px] border-[#FF2D75]/30 border-l-[#FF2D75] bg-[#FF2D75]/[0.03] p-3.5 dark:bg-[#FF2D75]/[0.06]">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#FF2D75]/10 text-[#FF2D75]">
            <BookOpen className="h-[17px] w-[17px]" />
          </span>
          <p className="text-[12px] leading-relaxed text-slate-700 dark:text-slate-200">
            <strong className="font-semibold">
              {pendentes.length} {pendentes.length === 1 ? "aula" : "aulas"} sem sumário.
            </strong>{" "}
            Sem registo, a sessão conta como não dada e não entra na remuneração.
          </p>
        </div>
      )}

      <SegmentadoMovel
        className="mb-3"
        activo={aba}
        aoEscolher={(id) => setAba(id as typeof aba)}
        opcoes={[
          { id: "pendentes", rotulo: "Por registar", contador: pendentes.length },
          { id: "proximas", rotulo: "Próximas", contador: proximas.length },
          { id: "feitas", rotulo: "Histórico" },
        ]}
      />

      {lista.length === 0 ? (
        <div className={CARTAO_MOVEL}>
          <VazioMovel
            icone={aba === "pendentes" ? CheckCheck : BookOpen}
            titulo={
              aba === "pendentes"
                ? "Nenhum sumário em falta"
                : aba === "proximas"
                  ? "Sem aulas marcadas"
                  : "Ainda não há sessões registadas"
            }
            descricao={
              aba === "pendentes"
                ? "Está tudo registado. Obrigado por manter os sumários em dia."
                : "As sessões aparecem aqui assim que um acompanhamento lhe for atribuído."
            }
          />
        </div>
      ) : (
        lista.map((aula) => {
          const pendente =
            aula.estado === "Agendada" && new Date(aula.dataHoraFim).getTime() < agora;
          const futura = new Date(aula.dataHoraInicio).getTime() > agora;
          const local = aula.acompanhamento.municipio
            ? `${aula.acompanhamento.municipio}${
                aula.acompanhamento.bairro ? `, ${aula.acompanhamento.bairro}` : ""
              }`
            : null;

          return (
            <div
              key={aula.id}
              className={cn(
                "mb-2.5 rounded-[12px] border p-3.5",
                pendente
                  ? "border-[#FF2D75]/35 bg-[#FF2D75]/[0.03] dark:bg-[#FF2D75]/[0.06]"
                  : "border-slate-200 bg-white dark:border-slate-800 dark:bg-[#07182E]",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold capitalize text-slate-900 dark:text-white">
                    {formatarDia(aula.dataHoraInicio)} · {formatarHora(aula.dataHoraInicio)}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] text-slate-600 dark:text-slate-300">
                    {aula.acompanhamento.disciplina.nome} · {aula.duracaoMinutos} min
                  </p>
                </div>
                <ChipMovel tom={tom(aula, pendente)}>
                  {pendente ? "Sem sumário" : ROTULOS[aula.estado] ?? aula.estado}
                </ChipMovel>
              </div>

              <div className="mt-2.5 space-y-1 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                <p className="flex items-center gap-2 text-[11.5px] text-slate-600 dark:text-slate-300">
                  <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">
                    {aula.acompanhamento.aluno.nomeCompleto}
                    <span className="text-slate-400">
                      {" "}
                      · {aula.acompanhamento.aluno.anoEscolar}
                    </span>
                  </span>
                </p>
                <p className="flex items-center gap-2 text-[11.5px] text-slate-600 dark:text-slate-300">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">
                    {aula.modalidade}
                    {local ? ` · ${local}` : ""}
                  </span>
                </p>
                {aula.acompanhamento.encarregado.utilizador.telefone && (
                  <a
                    href={`tel:${aula.acompanhamento.encarregado.utilizador.telefone}`}
                    className="flex items-center gap-2 text-[11.5px] text-slate-600 dark:text-slate-300"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">
                      {aula.acompanhamento.encarregado.utilizador.nomeCompleto}
                      <span className="text-[#FF2D75]">
                        {" "}
                        · {aula.acompanhamento.encarregado.utilizador.telefone}
                      </span>
                    </span>
                  </a>
                )}
              </div>

              {aula.sumario && (
                <p className="mt-2.5 line-clamp-2 border-t border-slate-100 pt-2.5 text-[11.5px] leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  {aula.sumario}
                </p>
              )}

              {!futura && (
                <button
                  type="button"
                  onClick={() => setAulaAberta(aula)}
                  className={cn(
                    aula.sumario ? BOTAO_NEUTRO_MOVEL : BOTAO_PRIMARIO_MOVEL,
                    "mt-3 w-full",
                  )}
                >
                  {aula.sumario ? "Ver / editar sumário" : "Registar sumário e presença"}
                </button>
              )}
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
