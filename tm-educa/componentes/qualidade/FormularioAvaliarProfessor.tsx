"use client";

import React, { useState } from "react";
import { Star, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { Botao } from "@/componentes/ui/botao";
import { acaoSubmeterAvaliacaoProfessor } from "@/modulos/qualidade/acoes";

const LIMITE_COMENTARIO = 600;

interface FormularioAvaliarProfessorProps {
  acompanhamentoId: string;
  nomeProfessor: string;
  nomeAluno: string;
  disciplina: string;
  aoSucesso?: () => void;
  aoFechar?: () => void;
}

function iniciais(nome: string) {
  return nome
    .replace(/^Prof\.?\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? "")
    .join("");
}

export function FormularioAvaliarProfessor({
  acompanhamentoId,
  nomeProfessor,
  nomeAluno,
  disciplina,
  aoSucesso,
  aoFechar,
}: FormularioAvaliarProfessorProps) {
  const [qualidadePedagogica, setQualidadePedagogica] = useState(5);
  const [pontualidade, setPontualidade] = useState(5);
  const [comunicacao, setComunicacao] = useState(5);
  const [adaptacaoAluno, setAdaptacaoAluno] = useState(5);
  const [profissionalismo, setProfissionalismo] = useState(5);
  const [comentario, setComentario] = useState("");
  const [visivelPublicamente, setVisivelPublicamente] = useState(true);

  const [aSubmeter, setASubmeter] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState<string | null>(null);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  const mediaAtual = (
    (qualidadePedagogica + pontualidade + comunicacao + adaptacaoAluno + profissionalismo) /
    5
  ).toFixed(1);

  const dimensoes = [
    {
      id: "qualidadePedagogica",
      titulo: "Qualidade pedagógica",
      descricao: "Clareza na explicação dos conceitos e eficácia dos métodos de estudo.",
      valor: qualidadePedagogica,
      setValor: setQualidadePedagogica,
      coluna: "lg:col-span-4",
    },
    {
      id: "pontualidade",
      titulo: "Pontualidade e assiduidade",
      descricao: "Cumprimento rigoroso do horário agendado e da duração da sessão de apoio.",
      valor: pontualidade,
      setValor: setPontualidade,
      coluna: "lg:col-span-4",
    },
    {
      id: "comunicacao",
      titulo: "Comunicação e relacionamento",
      descricao: "Transparência no contacto com a família e partilha da evolução do aluno.",
      valor: comunicacao,
      setValor: setComunicacao,
      coluna: "lg:col-span-4",
    },
    {
      id: "adaptacaoAluno",
      titulo: "Adaptação ao ritmo e dificuldades do aluno",
      descricao: "Paciência, personalização pedagógica e estímulo da autoconfiança escolar.",
      valor: adaptacaoAluno,
      setValor: setAdaptacaoAluno,
      coluna: "lg:col-span-6",
    },
    {
      id: "profissionalismo",
      titulo: "Profissionalismo e postura ética",
      descricao: "Conduta respeitosa, compromisso deontológico e responsabilidade no centro ou domicílio.",
      valor: profissionalismo,
      setValor: setProfissionalismo,
      coluna: "lg:col-span-6",
    },
  ];

  async function manipularSubmissao(e: React.FormEvent) {
    e.preventDefault();
    setASubmeter(true);
    setMensagemSucesso(null);
    setMensagemErro(null);

    try {
      const resposta = await acaoSubmeterAvaliacaoProfessor({
        acompanhamentoId,
        notas: {
          qualidadePedagogica,
          pontualidade,
          comunicacao,
          adaptacaoAluno,
          profissionalismo,
        },
        comentario,
        visivelPublicamente,
      });

      if (resposta.sucesso) {
        setMensagemSucesso(resposta.mensagem);
        if (aoSucesso) aoSucesso();
      } else {
        setMensagemErro(resposta.mensagem);
      }
    } catch {
      setMensagemErro("Ocorreu um erro inesperado ao submeter a avaliação.");
    } finally {
      setASubmeter(false);
    }
  }

  if (mensagemSucesso) {
    return (
      <div className="flex min-w-0 flex-col items-center justify-center overflow-hidden rounded-[5px] border border-emerald-200 bg-emerald-50/60 px-6 py-8 text-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/60 dark:text-emerald-300">
          <CheckCircle2 className="h-[18px] w-[18px]" />
        </span>
        <p className="mt-3 text-[13px] font-semibold text-emerald-900 dark:text-emerald-200">
          Avaliação submetida
        </p>
        <p className="mt-1 max-w-sm text-[12px] text-emerald-700 dark:text-emerald-300">{mensagemSucesso}</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={manipularSubmissao}
      className="flex min-w-0 flex-col overflow-hidden rounded-[5px] border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      {/* CABEÇALHO */}
      <div className="flex h-[52px] shrink-0 items-center gap-3 border-b border-slate-100 px-5 dark:border-slate-800">
        <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11.5px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          {iniciais(nomeProfessor)}
        </span>
        <h3 className="truncate text-[13.5px] font-semibold text-slate-900 dark:text-white">
          Avaliar {nomeProfessor}
        </h3>
        <span className="hidden shrink-0 rounded-[5px] border border-slate-200 bg-slate-50/60 px-2 py-0.5 text-[11px] font-semibold text-slate-600 sm:inline dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {disciplina} · {nomeAluno}
        </span>
        {aoFechar && (
          <button
            type="button"
            onClick={aoFechar}
            className="ml-auto shrink-0 rounded-[5px] border border-slate-200 px-2.5 py-1 text-[11.5px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Fechar
          </button>
        )}
      </div>

      {mensagemErro && (
        <div className="flex items-center gap-2 border-b border-slate-100 bg-rose-50/60 px-5 py-3 text-[12px] text-rose-700 dark:border-slate-800 dark:bg-rose-950/30 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{mensagemErro}</span>
        </div>
      )}

      {/* 5 DIMENSÕES EM BENTO */}
      <div className="grid grid-cols-12">
        {dimensoes.map((dim, indice) => (
          <div
            key={dim.id}
            className={`col-span-12 flex min-w-0 flex-col border-b border-slate-100 px-4 py-3.5 lg:border-r dark:border-slate-800 ${dim.coluna} ${
              indice === 2 || indice === 4 ? "lg:border-r-0" : ""
            }`}
          >
            <p className="text-[12.5px] font-semibold leading-snug text-slate-900 dark:text-white">
              {dim.titulo}
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-slate-400">{dim.descricao}</p>

            <div className="mt-auto flex items-center gap-1 pt-3">
              {[1, 2, 3, 4, 5].map((estrela) => (
                <button
                  key={estrela}
                  type="button"
                  onClick={() => dim.setValor(estrela)}
                  title={`${estrela} estrela${estrela > 1 ? "s" : ""}`}
                  className="transition-transform hover:scale-110 focus:outline-none"
                >
                  <Star
                    className={`h-[19px] w-[19px] ${
                      estrela <= dim.valor
                        ? "fill-amber-400 text-amber-400"
                        : "fill-none text-slate-200 hover:text-amber-300 dark:text-slate-700"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-1.5 text-[12px] font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                {dim.valor}
              </span>
            </div>
          </div>
        ))}

        {/* COMENTÁRIO */}
        <div className="col-span-12 flex min-w-0 flex-col px-5 py-4 lg:col-span-8 lg:border-r lg:border-slate-100 dark:lg:border-slate-800">
          <label
            htmlFor={`comentario-${acompanhamentoId}`}
            className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-wider text-slate-400"
          >
            Comentário e testemunho pedagógico (opcional)
          </label>
          <textarea
            id={`comentario-${acompanhamentoId}`}
            rows={4}
            maxLength={LIMITE_COMENTARIO}
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            placeholder="Partilhe a experiência da sua família com este explicador, os pontos fortes ou áreas em que o aluno demonstrou maior evolução..."
            className="min-h-[86px] w-full flex-1 resize-y rounded-[5px] border border-slate-200 bg-white p-2.5 text-[12.5px] text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-[#FF2D75] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <p className="mt-1.5 text-right text-[11px] text-slate-400">
            {comentario.length}/{LIMITE_COMENTARIO}
          </p>
        </div>

        {/* ENVIO */}
        <div className="col-span-12 flex min-w-0 flex-col gap-2.5 border-t border-slate-100 px-5 py-4 lg:col-span-4 lg:border-t-0 dark:border-slate-800">
          <div className="flex items-center justify-between gap-3 rounded-[5px] border border-slate-200 px-3 py-2.5 dark:border-slate-700">
            <span className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
              Média desta avaliação
            </span>
            <span className="text-[15px] font-semibold tabular-nums text-slate-900 dark:text-white">
              {mediaAtual}
            </span>
          </div>

          <label
            htmlFor={`visivel-${acompanhamentoId}`}
            className="flex cursor-pointer items-start gap-2 text-[11.5px] leading-snug text-slate-600 dark:text-slate-400"
          >
            <input
              type="checkbox"
              id={`visivel-${acompanhamentoId}`}
              checked={visivelPublicamente}
              onChange={(e) => setVisivelPublicamente(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 accent-[#FF2D75]"
            />
            Tornar este testemunho público no perfil do explicador
          </label>

          <div className="mt-auto flex gap-2 pt-1">
            {aoFechar && (
              <Botao
                type="button"
                variante="contorno"
                tamanho="sm"
                className="flex-1 justify-center"
                onClick={aoFechar}
              >
                Cancelar
              </Botao>
            )}
            <Botao
              type="submit"
              variante="primario"
              tamanho="sm"
              disabled={aSubmeter}
              className="flex-1 justify-center gap-1.5"
            >
              <Send className="h-3.5 w-3.5" />
              {aSubmeter ? "A submeter..." : "Submeter"}
            </Botao>
          </div>
        </div>
      </div>
    </form>
  );
}
