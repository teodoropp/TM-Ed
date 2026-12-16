"use client";

import React, { useState, useMemo } from "react";
import { acaoCriarPedido } from "@/modulos/pedidos/acoes";
import { formatarKz, calcularEstimativaMultiplosServicos } from "@/regras/calculo-preco";
import { Botao } from "@/componentes/ui/botao";
import { Input } from "@/componentes/ui/input";
import { ModalidadeAula, ObjetivoPedagogico } from "@prisma/client";
import {
  GraduationCap,
  BookOpen,
  MapPin,
  CalendarClock,
  CheckCircle2,
  Info,
  Loader2,
  Check,
  FileText,
  Wallet,
  Target,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { ModalComprovativoPedidoPDF } from "./ModalComprovativoPedidoPDF";

export interface AlunoOpcao {
  id: string;
  nomeCompleto: string;
  anoEscolar: string;
  sistemaEnsino?: string | null;
}

export interface DisciplinaOpcao {
  id: string;
  nome: string;
}

export interface PrecoAnoOpcao {
  /** Identificador do ano no catálogo curricular (CatalogoAnoEscolar). */
  anoId: string;
  /** Nome canónico do ano (ex.: "7.º Ano"). */
  anoNome: string;
  /** Ciclo a que o ano pertence, para apresentação. */
  cicloNome?: string;
  precos: {
    duracaoMinutos: number;
    precoPorAulaKz: number;
  }[];
}

interface PropsFormularioPedido {
  alunos: AlunoOpcao[];
  disciplinas: DisciplinaOpcao[];
  precosPorAno: PrecoAnoOpcao[];
  moradaPredefinida?: {
    municipio?: string | null;
    bairro?: string | null;
    endereco?: string | null;
  };
}

/** Normaliza o ano do filho para o nome canónico do catálogo (sem o ciclo). */
function normalizarAno(ano: string | undefined | null): string {
  if (!ano) return "";
  return ano.replace(/\s*\(.*\)\s*$/, "").trim();
}

/**
 * Núcleo curricular do II Ciclo do Ensino Secundário.
 *
 * A partir do 10.º ano os alunos frequentam cursos diferentes, pelo que
 * além do núcleo comum o pai indica as restantes disciplinas no campo de texto.
 */
const NUCLEO_II_CICLO = ["Matemática", "Física", "Língua Portuguesa"];

/** Nome do ciclo do II Ciclo, tal como está no catálogo. */
const CICLO_II_SECUNDARIO = "II Ciclo do Ensino Secundário";

/**
 * Períodos e horas de início disponíveis para as aulas.
 *
 * O pai escolhe primeiro o período (Manhã, Tarde, Noite ou Sábado) e depois a
 * hora exacta dentro desse período. O fim da sessão é calculado
 * automaticamente a partir da duração escolhida na secção 3.
 */
const PERIODOS_HORARIOS = [
  {
    id: "manha",
    rotulo: "Manhã",
    horas: ["07:00", "08:00", "09:00", "10:00"],
  },
  {
    id: "tarde",
    rotulo: "Tarde",
    horas: ["13:00", "14:00", "15:00", "16:00"],
  },
  {
    id: "noite",
    rotulo: "Noite",
    horas: ["17:00", "18:00", "19:00", "20:00"],
  },
  {
    id: "sabado",
    rotulo: "Sábado",
    horas: ["08:00", "09:00", "10:00", "11:00"],
  },
];

/** Calcula a hora de fim somando a duração da sessão à hora de início. */
function calcularHoraFim(horaInicio: string, duracaoMinutos: number): string {
  const [h, m] = horaInicio.split(":").map((n) => parseInt(n, 10));
  const total = h * 60 + m + duracaoMinutos;
  const hh = Math.floor(total / 60) % 24;
  const mm = total % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

/** Formata a duração em horas e minutos (ex.: 45 min, 1h, 1h 30min). */
function formatarDuracaoHorasMinutos(minutos: number): string {
  const horas = Math.floor(minutos / 60);
  const mins = minutos % 60;
  if (horas === 0) return `${mins} min`;
  if (mins === 0) return `${horas}h`;
  return `${horas}h ${mins}min`;
}

const ROTULO = "block text-xs font-medium text-slate-700 dark:text-slate-300";
const CAMPO =
  "mt-1.5 h-10 w-full rounded-[5px] border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-[#FF2D75] focus:ring-1 focus:ring-[#FF2D75]/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white";
const CAIXA_TEXTO =
  "mt-1.5 w-full resize-none rounded-[5px] border border-slate-300 bg-white p-3 text-sm text-slate-900 outline-none focus:border-[#FF2D75] focus:ring-1 focus:ring-[#FF2D75]/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white";

/** Botão de escolha dentro de uma grelha de largura fixa. */
function Escolha({
  activo,
  rotulo,
  titulo,
  aoClicar,
  desactivado,
}: {
  activo: boolean;
  rotulo: string;
  titulo?: string;
  aoClicar: () => void;
  desactivado?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={aoClicar}
      aria-pressed={activo}
      title={titulo}
      disabled={desactivado}
      className={cn(
        "flex h-9 items-center justify-center gap-1.5 rounded-[5px] border px-2 text-xs tabular-nums transition-colors",
        activo
          ? "border-[#FF2D75] bg-[#FF2D75]/10 font-medium text-[#FF2D75]"
          : "border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:text-slate-300"
      )}
    >
      {activo && <Check className="h-3 w-3 shrink-0" strokeWidth={3} />}
      <span className="truncate">{rotulo}</span>
    </button>
  );
}

/** Opção larga, com título e nota. */
function Opcao({
  activo,
  titulo,
  nota,
  aoClicar,
}: {
  activo: boolean;
  titulo: string;
  nota?: string;
  aoClicar: () => void;
}) {
  return (
    <button
      type="button"
      onClick={aoClicar}
      aria-pressed={activo}
      className={cn(
        "flex items-start gap-2.5 rounded-[5px] border px-3 py-2.5 text-left transition-colors",
        activo ? "border-[#FF2D75] bg-[#FF2D75]/5" : "border-slate-200 hover:border-slate-300 dark:border-slate-700"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
          activo ? "border-[#FF2D75] bg-[#FF2D75] text-white" : "border-slate-300 dark:border-slate-600"
        )}
      >
        {activo && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] font-medium text-slate-900 dark:text-white">{titulo}</span>
        {nota && <span className="block text-[11px] text-slate-500 dark:text-slate-400">{nota}</span>}
      </span>
    </button>
  );
}

/** Passo numerado do pedido, com o mesmo cabeçalho de 52 px em toda a secção. */
function Passo({
  numero,
  icone: Icone,
  titulo,
  nota,
  children,
}: {
  numero: number;
  icone: LucideIcon;
  titulo: string;
  nota: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-[5px] border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex h-[52px] shrink-0 items-center gap-3 border-b border-slate-100 px-5 dark:border-slate-800">
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
        >
          <Icone className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{titulo}</p>
          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{nota}</p>
        </div>
        <span className="shrink-0 text-[11px] tabular-nums text-slate-400">{numero} de 4</span>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function FormularioPedido({
  alunos,
  disciplinas,
  precosPorAno,
  moradaPredefinida,
}: PropsFormularioPedido) {
  const router = useRouter();

  // Estados do Formulário
  const [alunoId, setAlunoId] = useState<string>(alunos[0]?.id || "");
  /**
   * Modo de selecção das disciplinas:
   *  - "todas": contrato com todas as disciplinas disponíveis (predefinição);
   *  - "personalizar": o pai escolhe individualmente as disciplinas.
   */
  const [modoDisciplinas, setModoDisciplinas] = useState<"todas" | "personalizar">(
    "todas"
  );
  const [disciplinasSelecionadas, setDisciplinasSelecionadas] = useState<string[]>(
    []
  );
  /** Disciplinas extra escritas pelo pai (II Ciclo — cursos diferentes). */
  const [disciplinasAdicionais, setDisciplinasAdicionais] = useState<string>("");
  const [modalidade, setModalidade] = useState<ModalidadeAula>(ModalidadeAula.Domicilio);
  const [duracaoMinutos, setDuracaoMinutos] = useState<number>(60);
  const [frequenciaSemanal, setFrequenciaSemanal] = useState<number>(3);
  const [diasSelecionados, setDiasSelecionados] = useState<string[]>(["Segunda", "Quarta", "Sexta"]);
  const [periodoHorario, setPeriodoHorario] = useState<string>(PERIODOS_HORARIOS[1].id);
  const [horaInicio, setHoraInicio] = useState<string>(PERIODOS_HORARIOS[1].horas[2]);
  const [objetivo, setObjetivo] = useState<ObjetivoPedagogico>(ObjetivoPedagogico.AcompanhamentoContinuo);
  const [observacoes, setObservacoes] = useState<string>("");

  // Morada (pré-preenchida com o perfil do pai)
  const [municipio, setMunicipio] = useState<string>(moradaPredefinida?.municipio || "Luanda");
  const [bairro, setBairro] = useState<string>(moradaPredefinida?.bairro || "");
  const [endereco, setEndereco] = useState<string>(moradaPredefinida?.endereco || "");

  const [aSubmeter, setASubmeter] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [modalComprovativoAberto, setModalComprovativoAberto] = useState(false);

  /* Aluno selecionado. */
  const alunoSelecionado = useMemo(
    () => alunos.find((a) => a.id === alunoId),
    [alunos, alunoId]
  );

  /**
   * Ano escolar em vigor. É independente do ano registado no perfil do filho:
   * o pai pode contratar apoio para um ano diferente (ex.: o filho acabou de
   * avançar de classe). Determina o preço por aula e, com este, o total.
   */
  const [anoEscolarId, setAnoEscolarId] = useState<string>("");

  /** Ano canónico do filho, normalizado para o catálogo. */
  const anoDoFilho = useMemo(
    () => normalizarAno(alunoSelecionado?.anoEscolar),
    [alunoSelecionado]
  );

  /** Ano escolar selecionado (dados do catálogo de preços). */
  const anoSelecionado = useMemo(
    () => precosPorAno.find((p) => p.anoId === anoEscolarId),
    [precosPorAno, anoEscolarId]
  );

  /**
   * No II Ciclo do Ensino Secundário só o núcleo comum é seleccionável —
   * as restantes disciplinas do curso são escritas pelo pai.
   */
  const ehIIciclo = anoSelecionado?.cicloNome === CICLO_II_SECUNDARIO;

  /** Disciplinas disponíveis para o ano escolar escolhido. */
  const disciplinasDisponiveis = useMemo(() => {
    if (!ehIIciclo) return disciplinas;
    return disciplinas.filter((d) => NUCLEO_II_CICLO.includes(d.nome));
  }, [disciplinas, ehIIciclo]);

  /**
   * Ao trocar de ano escolar, as disciplinas seleccionadas são reconciliadas
   * com as disponíveis para o novo ciclo.
   */
  const [anoAplicado, setAnoAplicado] = useState<string>("");
  if (anoAplicado !== anoEscolarId) {
    setAnoAplicado(anoEscolarId);
    setDisciplinasSelecionadas((atuais) => {
      const validas = atuais.filter((id) =>
        disciplinasDisponiveis.some((d) => d.id === id)
      );
      if (validas.length > 0) return validas;
      return disciplinasDisponiveis.map((d) => d.id);
    });
    if (!ehIIciclo) setDisciplinasAdicionais("");
  }

  /**
   * Alterna entre "Todas as disciplinas" e "Personalizar selecção".
   * Ao passar para personalizado, as disciplinas ficam todas marcadas para
   * que o pai apenas desligue as que não pretende.
   */
  function definirModoDisciplinas(modo: "todas" | "personalizar") {
    setModoDisciplinas(modo);
    if (modo === "personalizar") {
      setDisciplinasSelecionadas((atuais) => {
        const validas = atuais.filter((id) =>
          disciplinasDisponiveis.some((d) => d.id === id)
        );
        return validas.length > 0
          ? validas
          : disciplinasDisponiveis.map((d) => d.id);
      });
    }
  }

  /**
   * Ao trocar de filho, o ano acompanha automaticamente o ano registado no
   * perfil (mantendo a escolha manual sempre que o pai a alterar).
   */
  function aoSelecionarAluno(novoAlunoId: string) {
    setAlunoId(novoAlunoId);
    const novoAluno = alunos.find((a) => a.id === novoAlunoId);
    const anoCorrespondente = precosPorAno.find(
      (p) => p.anoNome === normalizarAno(novoAluno?.anoEscolar)
    );
    if (anoCorrespondente) setAnoEscolarId(anoCorrespondente.anoId);
  }

  /** Período seleccionado e as horas disponíveis dentro dele. */
  const periodoSelecionado = useMemo(
    () =>
      PERIODOS_HORARIOS.find((p) => p.id === periodoHorario) ??
      PERIODOS_HORARIOS[0],
    [periodoHorario]
  );

  /** Ao trocar de período, a hora passa para a primeira hora desse período. */
  function aoSelecionarPeriodo(periodoId: string) {
    setPeriodoHorario(periodoId);
    const novoPeriodo = PERIODOS_HORARIOS.find((p) => p.id === periodoId);
    if (novoPeriodo) setHoraInicio(novoPeriodo.horas[0]);
  }

  /** Hora de fim da sessão, calculada a partir da hora de início e da duração. */
  const horaFim = useMemo(
    () => calcularHoraFim(horaInicio, duracaoMinutos),
    [horaInicio, duracaoMinutos]
  );

  /**
   * Horário preferencial gravado no pedido.
   * Mantém o formato "Período (HH:MM - HH:MM)", lido pelo gerador de
   * calendário para fixar a hora de início de cada sessão.
   */
  const horarioPreferencial = `${periodoSelecionado.rotulo} (${horaInicio} - ${horaFim})`;

  /* Preço por aula correspondente ao ano e à duração escolhidos. */
  const precoAulaUnitario = useMemo(() => {
    if (!anoSelecionado) return 0;
    const itemPreco = anoSelecionado.precos.find(
      (p) => p.duracaoMinutos === duracaoMinutos
    );
    return itemPreco ? itemPreco.precoPorAulaKz : 0;
  }, [anoSelecionado, duracaoMinutos]);

  /**
   * Disciplinas que entram no pedido: todas as disponíveis (modo "todas") ou
   * apenas as escolhidas individualmente (modo "personalizar").
   */
  const disciplinasEfectivas = useMemo(
    () =>
      modoDisciplinas === "todas"
        ? disciplinasDisponiveis
        : disciplinasSelecionadas
            .map((id) => disciplinas.find((d) => d.id === id))
            .filter((d): d is DisciplinaOpcao => Boolean(d)),
    [modoDisciplinas, disciplinasDisponiveis, disciplinasSelecionadas, disciplinas]
  );

  /**
   * Estimativa mensal oficial do acompanhamento escolar.
   * Regra oficial TM-Educa: O valor é fixado por ano de escolaridade e duração da aula,
   * multiplicado pela frequência semanal e 4 semanas do mês.
   * A quantidade de disciplinas escolhidas NÃO altera o valor — todas as disciplinas
   * curriculares selecionadas estão integradas no mesmo plano.
   */
  const totalAulasMes = frequenciaSemanal * 4;
  const estimativaMensalTotal = useMemo(() => {
    return precoAulaUnitario * totalAulasMes;
  }, [precoAulaUnitario, totalAulasMes]);

  /* Ano inicial: o do primeiro filho registado. */
  const anoInicial = useMemo(() => {
    const primeiro = alunos[0];
    const correspondente = precosPorAno.find(
      (p) => p.anoNome === normalizarAno(primeiro?.anoEscolar)
    );
    return correspondente?.anoId ?? precosPorAno[0]?.anoId ?? "";
  }, [alunos, precosPorAno]);

  /* Sincroniza o ano inicial com o primeiro filho. */
  const [anoInicialAplicado, setAnoInicialAplicado] = useState(false);
  if (!anoInicialAplicado && anoInicial) {
    setAnoInicialAplicado(true);
    if (!anoEscolarId) setAnoEscolarId(anoInicial);
  }

  function alternarDia(dia: string) {
    if (diasSelecionados.includes(dia)) {
      if (diasSelecionados.length > 1) {
        setDiasSelecionados(diasSelecionados.filter((d) => d !== dia));
      }
    } else {
      setDiasSelecionados([...diasSelecionados, dia]);
    }
  }

  function alternarDisciplina(disciplinaId: string) {
    setDisciplinasSelecionadas((atuais) =>
      atuais.includes(disciplinaId)
        ? atuais.filter((d) => d !== disciplinaId)
        : [...atuais, disciplinaId]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!alunoId || !anoEscolarId || disciplinasEfectivas.length === 0) {
      setErro(
        "Por favor, selecione o filho, o ano escolar e pelo menos uma disciplina."
      );
      return;
    }

    setASubmeter(true);
    setErro(null);

    const res = await acaoCriarPedido({
      alunoId,
      anoEscolarId,
      disciplinasIds: disciplinasEfectivas.map((d) => d.id),
      disciplinasAdicionais: ehIIciclo ? disciplinasAdicionais : undefined,
      modalidade,
      duracaoMinutos,
      frequenciaSemanal,
      diasSemana: diasSelecionados.join(", "),
      horarioPreferencial,
      objetivo,
      observacoes,
      municipio: modalidade === "Domicilio" ? municipio : undefined,
      bairro: modalidade === "Domicilio" ? bairro : undefined,
      endereco: modalidade === "Domicilio" ? endereco : undefined,
    });

    setASubmeter(false);

    if (res.sucesso && res.pedidoId) {
      router.push(`/portal-encarregado/pedidos/${res.pedidoId}`);
    } else {
      setErro(res.mensagem);
    }
  }

  /** Avisos mostrados no resumo, antes de submeter. */
  const avisos = useMemo(() => {
    const lista: string[] = [];
    if (diasSelecionados.length < frequenciaSemanal) {
      lista.push(
        `Escolheu ${frequenciaSemanal} aulas por semana mas apenas ${diasSelecionados.length} dia${
          diasSelecionados.length === 1 ? "" : "s"
        }.`
      );
    }
    if (disciplinasEfectivas.length === 0) lista.push("Escolha pelo menos uma disciplina.");
    if (precoAulaUnitario === 0) lista.push("Este ano escolar ainda não tem preço definido para esta duração.");
    if (modalidade === ModalidadeAula.Domicilio && !bairro.trim()) lista.push("Indique o bairro para as aulas ao domicílio.");
    return lista;
  }, [diasSelecionados, frequenciaSemanal, disciplinasEfectivas, precoAulaUnitario, modalidade, bairro]);

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* ---------- PASSOS ---------- */}
      <div className="flex flex-col gap-5 lg:col-span-8">
        <Passo numero={1} icone={GraduationCap} titulo="Aluno e disciplinas" nota="Quem recebe o apoio e em que matérias">
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pedido-filho" className={ROTULO}>
                  Filho <span className="text-[#FF2D75]">*</span>
                </label>
                <select
                  id="pedido-filho"
                  value={alunoId}
                  onChange={(e) => aoSelecionarAluno(e.target.value)}
                  className={CAMPO}
                  required
                >
                  {alunos.map((aluno) => (
                    <option key={aluno.id} value={aluno.id}>
                      {aluno.nomeCompleto} · {aluno.anoEscolar}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="pedido-ano" className={ROTULO}>
                  Ano escolar do apoio <span className="text-[#FF2D75]">*</span>
                </label>
                <select
                  id="pedido-ano"
                  value={anoEscolarId}
                  onChange={(e) => setAnoEscolarId(e.target.value)}
                  className={CAMPO}
                  required
                >
                  {precosPorAno.map((ano) => (
                    <option key={ano.anoId} value={ano.anoId}>
                      {ano.anoNome}
                      {ano.cicloNome ? ` · ${ano.cicloNome}` : ""}
                    </option>
                  ))}
                </select>
                {anoDoFilho && anoSelecionado && anoSelecionado.anoNome !== anoDoFilho && (
                  <p className="mt-1.5 text-[11px] text-amber-700 dark:text-amber-400">
                    O perfil do filho diz {anoDoFilho}. Está a pedir apoio para outro ano.
                  </p>
                )}
              </div>
            </div>

            <div>
              <span className={ROTULO}>
                Disciplinas <span className="text-[#FF2D75]">*</span>
              </span>
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Opcao
                  activo={modoDisciplinas === "todas"}
                  titulo="Todas as disciplinas"
                  nota={`As ${disciplinasDisponiveis.length} do plano curricular`}
                  aoClicar={() => definirModoDisciplinas("todas")}
                />
                <Opcao
                  activo={modoDisciplinas === "personalizar"}
                  titulo="Escolher disciplinas"
                  nota="Seleccionar apenas algumas"
                  aoClicar={() => definirModoDisciplinas("personalizar")}
                />
              </div>

              {modoDisciplinas === "personalizar" && (
                <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {disciplinasDisponiveis.map((disciplina) => (
                    <Escolha
                      key={disciplina.id}
                      activo={disciplinasSelecionadas.includes(disciplina.id)}
                      rotulo={disciplina.nome}
                      titulo={disciplina.nome}
                      aoClicar={() => alternarDisciplina(disciplina.id)}
                    />
                  ))}
                </div>
              )}

              <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-4 text-slate-500 dark:text-slate-400">
                <Info aria-hidden="true" className="mt-px h-3.5 w-3.5 shrink-0" />
                O valor é fixado por ano de escolaridade. Escolher mais disciplinas não aumenta a mensalidade.
              </p>
            </div>

            {ehIIciclo && (
              <div>
                <label htmlFor="pedido-adicionais" className={ROTULO}>
                  Outras disciplinas do curso
                </label>
                <Input
                  id="pedido-adicionais"
                  value={disciplinasAdicionais}
                  onChange={(e) => setDisciplinasAdicionais(e.target.value)}
                  placeholder="Ex.: Desenho, Economia, Biologia"
                  className="mt-1.5"
                />
                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  No II Ciclo só o núcleo comum é seleccionável. Escreva aqui as restantes do curso.
                </p>
              </div>
            )}
          </div>
        </Passo>

        <Passo numero={2} icone={MapPin} titulo="Modalidade e local" nota="Onde decorrem as sessões">
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Opcao
                activo={modalidade === ModalidadeAula.Domicilio}
                titulo="Ao domicílio"
                nota="O explicador desloca-se a casa, em Luanda"
                aoClicar={() => setModalidade(ModalidadeAula.Domicilio)}
              />
              <Opcao
                activo={modalidade === ModalidadeAula.Online}
                titulo="Online"
                nota="Sessões com quadro interactivo, em todo o país"
                aoClicar={() => setModalidade(ModalidadeAula.Online)}
              />
            </div>

            {modalidade === ModalidadeAula.Domicilio && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="pedido-municipio" className={ROTULO}>
                    Município <span className="text-[#FF2D75]">*</span>
                  </label>
                  <Input
                    id="pedido-municipio"
                    value={municipio}
                    onChange={(e) => setMunicipio(e.target.value)}
                    placeholder="Ex.: Talatona"
                    required
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <label htmlFor="pedido-bairro" className={ROTULO}>
                    Bairro <span className="text-[#FF2D75]">*</span>
                  </label>
                  <Input
                    id="pedido-bairro"
                    value={bairro}
                    onChange={(e) => setBairro(e.target.value)}
                    placeholder="Ex.: Alvalade"
                    required
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <label htmlFor="pedido-endereco" className={ROTULO}>
                    Endereço
                  </label>
                  <Input
                    id="pedido-endereco"
                    value={endereco}
                    onChange={(e) => setEndereco(e.target.value)}
                    placeholder="Rua e número"
                    className="mt-1.5"
                  />
                </div>
              </div>
            )}
          </div>
        </Passo>

        <Passo numero={3} icone={CalendarClock} titulo="Horário" nota="Duração, frequência e quando">
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span className={ROTULO}>Duração por aula</span>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {[60, 90, 120].map((duracao) => (
                    <Escolha
                      key={duracao}
                      activo={duracaoMinutos === duracao}
                      rotulo={formatarDuracaoHorasMinutos(duracao)}
                      aoClicar={() => setDuracaoMinutos(duracao)}
                    />
                  ))}
                </div>
              </div>

              <div>
                <span className={ROTULO}>Aulas por semana</span>
                <div className="mt-1.5 grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((frequencia) => (
                    <Escolha
                      key={frequencia}
                      activo={frequenciaSemanal === frequencia}
                      rotulo={String(frequencia)}
                      aoClicar={() => setFrequenciaSemanal(frequencia)}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div>
              <span className={ROTULO}>Dias de preferência</span>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {(
                  [
                    ["Segunda", "Seg", "Segunda-feira"],
                    ["Terca", "Ter", "Terça-feira"],
                    ["Quarta", "Qua", "Quarta-feira"],
                    ["Quinta", "Qui", "Quinta-feira"],
                    ["Sexta", "Sex", "Sexta-feira"],
                    ["Sabado", "Sáb", "Sábado"],
                  ] as const
                ).map(([valor, curto, completo]) => (
                  <Escolha
                    key={valor}
                    activo={diasSelecionados.includes(valor)}
                    rotulo={curto}
                    titulo={completo}
                    aoClicar={() => alternarDia(valor)}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span className={ROTULO}>Período</span>
                <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                  {PERIODOS_HORARIOS.map((periodo) => (
                    <Escolha
                      key={periodo.id}
                      activo={periodoHorario === periodo.id}
                      rotulo={periodo.rotulo}
                      aoClicar={() => aoSelecionarPeriodo(periodo.id)}
                    />
                  ))}
                </div>
              </div>

              <div>
                <span className={ROTULO}>Hora de início</span>
                <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                  {periodoSelecionado.horas.map((hora) => (
                    <Escolha
                      key={hora}
                      activo={horaInicio === hora}
                      rotulo={hora}
                      aoClicar={() => setHoraInicio(hora)}
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Cada sessão termina às {horaFim}.
                </p>
              </div>
            </div>
          </div>
        </Passo>

        <Passo numero={4} icone={Target} titulo="Objectivo e notas" nota="O que se pretende do acompanhamento">
          <div className="flex flex-col gap-4">
            <div>
              <span className={ROTULO}>
                Objectivo principal <span className="text-[#FF2D75]">*</span>
              </span>
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(
                  [
                    [ObjetivoPedagogico.AcompanhamentoContinuo, "Acompanhamento contínuo", "Apoio aos trabalhos de casa"],
                    [ObjetivoPedagogico.MelhoriaNotas, "Melhoria de notas", "Subir a média no período"],
                    [ObjetivoPedagogico.PreparacaoTestes, "Preparação para testes", "Testes e provas marcadas"],
                    [ObjetivoPedagogico.PreparacaoExames, "Preparação para exames", "Exames nacionais e admissão"],
                    [ObjetivoPedagogico.RecuperacaoMateria, "Recuperação de matéria", "Conteúdos em atraso"],
                    [ObjetivoPedagogico.Outro, "Outro objectivo", "Descreva nas observações"],
                  ] as const
                ).map(([valor, titulo, nota]) => (
                  <Opcao
                    key={valor}
                    activo={objetivo === valor}
                    titulo={titulo}
                    nota={nota}
                    aoClicar={() => setObjetivo(valor)}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="pedido-observacoes" className={ROTULO}>
                  Observações
                </label>
                <span className="text-[11px] tabular-nums text-slate-400">{observacoes.length}/500</span>
              </div>
              <textarea
                id="pedido-observacoes"
                rows={3}
                maxLength={500}
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Algo que o explicador deva saber antes da primeira aula."
                className={CAIXA_TEXTO}
              />
            </div>
          </div>
        </Passo>
      </div>

      {/* ---------- RESUMO FIXO ---------- */}
      <aside className="lg:col-span-4">
        <div className="overflow-hidden rounded-[5px] border border-slate-200 bg-white lg:sticky lg:top-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-[52px] shrink-0 items-center gap-3 border-b border-slate-100 px-5 dark:border-slate-800">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
            >
              <Wallet className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">Resumo do pedido</p>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                Preço fixado por ano de escolaridade
              </p>
            </div>
          </div>

          <dl className="px-5 py-1 text-xs">
            {(
              [
                ["Preço por aula", formatarKz(precoAulaUnitario)],
                ["Aulas por mês", `${totalAulasMes} (4 semanas)`],
                ["Duração", formatarDuracaoHorasMinutos(duracaoMinutos)],
                ["Modalidade", modalidade === ModalidadeAula.Domicilio ? "Ao domicílio" : "Online"],
                ["Horário", `${periodoSelecionado.rotulo} · ${horaInicio} – ${horaFim}`],
                ["Dias", diasSelecionados.length > 0 ? `${diasSelecionados.length} por semana` : "Nenhum"],
              ] as const
            ).map(([rotulo, valor]) => (
              <div key={rotulo} className="flex items-center justify-between gap-3 py-2">
                <dt className="shrink-0 text-slate-500 dark:text-slate-400">{rotulo}</dt>
                <dd className="min-w-0 truncate text-right font-medium tabular-nums text-slate-800 dark:text-slate-200">
                  {valor}
                </dd>
              </div>
            ))}
            <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-slate-200 pt-3 pb-2 dark:border-slate-700">
              <dt className="text-[13px] font-semibold text-slate-900 dark:text-white">Estimativa mensal</dt>
              <dd className="text-lg font-semibold tabular-nums text-[#FF2D75]">
                {formatarKz(estimativaMensalTotal)}
              </dd>
            </div>
          </dl>

          <div className="border-t border-slate-100 px-5 py-4 dark:border-slate-800">
            <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
              Disciplinas abrangidas ({disciplinasEfectivas.length})
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {disciplinasEfectivas.length === 0 ? (
                <span className="text-[11px] text-slate-400">Nenhuma escolhida</span>
              ) : (
                disciplinasEfectivas.map((item) => (
                  <span
                    key={item.id}
                    className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {item.nome}
                  </span>
                ))
              )}
              {ehIIciclo && disciplinasAdicionais && (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                  + {disciplinasAdicionais}
                </span>
              )}
            </div>
          </div>

          {avisos.length > 0 && (
            <div className="border-t border-slate-100 bg-amber-50/60 px-5 py-3 dark:border-slate-800 dark:bg-amber-950/20">
              <ul className="flex flex-col gap-1">
                {avisos.map((aviso) => (
                  <li
                    key={aviso}
                    className="flex items-start gap-2 text-[11px] leading-4 text-amber-800 dark:text-amber-300"
                  >
                    <span aria-hidden="true" className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    {aviso}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {erro && (
            <div className="border-t border-slate-100 bg-rose-50 px-5 py-3 text-[11px] font-medium text-rose-800 dark:border-slate-800 dark:bg-rose-950/30 dark:text-rose-300">
              {erro}
            </div>
          )}

          <div className="flex flex-col gap-2 border-t border-slate-100 p-5 dark:border-slate-800">
            <Botao
              type="submit"
              disabled={aSubmeter}
              className="h-10 w-full gap-2 rounded-[5px] bg-[#FF2D75] font-normal text-white hover:bg-[#E11D48]"
            >
              {aSubmeter ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  A enviar pedido...
                </>
              ) : (
                "Enviar pedido"
              )}
            </Botao>

            <Botao
              type="button"
              variante="contorno"
              onClick={() => setModalComprovativoAberto(true)}
              disabled={!alunoSelecionado || !anoSelecionado || disciplinasEfectivas.length === 0}
              className="h-9 w-full gap-2 rounded-[5px] font-normal"
            >
              <FileText className="h-3.5 w-3.5" />
              Gerar comprovativo PDF
            </Botao>

            <p className="flex items-start gap-1.5 text-[11px] leading-4 text-slate-500 dark:text-slate-400">
              <CheckCircle2 aria-hidden="true" className="mt-px h-3.5 w-3.5 shrink-0 text-emerald-600" />
              Submeter não obriga a pagamento. A procura de explicador começa sem custos.
            </p>
          </div>
        </div>
      </aside>

      {modalComprovativoAberto && (
        <ModalComprovativoPedidoPDF
          aberto={modalComprovativoAberto}
          aoFechar={() => setModalComprovativoAberto(false)}
          dados={{
            numeroPedido: `COT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
            dataEmissao: new Date(),
            nomeEncarregado: "Encarregado de Educação",
            emailEncarregado: undefined,
            municipio,
            bairro,
            endereco,
            nomeAluno: alunoSelecionado?.nomeCompleto || "Educando",
            anoEscolar: anoSelecionado?.anoNome || "Ano a definir",
            sistemaEnsino: alunoSelecionado?.sistemaEnsino || "Geral Angolano",
            disciplinas: [
              ...disciplinasEfectivas.map((d) => d.nome),
              ...(ehIIciclo && disciplinasAdicionais ? [disciplinasAdicionais] : []),
            ],
            modalidade,
            duracaoMinutos,
            frequenciaSemanal,
            diasSemana: diasSelecionados.join(", "),
            horarioPreferencial,
            objetivo,
            observacoes,
            precoUnitarioKz: precoAulaUnitario,
            estimativaMensalKz: estimativaMensalTotal,
          }}
        />
      )}
    </form>
  );
}
