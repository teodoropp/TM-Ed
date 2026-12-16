/** @format */

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  acaoCriarTurmaEscolar,
  acaoMatricularAlunoEscola,
  acaoVincularProfessorEscola,
  acaoRegistarPresencaEscolar,
  acaoLancarNotaEscolar,
  acaoPublicarComunicadoEscolar,
  acaoEnviarMensagemEscolar,
  acaoEmitirPropinaEscolar,
  acaoMarcarPropinaPaga,
} from "@/modulos/escolas/acoes";
import { formatarKz } from "@/regras/calculo-preco";
import {
  Users,
  Plus,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  CheckSquare,
  Award,
  Megaphone,
  MessageSquare,
  CreditCard,
  Send,
  Loader2,
} from "lucide-react";

const CLASSE_CARD =
  "rounded-[10px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#07182E]";
const CLASSE_INPUT =
  "w-full rounded-[6px] border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-black focus:border-[#FF2D75] focus:outline-none dark:border-slate-700 dark:bg-[#0A192F] dark:text-white";

function AvisoFeedback({
  feedback,
}: {
  feedback: { tipo: "sucesso" | "erro"; texto: string } | null;
}) {
  if (!feedback) return null;
  return (
    <div
      className={`flex items-center gap-2 rounded-[8px] border px-4 py-3 text-xs font-medium ${
        feedback.tipo === "sucesso"
          ? "border-[#0A192F] bg-white text-black dark:border-slate-700 dark:bg-[#0A192F] dark:text-white"
          : "border-[#FF2D75] bg-[#FF2D75]/[0.06] text-[#FF2D75]"
      }`}
    >
      {feedback.tipo === "sucesso" ? (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF2D75]" />
      ) : (
        <AlertCircle className="h-4 w-4 shrink-0 text-[#FF2D75]" />
      )}
      <span>{feedback.texto}</span>
    </div>
  );
}

/* ===================================================== 1. TURMAS & MATRÍCULAS */

