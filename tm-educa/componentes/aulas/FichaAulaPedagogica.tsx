"use client";

import { useState, useTransition } from "react";
import { acaoCancelarAula, acaoConfirmarAulaRealizadaPeloPai } from "@/modulos/aulas/acoes";
import { Botao } from "@/componentes/ui/botao";
import { formatarKz } from "@/regras/calculo-preco";
import { EstadoAula } from "@prisma/client";
import {
  BookOpen,
  CalendarDays,
  FileText,
  UserCheck,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Info,
} from "lucide-react";
import Link from "next/link";
import { FormularioAgendarReposicao } from "@/componentes/aulas/FormularioAgendarReposicao";

interface PropriedadesFichaPedagogica {
  aula: {
    id: string;
    numeroSessao: number;
    dataHoraInicio: Date;
    dataHoraFim: Date;
    duracaoMinutos: number;
    modalidade: string;
    estado: EstadoAula;
    sumario: string | null;
    trabalhosDeCasa: string | null;
    observacoesPedagogicas: string | null;
    precoCobradoKz: number;
    registadoEm: Date | null;
    acompanhamento: {
      aluno: { nomeCompleto: string; anoEscolar: string };
      disciplina: { nome: string };
      professor: {
        utilizador: { nomeCompleto: string; telefone: string };
      };
    };
    aulaOriginalReposicao?: { id: string; aulaReposicao: { dataHoraInicio: Date; estado: EstadoAula } } | null;
    reposicaoDe?: { id: string; aulaOriginal: { dataHoraInicio: Date } } | null;
  };
}

const PAINEL =
  "overflow-hidden rounded-[5px] border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900";
const CABECALHO =
  "flex h-[52px] shrink-0 items-center gap-3 border-b border-slate-100 px-5 dark:border-slate-800";
const BADGE_CABECALHO =
  "flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400";
const TITULO_PAINEL = "truncate text-[13.5px] font-semibold text-slate-900 dark:text-white";
const ROTULO = "text-[10.5px] font-semibold uppercase tracking-wider text-slate-400";
const FACTO = "border-b border-slate-100 px-5 py-3.5 last:border-b-0 dark:border-slate-800";
const VALOR = "mt-1 text-[13px] font-semibold text-slate-900 dark:text-white";
const OBS = "text-[11.5px] text-slate-400";
const CHIP = "inline-flex shrink-0 items-center rounded-[5px] border px-2 py-0.5 text-[11px] font-semibold";

