"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { acaoCriarAluno, acaoAtualizarAluno } from "@/modulos/alunos/acoes";
import { Botao } from "@/componentes/ui/botao";
import { Input } from "@/componentes/ui/input";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  GraduationCap,
  Loader2,
  School,
  Target,
  User,
  type LucideIcon,
} from "lucide-react";

export interface PropriedadesFormularioAluno {
  alunoInicial?: {
    id: string;
    nomeCompleto: string;
    dataNascimento?: Date | null;
    sexo?: "Masculino" | "Feminino" | null;
    anoEscolar: string;
    sistemaEnsino: string;
    escola?: string | null;
    dificuldades?: string | null;
    objectivos?: string | null;
    observacoes?: string | null;
  };
}

/**
 * Anos escolares disponíveis.
 *
 * O valor guardado é sempre o nome canónico do catálogo de preços
 * (ex.: "7.º Ano"), para que o preço por aula e a estimativa mensal sejam
 * encontrados corretamente. O rótulo apresenta o ciclo como apoio à leitura.
 */
const OPCOES_ANOS = [
  { valor: "1.º Ano", rotulo: "1.º Ano (Primário)" },
  { valor: "2.º Ano", rotulo: "2.º Ano (Primário)" },
  { valor: "3.º Ano", rotulo: "3.º Ano (Primário)" },
  { valor: "4.º Ano", rotulo: "4.º Ano (Primário)" },
  { valor: "5.º Ano", rotulo: "5.º Ano (Primário)" },
  { valor: "6.º Ano", rotulo: "6.º Ano (Primário)" },
  { valor: "7.º Ano", rotulo: "7.º Ano (I Ciclo)" },
  { valor: "8.º Ano", rotulo: "8.º Ano (I Ciclo)" },
  { valor: "9.º Ano", rotulo: "9.º Ano (I Ciclo)" },
  { valor: "10.º Ano", rotulo: "10.º Ano (II Ciclo)" },
  { valor: "11.º Ano", rotulo: "11.º Ano (II Ciclo)" },
  { valor: "12.º Ano", rotulo: "12.º Ano (II Ciclo)" },
];

const OPCOES_SISTEMAS = [
  "Geral Angolano",
  "Currículo Português",
  "Cambridge International",
  "Internacional / Outro",
];

const LIMITE_TEXTO = 500;
const ROTULO = "block text-xs font-medium text-slate-700 dark:text-slate-300";
const CAIXA_TEXTO =
  "mt-1.5 w-full resize-none rounded-[5px] border border-slate-300 bg-white p-3 text-sm text-slate-900 outline-none focus:border-[#FF2D75] focus:ring-1 focus:ring-[#FF2D75]/30 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";