export function GestaoTurmasEscola({
  turmas,
  matriculas,
  professores,
}: {
  turmas: Array<{
    id: string;
    nome: string;
    anoEscolar: string;
    turno: string;
    sala: string | null;
    capacidade: number;
    _count: { matriculas: number };
  }>;
  matriculas: Array<{
    id: string;
    numeroEstudante: string;
    propinaMensalKz: number;
    turma: { nome: string };
    aluno: {
      nomeCompleto: string;
      encarregado: { utilizador: { nomeCompleto: string; email: string } };
    };
  }>;
  professores: Array<{
    id: string;
    disciplinasTexto: string | null;
    professor: { utilizador: { nomeCompleto: string; email: string } };
  }>;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = React.useState<{
    tipo: "sucesso" | "erro";
    texto: string;
  } | null>(null);
  const [pendente, setPendente] = React.useState(false);

  const [nomeTurma, setNomeTurma] = React.useState("");
  const [anoEscolar, setAnoEscolar] = React.useState("7.º Ano");
  const [turno, setTurno] = React.useState("Manhã");
  const [sala, setSala] = React.useState("");

  const [turmaIdMat, setTurmaIdMat] = React.useState(turmas[0]?.id ?? "");
  const [nomeAluno, setNomeAluno] = React.useState("");
  const [emailPai, setEmailPai] = React.useState("");
  const [propinaKz, setPropinaKz] = React.useState("35000");

  const [emailProf, setEmailProf] = React.useState("");
  const [disciplinasProf, setDisciplinasProf] = React.useState("");

  async function criarTurma(e: React.FormEvent) {
    e.preventDefault();
    setPendente(true);
    setFeedback(null);
    const res = await acaoCriarTurmaEscolar({
      nome: nomeTurma,
      anoEscolar,
      turno,
      sala,
    });
    setFeedback({ tipo: res.sucesso ? "sucesso" : "erro", texto: res.mensagem });
    if (res.sucesso) {
      setNomeTurma("");
      setSala("");
      router.refresh();
    }
    setPendente(false);
  }

  async function matricular(e: React.FormEvent) {
    e.preventDefault();
    setPendente(true);
    setFeedback(null);
    const res = await acaoMatricularAlunoEscola({
      turmaId: turmaIdMat,
      emailEncarregado: emailPai,
      nomeAluno,
      propinaMensalKz: Number(propinaKz) || 0,
    });
    setFeedback({ tipo: res.sucesso ? "sucesso" : "erro", texto: res.mensagem });
    if (res.sucesso) {
      setNomeAluno("");
      setEmailPai("");
      router.refresh();
    }
    setPendente(false);
  }

  async function vincularProf(e: React.FormEvent) {
    e.preventDefault();
    setPendente(true);
    setFeedback(null);
    const res = await acaoVincularProfessorEscola({
      emailProfessor: emailProf,
      disciplinasTexto: disciplinasProf,
    });
    setFeedback({ tipo: res.sucesso ? "sucesso" : "erro", texto: res.mensagem });
    if (res.sucesso) {
      setEmailProf("");
      setDisciplinasProf("");
      router.refresh();
    }
    setPendente(false);
  }

  return (
    <div className="space-y-5">
      <AvisoFeedback feedback={feedback} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Criar Turma */}
        <form onSubmit={criarTurma} className={`${CLASSE_CARD} space-y-3`}>
          <h2 className="flex items-center gap-2 text-sm font-bold text-black dark:text-white">
            <Plus className="h-4 w-4 text-[#FF2D75]" />
            Nova Turma
          </h2>
          <input
            required
            placeholder="Nome da turma (ex: 7.ª A)"
            value={nomeTurma}
            onChange={(e) => setNomeTurma(e.target.value)}
            className={CLASSE_INPUT}
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              placeholder="Ano (ex: 7.º Ano)"
              value={anoEscolar}
              onChange={(e) => setAnoEscolar(e.target.value)}
              className={CLASSE_INPUT}
            />
            <select
              value={turno}
              onChange={(e) => setTurno(e.target.value)}
              className={CLASSE_INPUT}
            >
              <option value="Manhã">Manhã</option>
              <option value="Tarde">Tarde</option>
              <option value="Noite">Noite</option>
            </select>
          </div>
          <input
            placeholder="Sala (opcional, ex: Sala 12)"
            value={sala}
            onChange={(e) => setSala(e.target.value)}
            className={CLASSE_INPUT}
          />
          <button
            type="submit"
            disabled={pendente}
            className="tm-btn-fluido w-full rounded-[6px] bg-[#FF2D75] py-2 text-xs font-semibold text-white hover:bg-[#e11d62] disabled:opacity-60"
          >
            Criar Turma
          </button>
        </form>

        {/* Matricular Aluno */}
        <form onSubmit={matricular} className={`${CLASSE_CARD} space-y-3`}>
          <h2 className="flex items-center gap-2 text-sm font-bold text-black dark:text-white">
            <UserPlus className="h-4 w-4 text-[#FF2D75]" />
            Matricular Aluno
          </h2>
          <select
            required
            value={turmaIdMat}
            onChange={(e) => setTurmaIdMat(e.target.value)}
            className={CLASSE_INPUT}
          >
            <option value="">Selecione a turma...</option>
            {turmas.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nome} · {t.anoEscolar} ({t.turno})
              </option>
            ))}
          </select>
          <input
            required
            placeholder="Nome completo do aluno"
            value={nomeAluno}
            onChange={(e) => setNomeAluno(e.target.value)}
            className={CLASSE_INPUT}
          />
          <input
            required
            type="email"
            placeholder="E-mail do encarregado na TM-Educa"
            value={emailPai}
            onChange={(e) => setEmailPai(e.target.value)}
            className={CLASSE_INPUT}
          />
          <input
            type="number"
            min={0}
            placeholder="Propina mensal (Kz)"
            value={propinaKz}
            onChange={(e) => setPropinaKz(e.target.value)}
            className={CLASSE_INPUT}
          />
          <button
            type="submit"
            disabled={pendente || turmas.length === 0}
            className="tm-btn-fluido w-full rounded-[6px] bg-[#0A192F] py-2 text-xs font-semibold text-white hover:bg-[#102A45] disabled:opacity-50"
          >
            Matricular e Notificar Pai
          </button>
        </form>

        {/* Vincular Professor */}
        <form onSubmit={vincularProf} className={`${CLASSE_CARD} space-y-3`}>
          <h2 className="flex items-center gap-2 text-sm font-bold text-black dark:text-white">
            <Users className="h-4 w-4 text-[#FF2D75]" />
            Vincular Professor
          </h2>
          <input
            required
            type="email"
            placeholder="E-mail do professor registado"
            value={emailProf}
            onChange={(e) => setEmailProf(e.target.value)}
            className={CLASSE_INPUT}
          />
          <input
            placeholder="Disciplinas (ex: Matemática, Física)"
            value={disciplinasProf}
            onChange={(e) => setDisciplinasProf(e.target.value)}
            className={CLASSE_INPUT}
          />
          <button
            type="submit"
            disabled={pendente}
            className="tm-btn-fluido w-full rounded-[6px] bg-[#0A192F] py-2 text-xs font-semibold text-white hover:bg-[#102A45] disabled:opacity-50"
          >
            Vincular à Escola
          </button>
        </form>
      </div>

      {/* Listas */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className={CLASSE_CARD}>
          <h3 className="mb-3 text-sm font-bold text-black dark:text-white">
            Turmas Activas ({turmas.length})
          </h3>
          {turmas.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhuma turma criada ainda.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {turmas.map((t) => (
                <div key={t.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <p className="font-semibold text-black dark:text-white">
                      {t.nome} · {t.anoEscolar}
                    </p>
                    <p className="text-slate-500">
                      Turno {t.turno}
                      {t.sala ? ` · ${t.sala}` : ""}
                    </p>
                  </div>
                  <span className="rounded-[5px] border border-[#FF2D75]/30 bg-[#FF2D75]/[0.07] px-2 py-0.5 font-semibold text-[#FF2D75]">
                    {t._count.matriculas}/{t.capacidade} alunos
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={CLASSE_CARD}>
          <h3 className="mb-3 text-sm font-bold text-black dark:text-white">
            Corpo Docente ({professores.length})
          </h3>
          {professores.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhum professor vinculado ainda.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {professores.map((p) => (
                <div key={p.id} className="py-2.5 text-xs">
                  <p className="font-semibold text-black dark:text-white">
                    {p.professor.utilizador.nomeCompleto}
                  </p>
                  <p className="text-slate-500">
                    {p.professor.utilizador.email}
                    {p.disciplinasTexto ? ` · ${p.disciplinasTexto}` : ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Matrículas */}
      <div className={CLASSE_CARD}>
        <h3 className="mb-3 text-sm font-bold text-black dark:text-white">
          Alunos Matriculados ({matriculas.length})
        </h3>
        {matriculas.length === 0 ? (
          <p className="text-xs text-slate-500">Nenhum aluno matriculado.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {matriculas.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-black dark:text-white">
                    {m.aluno.nomeCompleto}{" "}
                    <span className="font-mono text-[11px] text-slate-500">
                      ({m.numeroEstudante})
                    </span>
                  </p>
                  <p className="text-slate-500">
                    Encarregado: {m.aluno.encarregado.utilizador.nomeCompleto} (
                    {m.aluno.encarregado.utilizador.email})
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-[5px] border border-slate-200 px-2 py-0.5 font-semibold text-black dark:border-slate-700 dark:text-white">
                    {m.turma.nome}
                  </span>
                  {m.propinaMensalKz > 0 && (
                    <span className="font-semibold tabular-nums text-[#FF2D75]">
                      {formatarKz(m.propinaMensalKz)}/mês
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ===================================================== 2. ASSIDUIDADE / CHAMADA */

export function GestaoAssiduidadeEscola({
  escolaId,
  matriculas,
  presencas,
}: {
  escolaId?: string;
  matriculas: Array<{
    id: string;
    turmaId: string;
    alunoId: string;
    turma: { nome: string };
    aluno: { nomeCompleto: string };
  }>;
  presencas: Array<{
    id: string;
    data: string | Date;
    estado: string;
    aluno: { nomeCompleto: string };
    turma: { nome: string };
  }>;
}) {
  const router = useRouter();
  const [aRegistar, setARegistar] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{
    tipo: "sucesso" | "erro";
    texto: string;
  } | null>(null);

  async function marcar(
    turmaId: string,
    alunoId: string,
    estado: "Presente" | "Falta" | "Atraso",
  ) {
    setARegistar(`${alunoId}-${estado}`);
    setFeedback(null);
    const res = await acaoRegistarPresencaEscolar({
      escolaId,
      turmaId,
      alunoId,
      estado,
    });
    setFeedback({ tipo: res.sucesso ? "sucesso" : "erro", texto: res.mensagem });
    if (res.sucesso) router.refresh();
    setARegistar(null);
  }

  return (
    <div className="space-y-5">
      <AvisoFeedback feedback={feedback} />

      <div className={CLASSE_CARD}>
        <h2 className="mb-1 flex items-center gap-2 text-sm font-bold text-black dark:text-white">
          <CheckSquare className="h-4 w-4 text-[#FF2D75]" />
          Chamada Diária (Falta e Atraso enviam Push ao telemóvel do pai)
        </h2>
        <p className="mb-4 text-xs text-slate-500">
          Marque rapidamente a presença de cada aluno hoje.
        </p>

        {matriculas.length === 0 ? (
          <p className="text-xs text-slate-500">
            Matricule alunos nas turmas para fazer a chamada.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {matriculas.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-black dark:text-white">
                    {m.aluno.nomeCompleto}
                  </p>
                  <p className="text-xs text-slate-500">{m.turma.nome}</p>
                </div>
                <div className="flex items-center gap-2">
                  {(["Presente", "Atraso", "Falta"] as const).map((est) => (
                    <button
                      key={est}
                      type="button"
                      disabled={aRegistar !== null}
                      onClick={() => marcar(m.turmaId, m.alunoId, est)}
                      className={`tm-btn-fluido rounded-[6px] border px-3 py-1.5 text-xs font-semibold disabled:opacity-50 ${
                        est === "Falta"
                          ? "border-[#FF2D75] bg-[#FF2D75] text-white"
                          : est === "Atraso"
                            ? "border-[#0A192F] bg-[#0A192F] text-white"
                            : "border-slate-300 bg-white text-black hover:border-[#0A192F] dark:border-slate-700 dark:bg-[#0A192F]/50 dark:text-white"
                      }`}
                    >
                      {aRegistar === `${m.alunoId}-${est}` ? "..." : est}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={CLASSE_CARD}>
        <h3 className="mb-3 text-sm font-bold text-black dark:text-white">
          Registos Recentes ({presencas.length})
        </h3>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {presencas.slice(0, 15).map((p) => (
            <div key={p.id} className="flex items-center justify-between py-2.5 text-xs">
              <div>
                <p className="font-semibold text-black dark:text-white">
                  {p.aluno.nomeCompleto} · {p.turma.nome}
                </p>
                <p className="text-slate-500">
                  {new Intl.DateTimeFormat("pt-PT", {
                    dateStyle: "short",
                    timeStyle: "short",
                  }).format(new Date(p.data))}
                </p>
              </div>
              <span
                className={`rounded-[5px] px-2 py-0.5 font-semibold ${
                  p.estado === "Falta"
                    ? "bg-[#FF2D75] text-white"
                    : "border border-slate-200 text-black dark:border-slate-700 dark:text-white"
                }`}
              >
                {p.estado}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ===================================================== 3. NOTAS & PAUTAS */

export function GestaoNotasEscola({
  escolaId,
  matriculas,
  notas,
}: {
  escolaId?: string;
  matriculas: Array<{
    id: string;
    turmaId: string;
    alunoId: string;
    turma: { nome: string };
    aluno: { nomeCompleto: string };
  }>;
  notas: Array<{
    id: string;
    disciplina: string;
    trimestre: string;
    nota: number;
    observacao: string | null;
    aluno: { nomeCompleto: string };
    turma: { nome: string };
  }>;
}) {
  const router = useRouter();
  const [matriculaId, setMatriculaId] = React.useState(matriculas[0]?.id ?? "");
  const [disciplina, setDisciplina] = React.useState("");
  const [trimestre, setTrimestre] = React.useState("1.º Trimestre");
  const [nota, setNota] = React.useState("");
  const [observacao, setObservacao] = React.useState("");
  const [pendente, setPendente] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    tipo: "sucesso" | "erro";
    texto: string;
  } | null>(null);

  async function lancar(e: React.FormEvent) {
    e.preventDefault();
    const mat = matriculas.find((m) => m.id === matriculaId);
    if (!mat) return;

    setPendente(true);
    setFeedback(null);
    const res = await acaoLancarNotaEscolar({
      escolaId,
      turmaId: mat.turmaId,
      alunoId: mat.alunoId,
      disciplina,
      trimestre,
      nota: Number(nota),
      observacao,
    });
    setFeedback({ tipo: res.sucesso ? "sucesso" : "erro", texto: res.mensagem });
    if (res.sucesso) {
      setDisciplina("");
      setNota("");
      setObservacao("");
      router.refresh();
    }
    setPendente(false);
  }

  return (
    <div className="space-y-5">
      <AvisoFeedback feedback={feedback} />

      <form onSubmit={lancar} className={`${CLASSE_CARD} space-y-3`}>
        <h2 className="flex items-center gap-2 text-sm font-bold text-black dark:text-white">
          <Award className="h-4 w-4 text-[#FF2D75]" />
          Lançar Classificação (0 a 20 valores · Push imediato ao pai)
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            required
            value={matriculaId}
            onChange={(e) => setMatriculaId(e.target.value)}
            className={CLASSE_INPUT}
          >
            <option value="">Selecione o aluno...</option>
            {matriculas.map((m) => (
              <option key={m.id} value={m.id}>
                {m.aluno.nomeCompleto} ({m.turma.nome})
              </option>
            ))}
          </select>
          <input
            required
            placeholder="Disciplina (ex: Matemática)"
            value={disciplina}
            onChange={(e) => setDisciplina(e.target.value)}
            className={CLASSE_INPUT}
          />
          <select
            value={trimestre}
            onChange={(e) => setTrimestre(e.target.value)}
            className={CLASSE_INPUT}
          >
            <option value="1.º Trimestre">1.º Trimestre</option>
            <option value="2.º Trimestre">2.º Trimestre</option>
            <option value="3.º Trimestre">3.º Trimestre</option>
          </select>
          <input
            required
            type="number"
            step="0.1"
            min={0}
            max={20}
            placeholder="Nota (0 a 20)"
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            className={CLASSE_INPUT}
          />
          <button
            type="submit"
            disabled={pendente || matriculas.length === 0}
            className="tm-btn-fluido rounded-[6px] bg-[#FF2D75] px-4 py-2 text-xs font-semibold text-white hover:bg-[#e11d62] disabled:opacity-50"
          >
            {pendente ? "A lançar..." : "Lançar Nota"}
          </button>
        </div>
        <input
          placeholder="Observação pedagógica (opcional)"
          value={observacao}
          onChange={(e) => setObservacao(e.target.value)}
          className={CLASSE_INPUT}
        />
      </form>

      <div className={CLASSE_CARD}>
        <h3 className="mb-3 text-sm font-bold text-black dark:text-white">
          Pauta Recente ({notas.length})
        </h3>
        {notas.length === 0 ? (
          <p className="text-xs text-slate-500">Nenhuma nota lançada ainda.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {notas.map((n) => (
              <div key={n.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <p className="font-semibold text-black dark:text-white">
                    {n.aluno.nomeCompleto} · {n.disciplina}
                  </p>
                  <p className="text-slate-500">
                    {n.turma.nome} · {n.trimestre}
                    {n.observacao ? ` · ${n.observacao}` : ""}
                  </p>
                </div>
                <span
                  className={`rounded-[6px] px-2.5 py-1 text-sm font-bold tabular-nums ${
                    n.nota < 10
                      ? "bg-[#FF2D75] text-white"
                      : "bg-[#0A192F] text-white"
                  }`}
                >
                  {n.nota.toFixed(1)} val
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ===================================================== 4. COMUNICAÇÃO & PUSH */

export function GestaoComunicacaoEscola({
  escolaId,
  turmas,
  matriculas,
  comunicados,
  mensagens,
}: {
  escolaId: string;
  turmas: Array<{ id: string; nome: string }>;
  matriculas: Array<{
    id: string;
    alunoId: string;
    aluno: {
      nomeCompleto: string;
      encarregado: { utilizador: { id: string; nomeCompleto: string } };
    };
  }>;
  comunicados: Array<{
    id: string;
    titulo: string;
    mensagem: string;
    tipo: string;
    criadoEm: string | Date;
    turma: { nome: string } | null;
  }>;
  mensagens: Array<{
    id: string;
    conteudo: string;
    criadoEm: string | Date;
    aluno: { nomeCompleto: string };
    remetente: { nomeCompleto: string; funcao: string };
    destinatario: { nomeCompleto: string };
  }>;
}) {
  const router = useRouter();
  const [titulo, setTitulo] = React.useState("");
  const [mensagem, setMensagem] = React.useState("");
  const [turmaId, setTurmaId] = React.useState("");
  const [tipo, setTipo] = React.useState("Aviso");

  const [matriculaMsgId, setMatriculaMsgId] = React.useState(matriculas[0]?.id ?? "");
  const [conteudoMsg, setConteudoMsg] = React.useState("");

  const [pendente, setPendente] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    tipo: "sucesso" | "erro";
    texto: string;
  } | null>(null);

  async function publicarComunicado(e: React.FormEvent) {
    e.preventDefault();
    setPendente(true);
    setFeedback(null);
    const res = await acaoPublicarComunicadoEscolar({
      turmaId: turmaId || undefined,
      titulo,
      mensagem,
      tipo,
    });
    setFeedback({ tipo: res.sucesso ? "sucesso" : "erro", texto: res.mensagem });
    if (res.sucesso) {
      setTitulo("");
      setMensagem("");
      router.refresh();
    }
    setPendente(false);
  }

  async function enviarMensagem(e: React.FormEvent) {
    e.preventDefault();
    const mat = matriculas.find((m) => m.id === matriculaMsgId);
    if (!mat) return;
    setPendente(true);
    setFeedback(null);
    const res = await acaoEnviarMensagemEscolar({
      escolaId,
      alunoId: mat.alunoId,
      destinatarioId: mat.aluno.encarregado.utilizador.id,
      conteudo: conteudoMsg,
    });
    setFeedback({ tipo: res.sucesso ? "sucesso" : "erro", texto: res.mensagem });
    if (res.sucesso) {
      setConteudoMsg("");
      router.refresh();
    }
    setPendente(false);
  }

  return (
    <div className="space-y-5">
      <AvisoFeedback feedback={feedback} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Comunicado em massa */}
        <form onSubmit={publicarComunicado} className={`${CLASSE_CARD} space-y-3`}>
          <h2 className="flex items-center gap-2 text-sm font-bold text-black dark:text-white">
            <Megaphone className="h-4 w-4 text-[#FF2D75]" />
            Novo Comunicado Oficial (Push para os pais)
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={turmaId}
              onChange={(e) => setTurmaId(e.target.value)}
              className={CLASSE_INPUT}
            >
              <option value="">Toda a escola</option>
              {turmas.map((t) => (
                <option key={t.id} value={t.id}>
                  Turma {t.nome}
                </option>
              ))}
            </select>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              className={CLASSE_INPUT}
            >
              <option value="Aviso">Aviso</option>
              <option value="Reuniao">Reunião</option>
              <option value="Pedagogico">Pedagógico</option>
              <option value="Urgente">Urgente</option>
            </select>
          </div>
          <input
            required
            placeholder="Título do comunicado"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            className={CLASSE_INPUT}
          />
          <textarea
            required
            rows={3}
            placeholder="Escreva o aviso para os encarregados..."
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            className={CLASSE_INPUT}
          />
          <button
            type="submit"
            disabled={pendente}
            className="tm-btn-fluido inline-flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#FF2D75] py-2 text-xs font-semibold text-white hover:bg-[#e11d62] disabled:opacity-50"
          >
            {pendente ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Publicar e Notificar Pais
          </button>
        </form>

        {/* Mensagem direta para 1 pai */}
        <form onSubmit={enviarMensagem} className={`${CLASSE_CARD} space-y-3`}>
          <h2 className="flex items-center gap-2 text-sm font-bold text-black dark:text-white">
            <MessageSquare className="h-4 w-4 text-[#FF2D75]" />
            Mensagem Direta ao Encarregado
          </h2>
          <select
            required
            value={matriculaMsgId}
            onChange={(e) => setMatriculaMsgId(e.target.value)}
            className={CLASSE_INPUT}
          >
            <option value="">Selecione o aluno / encarregado...</option>
            {matriculas.map((m) => (
              <option key={m.id} value={m.id}>
                {m.aluno.nomeCompleto} — Pai: {m.aluno.encarregado.utilizador.nomeCompleto}
              </option>
            ))}
          </select>
          <textarea
            required
            rows={4}
            placeholder="Escreva uma mensagem direta sobre o aluno..."
            value={conteudoMsg}
            onChange={(e) => setConteudoMsg(e.target.value)}
            className={CLASSE_INPUT}
          />
          <button
            type="submit"
            disabled={pendente || matriculas.length === 0}
            className="tm-btn-fluido inline-flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#0A192F] py-2 text-xs font-semibold text-white hover:bg-[#102A45] disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            Enviar Mensagem
          </button>
        </form>
      </div>

      {/* Histórico */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className={CLASSE_CARD}>
          <h3 className="mb-3 text-sm font-bold text-black dark:text-white">
            Comunicados Publicados ({comunicados.length})
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {comunicados.map((c) => (
              <div key={c.id} className="py-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-black dark:text-white">{c.titulo}</p>
                  <span className="text-[10.5px] font-semibold text-[#FF2D75]">
                    {c.turma ? c.turma.nome : "Escola"} · {c.tipo}
                  </span>
                </div>
                <p className="mt-1 text-slate-600 dark:text-slate-400">{c.mensagem}</p>
              </div>
            ))}
          </div>
        </div>

        <div className={CLASSE_CARD}>
          <h3 className="mb-3 text-sm font-bold text-black dark:text-white">
            Mensagens Recentes ({mensagens.length})
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {mensagens.map((msg) => (
              <div key={msg.id} className="py-3 text-xs">
                <p className="font-semibold text-black dark:text-white">
                  {msg.remetente.nomeCompleto} → {msg.destinatario.nomeCompleto}
                </p>
                <p className="text-[11px] text-[#FF2D75]">Aluno: {msg.aluno.nomeCompleto}</p>
                <p className="mt-1 text-slate-600 dark:text-slate-400">{msg.conteudo}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===================================================== 5. PROPINAS ESCOLARES */

export function GestaoPropinasEscola({
  matriculas,
  propinas,
}: {
  matriculas: Array<{
    id: string;
    propinaMensalKz: number;
    turma: { nome: string };
    aluno: { nomeCompleto: string };
  }>;
  propinas: Array<{
    id: string;
    numeroFatura: string;
    mesReferencia: string;
    valorKz: number;
    estado: string;
    aluno: { nomeCompleto: string };
    matricula: { turma: { nome: string } };
  }>;
}) {
  const router = useRouter();
  const [matriculaId, setMatriculaId] = React.useState(matriculas[0]?.id ?? "");
  const [mesReferencia, setMesReferencia] = React.useState("Dezembro 2026");
  const [valorKz, setValorKz] = React.useState(
    String(matriculas[0]?.propinaMensalKz || 35000),
  );
  const [vencimento, setVencimento] = React.useState(
    new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
  );
  const [pendente, setPendente] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    tipo: "sucesso" | "erro";
    texto: string;
  } | null>(null);

  async function emitir(e: React.FormEvent) {
    e.preventDefault();
    setPendente(true);
    setFeedback(null);
    const res = await acaoEmitirPropinaEscolar({
      matriculaId,
      mesReferencia,
      valorKz: Number(valorKz),
      dataVencimentoStr: vencimento,
    });
    setFeedback({ tipo: res.sucesso ? "sucesso" : "erro", texto: res.mensagem });
    if (res.sucesso) router.refresh();
    setPendente(false);
  }

  async function pagar(id: string) {
    setPendente(true);
    const res = await acaoMarcarPropinaPaga(id);
    setFeedback({ tipo: res.sucesso ? "sucesso" : "erro", texto: res.mensagem });
    if (res.sucesso) router.refresh();
    setPendente(false);
  }

  return (
    <div className="space-y-5">
      <AvisoFeedback feedback={feedback} />

      <form onSubmit={emitir} className={`${CLASSE_CARD} space-y-3`}>
        <h2 className="flex items-center gap-2 text-sm font-bold text-black dark:text-white">
          <CreditCard className="h-4 w-4 text-[#FF2D75]" />
          Emitir Propina Mensal (com aviso Push ao encarregado)
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            required
            value={matriculaId}
            onChange={(e) => {
              setMatriculaId(e.target.value);
              const m = matriculas.find((item) => item.id === e.target.value);
              if (m && m.propinaMensalKz > 0) setValorKz(String(m.propinaMensalKz));
            }}
            className={CLASSE_INPUT}
          >
            <option value="">Selecione o aluno...</option>
            {matriculas.map((m) => (
              <option key={m.id} value={m.id}>
                {m.aluno.nomeCompleto} ({m.turma.nome})
              </option>
            ))}
          </select>
          <input
            required
            placeholder="Mês (ex: Janeiro 2027)"
            value={mesReferencia}
            onChange={(e) => setMesReferencia(e.target.value)}
            className={CLASSE_INPUT}
          />
          <input
            required
            type="number"
            min={1000}
            placeholder="Valor (Kz)"
            value={valorKz}
            onChange={(e) => setValorKz(e.target.value)}
            className={CLASSE_INPUT}
          />
          <input
            required
            type="date"
            value={vencimento}
            onChange={(e) => setVencimento(e.target.value)}
            className={CLASSE_INPUT}
          />
          <button
            type="submit"
            disabled={pendente || matriculas.length === 0}
            className="tm-btn-fluido rounded-[6px] bg-[#FF2D75] px-4 py-2 text-xs font-semibold text-white hover:bg-[#e11d62] disabled:opacity-50"
          >
            Emitir Propina
          </button>
        </div>
      </form>

      <div className={CLASSE_CARD}>
        <h3 className="mb-3 text-sm font-bold text-black dark:text-white">
          Propinas Emitidas ({propinas.length})
        </h3>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {propinas.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
            >
              <div>
                <p className="font-semibold text-black dark:text-white">
                  {p.aluno.nomeCompleto} · {p.mesReferencia}
                </p>
                <p className="font-mono text-[11px] text-slate-500">
                  {p.numeroFatura} · {p.matricula.turma.nome}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold tabular-nums text-black dark:text-white">
                  {formatarKz(p.valorKz)}
                </span>
                {p.estado === "Pago" ? (
                  <span className="rounded-[5px] bg-[#0A192F] px-2.5 py-1 text-[11px] font-semibold text-white">
                    Pago
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={pendente}
                    onClick={() => pagar(p.id)}
                    className="tm-btn-fluido rounded-[5px] bg-[#FF2D75] px-2.5 py-1 text-[11px] font-semibold text-white"
                  >
                    Confirmar Pago
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