export function FichaAulaPedagogica({ aula }: PropriedadesFichaPedagogica) {
  const [pendente, iniciarTransicao] = useTransition();
  const [mostrarCancelamento, setMostrarCancelamento] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [mensagemSucesso, setMensagemSucesso] = useState<string | null>(null);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  const agora = new Date();
  const inicio = new Date(aula.dataHoraInicio);
  const fim = new Date(aula.dataHoraFim);
  const horasAteAula = (inicio.getTime() - agora.getTime()) / (1000 * 60 * 60);
  const temMaisDe24Horas = horasAteAula >= 24;

  const solicitarCancelamento = (e: React.FormEvent) => {
    e.preventDefault();
    if (!motivo.trim()) {
      setMensagemErro("Por favor, descreva o motivo do cancelamento.");
      return;
    }

    setMensagemSucesso(null);
    setMensagemErro(null);

    iniciarTransicao(async () => {
      const resposta = await acaoCancelarAula({
        aulaId: aula.id,
        motivo,
        responsavel: "ENCARREGADO",
      });

      if (resposta.sucesso) {
        setMensagemSucesso(resposta.mensagem);
        setMostrarCancelamento(false);
      } else {
        setMensagemErro(resposta.mensagem);
      }
    });
  };

  const formatarData = (d: Date) => {
    return new Date(d).toLocaleDateString("pt-PT", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  };

  const formatarHora = (d: Date) => {
    return new Date(d).toLocaleTimeString("pt-PT", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const ePassada = fim < new Date();
  const eNaoDada = ePassada && aula.estado === "Agendada";
  const [pendenteConfirmacao, setPendenteConfirmacao] = useState(false);

  const confirmarComoRealizadaPeloPai = async () => {
    setPendenteConfirmacao(true);
    setMensagemSucesso(null);
    setMensagemErro(null);
    try {
      const res = await acaoConfirmarAulaRealizadaPeloPai(aula.id);
      if (res.sucesso) {
        setMensagemSucesso(res.mensagem);
        setTimeout(() => {
          window.location.reload();
        }, 1200);
      } else {
        setMensagemErro(res.mensagem);
      }
    } catch {
      setMensagemErro("Ocorreu um erro ao tentar validar a aula.");
    } finally {
      setPendenteConfirmacao(false);
    }
  };

  const rotuloEstado = eNaoDada
    ? "Não dada"
    : aula.estado === "Realizada"
    ? "Realizada"
    : aula.estado === "Agendada"
    ? "Agendada"
    : aula.estado === "Aluno_Ausente"
    ? "Aluno ausente"
    : aula.estado === "Professor_Ausente"
    ? "Falta do professor"
    : aula.estado === "Cancelada"
    ? "Cancelada"
    : aula.estado === "Reagendada"
    ? "Reagendada"
    : aula.estado === "Substituida"
    ? "Substituída"
    : aula.estado;

  const classeEstado = eNaoDada
    ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
    : aula.estado === "Realizada"
    ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
    : aula.estado === "Agendada"
    ? "border-[#FF2D75]/30 bg-[#FF2D75]/[0.06] text-[#FF2D75]"
    : aula.estado === "Cancelada"
    ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
    : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";

  const temConteudoPedagogico = aula.estado === "Realizada";
  const mostrarFormularioReposicao =
    !aula.aulaOriginalReposicao &&
    (aula.estado === "Cancelada" || aula.estado === "Professor_Ausente") &&
    aula.precoCobradoKz === 0;

  return (
    <div className="space-y-5">
      <Link
        href="/portal-encarregado/acompanhamentos"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-[#FF2D75] dark:text-slate-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Acompanhamentos e aulas
      </Link>

      {mensagemSucesso && (
        <div className="rounded-[5px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-[12.5px] font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300">
          {mensagemSucesso}
        </div>
      )}

      {mensagemErro && (
        <div className="rounded-[5px] border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
          {mensagemErro}
        </div>
      )}

      <div className="grid grid-cols-12 gap-5">
        {/* COLUNA PRINCIPAL */}
        <div className="col-span-12 space-y-5 lg:col-span-8">
          <div className={PAINEL}>
            <div className={CABECALHO}>
              <span className={BADGE_CABECALHO}>
                <FileText className="h-[15px] w-[15px]" />
              </span>
              <h1 className={TITULO_PAINEL}>
                Sessão n.º {aula.numeroSessao} · {aula.acompanhamento.disciplina.nome}
              </h1>
              <span className={`ml-auto ${CHIP} ${classeEstado}`}>{rotuloEstado}</span>
            </div>

            {temConteudoPedagogico ? (
              <>
                <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                  <h2 className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <FileText className="h-3.5 w-3.5 text-slate-400" />
                    Sumário curricular lecionado
                  </h2>
                  <p className="whitespace-pre-line text-[12.8px] leading-relaxed text-slate-700 dark:text-slate-300">
                    {aula.sumario || "Sumário em elaboração pelo professor."}
                  </p>
                </div>

                {aula.trabalhosDeCasa && (
                  <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                    <h2 className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                      Trabalhos de casa
                    </h2>
                    <p className="whitespace-pre-line text-[12.8px] leading-relaxed text-slate-700 dark:text-slate-300">
                      {aula.trabalhosDeCasa}
                    </p>
                  </div>
                )}

                {aula.observacoesPedagogicas && (
                  <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                    <h2 className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                      Observações e desempenho do aluno
                    </h2>
                    <p className="whitespace-pre-line text-[12.8px] leading-relaxed text-slate-700 dark:text-slate-300">
                      {aula.observacoesPedagogicas}
                    </p>
                  </div>
                )}

                {aula.registadoEm && (
                  <div className="bg-slate-50/50 px-5 py-3 dark:bg-slate-800/30">
                    <p className="text-[11.5px] text-slate-400">
                      Sumário registado pelo explicador a{" "}
                      {new Date(aula.registadoEm).toLocaleDateString("pt-PT")} às{" "}
                      {new Date(aula.registadoEm).toLocaleTimeString("pt-PT", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      .
                    </p>
                  </div>
                )}
              </>
            ) : (
              <>
                {eNaoDada ? (
                  <div className="flex items-start gap-3 border-b border-slate-100 bg-[#FF2D75]/[0.03] px-5 py-4 dark:border-slate-800">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF2D75]" />
                    <div>
                      <p className="text-[12.5px] font-semibold text-slate-900 dark:text-white">
                        O explicador não submeteu o sumário desta sessão
                      </p>
                      <p className="mt-1 text-[12px] leading-relaxed text-slate-600 dark:text-slate-300">
                        A data desta aula já decorreu sem registo de sumário nem de presença. Conforme a regra
                        TM-Educa, a aula é considerada não dada, a menos que confirme que foi lecionada.
                      </p>
                      <div className="mt-3">
                        <Botao
                          type="button"
                          variante="primario"
                          tamanho="sm"
                          onClick={confirmarComoRealizadaPeloPai}
                          disabled={pendenteConfirmacao}
                          className="gap-1.5 text-xs font-semibold"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {pendenteConfirmacao ? "A validar..." : "Confirmar que a aula foi realizada"}
                        </Botao>
                      </div>
                    </div>
                  </div>
                ) : aula.estado === "Agendada" ? (
                  <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <p className="text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                      Esta aula está agendada no calendário regular do acompanhamento. O sumário pedagógico e os
                      trabalhos de casa ficam disponíveis aqui logo após a conclusão da sessão.
                    </p>
                  </div>
                ) : null}

                {aula.aulaOriginalReposicao && (
                  <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                    <h2 className={ROTULO}>Reposição oficial agendada</h2>
                    <p className="mt-1 text-[12.5px] text-slate-700 dark:text-slate-300">
                      Foi gerada uma nova sessão de reposição marcada para{" "}
                      {new Date(aula.aulaOriginalReposicao.aulaReposicao.dataHoraInicio).toLocaleDateString(
                        "pt-PT",
                      )}
                      .
                    </p>
                  </div>
                )}

                <div className="px-5 py-4">
                  <h2 className={ROTULO}>Notas de ocorrência</h2>
                  {aula.observacoesPedagogicas ? (
                    <p className="mt-1.5 whitespace-pre-line text-[12.5px] leading-relaxed text-slate-700 dark:text-slate-300">
                      {aula.observacoesPedagogicas}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[12.5px] italic text-slate-400">
                      Sem notas registadas para esta sessão.
                    </p>
                  )}
                </div>
              </>
            )}
          </div>

          {mostrarFormularioReposicao && (
            <FormularioAgendarReposicao
              aulaOriginalId={aula.id}
              duracaoMinutosPadrao={aula.duracaoMinutos}
              alunoNome={aula.acompanhamento.aluno.nomeCompleto}
              disciplinaNome={aula.acompanhamento.disciplina.nome}
            />
          )}
        </div>

        {/* COLUNA LATERAL */}
        <div className="col-span-12 lg:col-span-4">
          <div className="space-y-5 lg:sticky lg:top-6">
            <div className={PAINEL}>
              <div className={CABECALHO}>
                <span className={BADGE_CABECALHO}>
                  <CalendarDays className="h-[15px] w-[15px]" />
                </span>
                <h2 className={TITULO_PAINEL}>Detalhes da sessão</h2>
              </div>

              <div className={FACTO}>
                <span className={ROTULO}>Data e horário</span>
                <p className={`${VALOR} capitalize`}>{formatarData(inicio)}</p>
                <p className={OBS}>
                  {formatarHora(inicio)} às {formatarHora(fim)} · {aula.duracaoMinutos} min
                </p>
              </div>

              <div className={FACTO}>
                <span className={ROTULO}>Aluno</span>
                <p className={VALOR}>{aula.acompanhamento.aluno.nomeCompleto}</p>
                <p className={OBS}>{aula.acompanhamento.aluno.anoEscolar}</p>
              </div>

              <div className={FACTO}>
                <span className={ROTULO}>Disciplina</span>
                <p className={VALOR}>{aula.acompanhamento.disciplina.nome}</p>
              </div>

              <div className={FACTO}>
                <span className={ROTULO}>Explicador</span>
                <p className={VALOR}>{aula.acompanhamento.professor.utilizador.nomeCompleto}</p>
                <p className={OBS}>{aula.acompanhamento.professor.utilizador.telefone}</p>
              </div>

              <div className={FACTO}>
                <span className={ROTULO}>Modalidade</span>
                <p className={VALOR}>{aula.modalidade}</p>
              </div>

              <div className={FACTO}>
                <span className={ROTULO}>Valor da sessão</span>
                {aula.precoCobradoKz > 0 ? (
                  <p className="mt-1 text-base font-semibold text-[#FF2D75]">
                    {formatarKz(aula.precoCobradoKz)}
                  </p>
                ) : (
                  <p className={VALOR}>Não cobrada</p>
                )}
              </div>
            </div>

            {aula.estado === "Agendada" && (
              <div className={PAINEL}>
                <div className={CABECALHO}>
                  <span className={BADGE_CABECALHO}>
                    <AlertTriangle className="h-[15px] w-[15px]" />
                  </span>
                  <h2 className={TITULO_PAINEL}>Impossibilidade</h2>
                </div>

                {!mostrarCancelamento ? (
                  <div className="px-5 py-4">
                    <p className="text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
                      Avise a TM-Educa se a sessão não se puder realizar. Com mais de 24 horas de antecedência a
                      aula não é consumida.
                    </p>
                    <Botao
                      type="button"
                      variante="contorno"
                      tamanho="sm"
                      className="mt-3 w-full justify-center"
                      onClick={() => setMostrarCancelamento(true)}
                    >
                      Avisar impossibilidade
                    </Botao>
                  </div>
                ) : (
                  <div className="px-5 py-4">
                    <p className="text-[12px] leading-relaxed text-slate-600 dark:text-slate-300">
                      {temMaisDe24Horas ? (
                        <>
                          <strong className="font-semibold text-slate-900 dark:text-white">
                            Aviso prévio tempestivo ({horasAteAula.toFixed(1)} horas restantes):
                          </strong>{" "}
                          faltam mais de 24 horas para o início da aula, por isso esta sessão não será consumida e
                          terá direito a agendar uma reposição sem custos adicionais.
                        </>
                      ) : (
                        <>
                          <strong className="font-semibold text-slate-900 dark:text-white">
                            Menos de 24 horas ({Math.max(0, horasAteAula).toFixed(1)}h restantes):
                          </strong>{" "}
                          conforme os termos contratuais aceites, a aula será contabilizada para salvaguardar a
                          remuneração do professor pela reserva exclusiva da agenda.
                        </>
                      )}
                    </p>

                    <form onSubmit={solicitarCancelamento} className="mt-3 space-y-2.5">
                      <textarea
                        rows={3}
                        required
                        value={motivo}
                        onChange={(e) => setMotivo(e.target.value)}
                        placeholder="Indique o motivo da ausência ou cancelamento..."
                        className="w-full rounded-[5px] border border-slate-200 bg-white p-2.5 text-xs text-slate-900 outline-none transition-colors focus:border-[#FF2D75] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                      <div className="flex gap-2">
                        <Botao
                          type="button"
                          variante="contorno"
                          tamanho="sm"
                          className="flex-1 justify-center"
                          onClick={() => setMostrarCancelamento(false)}
                        >
                          Voltar
                        </Botao>
                        <Botao
                          type="submit"
                          variante="primario"
                          tamanho="sm"
                          className="flex-1 justify-center"
                          disabled={pendente}
                        >
                          {pendente ? "A cancelar..." : "Confirmar"}
                        </Botao>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