/** Secção numerada do formulário, com ícone, título e propósito. */
function Seccao({
  numero,
  icone: Icone,
  titulo,
  nota,
  children,
}: {
  numero: string;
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
        <span className="shrink-0 text-[11px] tabular-nums text-slate-400">{numero}</span>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function FormularioAluno({ alunoInicial }: PropriedadesFormularioAluno) {
  const router = useRouter();

  const [nomeCompleto, setNomeCompleto] = React.useState(
    alunoInicial?.nomeCompleto || ""
  );
  const [dataNascimento, setDataNascimento] = React.useState(
    alunoInicial?.dataNascimento
      ? new Date(alunoInicial.dataNascimento).toISOString().split("T")[0]
      : ""
  );
  const [sexo, setSexo] = React.useState<"Masculino" | "Feminino" | "">(
    alunoInicial?.sexo || ""
  );
  const [anoEscolar, setAnoEscolar] = React.useState(() => {
    // Normaliza anos legados (ex.: "7.º Ano (I Ciclo)") para o nome canónico
    // do catálogo de preços (ex.: "7.º Ano").
    const inicial = alunoInicial?.anoEscolar || "7.º Ano";
    const opcao = OPCOES_ANOS.find(
      (o) => o.valor === inicial || o.rotulo === inicial
    );
    return opcao?.valor ?? inicial;
  });
  const [sistemaEnsino, setSistemaEnsino] = React.useState(
    alunoInicial?.sistemaEnsino || "Geral Angolano"
  );
  const [escola, setEscola] = React.useState(alunoInicial?.escola || "");
  const [dificuldades, setDificuldades] = React.useState(
    alunoInicial?.dificuldades || ""
  );
  const [objectivos, setObjectivos] = React.useState(
    alunoInicial?.objectivos || ""
  );
  const [observacoes] = React.useState(alunoInicial?.observacoes || "");

  const [carregando, setCarregando] = React.useState(false);
  const [mensagemErro, setMensagemErro] = React.useState<string | null>(null);
  const [mensagemSucesso, setMensagemSucesso] = React.useState<string | null>(null);

  /** Campos que contam para o perfil completo, calculados do que está escrito. */
  const campos = React.useMemo(() => {
    const lista = [
      { nome: "o nome", preenchido: nomeCompleto.trim().length > 0 },
      { nome: "a data de nascimento", preenchido: dataNascimento.length > 0 },
      { nome: "o sexo", preenchido: sexo.length > 0 },
      { nome: "a escola", preenchido: escola.trim().length > 0 },
      { nome: "as dificuldades", preenchido: dificuldades.trim().length > 0 },
      { nome: "os objectivos", preenchido: objectivos.trim().length > 0 },
    ];
    const feitos = lista.filter((c) => c.preenchido).length;
    return {
      emFalta: lista.filter((c) => !c.preenchido),
      feitos,
      total: lista.length,
      percentagem: Math.round((feitos / lista.length) * 100),
    };
  }, [nomeCompleto, dataNascimento, sexo, escola, dificuldades, objectivos]);

  async function submeter(e: React.FormEvent) {
    e.preventDefault();
    setMensagemErro(null);
    setMensagemSucesso(null);
    setCarregando(true);

    try {
      const dados = {
        nomeCompleto,
        dataNascimento: dataNascimento || undefined,
        sexo: (sexo as "Masculino" | "Feminino") || undefined,
        anoEscolar,
        sistemaEnsino,
        escola: escola || undefined,
        dificuldades: dificuldades || undefined,
        objectivos: objectivos || undefined,
        observacoes: observacoes || undefined,
      };

      const res = alunoInicial
        ? await acaoAtualizarAluno(alunoInicial.id, dados)
        : await acaoCriarAluno(dados);

      if (!res.sucesso) {
        setMensagemErro(res.mensagem);
        setCarregando(false);
        return;
      }

      setMensagemSucesso(res.mensagem);
      router.push("/portal-encarregado/alunos");
      router.refresh();
    } catch {
      setMensagemErro("Ocorreu um erro ao processar os dados do aluno.");
      setCarregando(false);
    }
  }

  return (
    <form onSubmit={submeter} className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* COLUNA DO FORMULÁRIO */}
      <div className="flex flex-col gap-5 lg:col-span-8">
        {mensagemErro && (
          <div className="flex items-center gap-3 rounded-[5px] border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
            <p>{mensagemErro}</p>
          </div>
        )}

        {mensagemSucesso && (
          <div className="flex items-center gap-3 rounded-[5px] border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <p>{mensagemSucesso}</p>
          </div>
        )}

        <Seccao numero="1 de 3" icone={User} titulo="Identificação" nota="Quem é o aluno">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="aluno-nome" className={ROTULO}>
                Nome completo <span className="text-[#FF2D75]">*</span>
              </label>
              <Input
                id="aluno-nome"
                value={nomeCompleto}
                onChange={(e) => setNomeCompleto(e.target.value)}
                placeholder="Ex.: Teresa Maria dos Santos"
                required
                disabled={carregando}
                className="mt-1.5"
              />
            </div>

            <div>
              <label htmlFor="aluno-nascimento" className={ROTULO}>
                Data de nascimento
              </label>
              <Input
                id="aluno-nascimento"
                type="date"
                value={dataNascimento}
                onChange={(e) => setDataNascimento(e.target.value)}
                disabled={carregando}
                className="mt-1.5"
              />
            </div>

            <div>
              <span className={ROTULO}>Sexo</span>
              <div className="mt-1.5 flex gap-1 rounded-[5px] bg-slate-100 p-1 dark:bg-slate-800">
                {(["Masculino", "Feminino"] as const).map((opcao) => (
                  <button
                    key={opcao}
                    type="button"
                    onClick={() => setSexo(sexo === opcao ? "" : opcao)}
                    aria-pressed={sexo === opcao}
                    disabled={carregando}
                    className={`h-8 flex-1 rounded-[4px] text-[13px] transition-colors ${
                      sexo === opcao
                        ? "bg-white font-medium text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
                        : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {opcao}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Seccao>

        <Seccao numero="2 de 3" icone={School} titulo="Percurso escolar" nota="Onde estuda e que programa segue">
          <div className="flex flex-col gap-4">
            <div>
              <span className={ROTULO}>
                Ano escolar <span className="text-[#FF2D75]">*</span>
              </span>
              <div className="mt-1.5 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                {OPCOES_ANOS.map((ano) => (
                  <button
                    key={ano.valor}
                    type="button"
                    onClick={() => setAnoEscolar(ano.valor)}
                    aria-pressed={anoEscolar === ano.valor}
                    title={ano.rotulo}
                    disabled={carregando}
                    className={`h-9 rounded-[5px] border text-xs tabular-nums transition-colors ${
                      anoEscolar === ano.valor
                        ? "border-[#FF2D75] bg-[#FF2D75]/10 font-medium text-[#FF2D75]"
                        : "border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {ano.valor}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">
                {OPCOES_ANOS.find((a) => a.valor === anoEscolar)?.rotulo}
              </p>
            </div>

            <div>
              <span className={ROTULO}>
                Sistema de ensino <span className="text-[#FF2D75]">*</span>
              </span>
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {OPCOES_SISTEMAS.map((sistema) => (
                  <button
                    key={sistema}
                    type="button"
                    onClick={() => setSistemaEnsino(sistema)}
                    aria-pressed={sistemaEnsino === sistema}
                    disabled={carregando}
                    className={`flex items-center gap-2.5 rounded-[5px] border px-3 py-2.5 text-left text-[13px] transition-colors ${
                      sistemaEnsino === sistema
                        ? "border-[#FF2D75] bg-[#FF2D75]/5"
                        : "border-slate-200 hover:border-slate-300 dark:border-slate-700"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        sistemaEnsino === sistema
                          ? "border-[#FF2D75] bg-[#FF2D75] text-white"
                          : "border-slate-300 dark:border-slate-600"
                      }`}
                    >
                      {sistemaEnsino === sistema && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                    </span>
                    <span className="truncate text-slate-800 dark:text-slate-200">{sistema}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="aluno-escola" className={ROTULO}>
                Escola ou colégio
              </label>
              <Input
                id="aluno-escola"
                value={escola}
                onChange={(e) => setEscola(e.target.value)}
                placeholder="Ex.: Colégio São Francisco de Assis, Luanda"
                disabled={carregando}
                className="mt-1.5"
              />
            </div>
          </div>
        </Seccao>

        <Seccao numero="3 de 3" icone={Target} titulo="Apoio pedagógico" nota="O que o explicador precisa de saber">
          <div className="flex flex-col gap-4">
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="aluno-dificuldades" className={ROTULO}>
                  Dificuldades identificadas
                </label>
                <span className="text-[11px] tabular-nums text-slate-400">
                  {dificuldades.length}/{LIMITE_TEXTO}
                </span>
              </div>
              <textarea
                id="aluno-dificuldades"
                value={dificuldades}
                onChange={(e) => setDificuldades(e.target.value)}
                placeholder="Ex.: dificuldade na resolução de equações do 2.º grau e na interpretação de problemas de Física."
                rows={3}
                maxLength={LIMITE_TEXTO}
                disabled={carregando}
                className={CAIXA_TEXTO}
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="aluno-objectivos" className={ROTULO}>
                  Objectivos do acompanhamento
                </label>
                <span className="text-[11px] tabular-nums text-slate-400">
                  {objectivos.length}/{LIMITE_TEXTO}
                </span>
              </div>
              <textarea
                id="aluno-objectivos"
                value={objectivos}
                onChange={(e) => setObjectivos(e.target.value)}
                placeholder="Ex.: subir a média para 15 valores e preparar os exames finais."
                rows={2}
                maxLength={LIMITE_TEXTO}
                disabled={carregando}
                className={CAIXA_TEXTO}
              />
            </div>
          </div>
        </Seccao>
      </div>

      {/* COLUNA LATERAL — UM ÚNICO CARTÃO: PRÉ-VISUALIZAÇÃO, PROGRESSO E ACÇÕES */}
      <aside className="lg:col-span-4">
        <div className="overflow-hidden rounded-[5px] border border-slate-200 bg-white lg:sticky lg:top-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-[52px] shrink-0 items-center gap-3 border-b border-slate-100 px-5 dark:border-slate-800">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
            >
              <Eye className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">Resumo</p>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">Como vai aparecer no portal</p>
            </div>
          </div>

          {/* Pré-visualização */}
          <div className="border-b border-slate-100 p-5 dark:border-slate-800">
            <div className="rounded-[5px] border border-slate-200 dark:border-slate-800">
              <div className="flex items-start gap-3 p-4">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF2D75]/10 text-[#FF2D75]"
                >
                  <GraduationCap className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {nomeCompleto || "Nome do aluno"}
                  </p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {escola || "Escola não especificada"}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-medium text-sky-700 dark:bg-sky-950/40 dark:text-sky-300">
                  {anoEscolar}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-4 py-2 text-[11px] dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">Sistema</span>
                <span className="min-w-0 truncate font-medium text-slate-800 dark:text-slate-200">{sistemaEnsino}</span>
              </div>

              {dificuldades.trim().length > 0 && (
                <div className="border-t border-slate-100 px-4 py-2 dark:border-slate-800">
                  <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    Dificuldades
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-slate-700 dark:text-slate-300">
                    {dificuldades}
                  </p>
                </div>
              )}

              {objectivos.trim().length > 0 && (
                <div className="border-t border-slate-100 px-4 py-2 dark:border-slate-800">
                  <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                    Objectivos
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-slate-700 dark:text-slate-300">
                    {objectivos}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Perfil completo */}
          <div className="border-b border-slate-100 p-5 dark:border-slate-800">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Perfil completo</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {campos.feitos} de {campos.total} campos
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-[#FF2D75] transition-all"
                  style={{ width: `${campos.percentagem}%` }}
                />
              </div>
              <span className="w-10 shrink-0 text-right text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                {campos.percentagem}%
              </span>
            </div>

            {campos.emFalta.length > 0 ? (
              <ul className="mt-3 flex flex-col gap-1">
                {campos.emFalta.map((campo) => (
                  <li
                    key={campo.nome}
                    className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400"
                  >
                    <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-300" />
                    Falta {campo.nome}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-400">
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
                Está tudo preenchido.
              </p>
            )}
          </div>

          {/* Acções */}
          <div className="flex flex-col gap-2 p-5">
            <Botao
              type="submit"
              disabled={carregando}
              className="h-10 w-full rounded-[5px] bg-[#FF2D75] font-normal text-white hover:bg-[#E11D48]"
            >
              {carregando ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  A guardar...
                </>
              ) : alunoInicial ? (
                "Guardar alterações"
              ) : (
                "Registar aluno"
              )}
            </Botao>
            <Botao
              type="button"
              variante="fantasma"
              onClick={() => router.back()}
              disabled={carregando}
              className="h-9 w-full rounded-[5px] font-normal"
            >
              Cancelar
            </Botao>
          </div>
        </div>
      </aside>

    </form>
  );
}
