/** @format */

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { acaoEnviarMensagemEscolar } from "@/modulos/escolas/acoes";

export function MensagemDiretaPaiEscola({
  matriculas,
}: {
  matriculas: Array<{
    id: string;
    escolaId: string;
    alunoId: string;
    escola: { nome: string; utilizador: { id: string } };
    aluno: { nomeCompleto: string };
  }>;
}) {
  const router = useRouter();
  const [matriculaId, setMatriculaId] = React.useState(matriculas[0]?.id ?? "");
  const [conteudo, setConteudo] = React.useState("");
  const [pendente, setPendente] = React.useState(false);
  const [aviso, setAviso] = React.useState<string | null>(null);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const mat = matriculas.find((m) => m.id === matriculaId);
    if (!mat) return;
    setPendente(true);
    setAviso(null);
    const res = await acaoEnviarMensagemEscolar({
      escolaId: mat.escolaId,
      alunoId: mat.alunoId,
      destinatarioId: mat.escola.utilizador.id,
      conteudo,
    });
    setAviso(res.mensagem);
    if (res.sucesso) {
      setConteudo("");
      router.refresh();
    }
    setPendente(false);
  }

  return (
    <form onSubmit={enviar} className="space-y-2.5">
      <select
        value={matriculaId}
        onChange={(e) => setMatriculaId(e.target.value)}
        className="w-full rounded-[6px] border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-black focus:border-[#FF2D75] focus:outline-none dark:border-slate-700 dark:bg-[#0A192F] dark:text-white"
      >
        {matriculas.map((m) => (
          <option key={m.id} value={m.id}>
            {m.escola.nome} · {m.aluno.nomeCompleto}
          </option>
        ))}
      </select>
      <div className="flex gap-2">
        <input
          required
          placeholder="Escreva uma mensagem para a direção/escola..."
          value={conteudo}
          onChange={(e) => setConteudo(e.target.value)}
          className="flex-1 rounded-[6px] border border-slate-300 bg-white px-3 py-2 text-xs text-black focus:border-[#FF2D75] focus:outline-none dark:border-slate-700 dark:bg-[#0A192F] dark:text-white"
        />
        <button
          type="submit"
          disabled={pendente}
          className="tm-btn-fluido inline-flex shrink-0 items-center gap-1.5 rounded-[6px] bg-[#FF2D75] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#e11d62] disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          Enviar
        </button>
      </div>
      {aviso && <p className="text-[11px] font-medium text-[#FF2D75]">{aviso}</p>}
    </form>
  );
}
