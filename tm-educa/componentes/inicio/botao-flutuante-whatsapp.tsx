/** @format */

"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  GraduationCap,
  MessageCircle,
  Send,
  Users,
  X,
} from "lucide-react";

type PerfilAtendimento = "encarregado" | "explicador";

type MensagemChat = {
  id: number;
  remetente: "utilizador" | "equipa";
  texto: string;
};

const mensagemInicial: MensagemChat = {
  id: 1,
  remetente: "equipa",
  texto: "Olá! Como podemos ajudar com o acompanhamento escolar?",
};

const opcoesPorPerfil: Record<
  PerfilAtendimento,
  { pergunta: string; resposta: string }[]
> = {
  encarregado: [
    {
      pergunta: "Quais serviços oferecem?",
      resposta:
        "Oferecemos explicações ao domicílio e online, acompanhamento escolar contínuo, preparação para exames e apoio em disciplinas específicas.",
    },
    {
      pergunta: "Como escolher um explicador?",
      resposta:
        "Analisamos o ano de escolaridade, as disciplinas, a localização e os objetivos do aluno para recomendar o explicador mais adequado.",
    },
    {
      pergunta: "Qual é o preço?",
      resposta:
        "O preço depende da disciplina, modalidade, frequência e local das aulas. Pode consultar o simulador de preços ou pedir uma estimativa personalizada.",
    },
    {
      pergunta: "Em que zonas atendem?",
      resposta:
        "Atendemos Luanda ao domicílio e oferecem também aulas online para todo o país.",
    },
  ],
  explicador: [
    {
      pergunta: "Como me tornar explicador?",
      resposta:
        "Pode candidatar-se através da área de explicadores, indicando a sua formação, disciplinas, experiência e disponibilidade.",
    },
    {
      pergunta: "Como funcionam os pagamentos?",
      resposta:
        "Os pagamentos são processados conforme os contratos ativos e as aulas confirmadas. Também disponibilizamos o acompanhamento financeiro na plataforma.",
    },
    {
      pergunta: "Como receber pedidos?",
      resposta:
        "Os pedidos compatíveis são apresentados na plataforma para análise, aceitação e agendamento.",
    },
    {
      pergunta: "Que documentação é necessária?",
      resposta:
        "Normalmente são necessários dados pessoais, habilitações académicas, documentos profissionais e informações sobre a disponibilidade.",
    },
  ],
};

export function BotaoFlutuanteWhatsapp() {
  const [visivel, setVisivel] = useState(false);
  const [perfil, setPerfil] = useState<PerfilAtendimento | null>(() => {
    if (typeof window === "undefined") return null;
    const guardado = window.localStorage.getItem("tm-educa-chat-perfil");
    return guardado === "encarregado" || guardado === "explicador"
      ? guardado
      : null;
  });
  const [mensagens, setMensagens] = useState<MensagemChat[]>(() => {
    if (typeof window === "undefined") return [mensagemInicial];

    const guardado = window.localStorage.getItem("tm-educa-chat-publico");
    if (!guardado) return [mensagemInicial];

    try {
      return JSON.parse(guardado);
    } catch {
      return [mensagemInicial];
    }
  });
  const [aberto, setAberto] = useState(false);
  const [texto, setTexto] = useState("");
  const areaMensagens = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setVisivel(true), 800);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      "tm-educa-chat-publico",
      JSON.stringify(mensagens),
    );
    window.requestAnimationFrame(() => {
      const respostas = areaMensagens.current?.querySelectorAll(
        "[data-resposta-equipa=true]",
      );
      const ultimaResposta = respostas?.[respostas.length - 1];
      ultimaResposta?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [mensagens]);

  useEffect(() => {
    if (perfil) window.localStorage.setItem("tm-educa-chat-perfil", perfil);
  }, [perfil]);

  function escolherPerfil(novoPerfil: PerfilAtendimento) {
    setPerfil(novoPerfil);
    setTexto("");

    const mensagensNovas: MensagemChat[] = [
      mensagemInicial,
      {
        id: Date.now(),
        remetente: "equipa",
        texto:
          novoPerfil === "encarregado"
            ? "Entendido, encarregado de educação. Pode enviar a sua dúvida sobre serviços, alunos, aulas ou pagamentos."
            : "Entendido, explicador. Pode enviar a sua dúvida sobre candidaturas, aulas, contratos, alunos ou pagamentos.",
      },
    ];

    setMensagens(mensagensNovas);
    window.localStorage.setItem(
      "tm-educa-chat-publico",
      JSON.stringify(mensagensNovas),
    );
  }

  function continuarNoWhatsapp() {
    const nomePerfil =
      perfil === "encarregado" ? "Encarregado de Educação" : "Explicador";
    const conversa = mensagens
      .map((mensagem) =>
        mensagem.remetente === "utilizador"
          ? `Você perguntou: ${mensagem.texto}`
          : `TM-Educa respondeu: ${mensagem.texto}`,
      )
      .join("\n\n");

    const textoWhatsapp = encodeURIComponent(
      `Olá TM-Educa! Sou ${nomePerfil}.\n${conversa ? `\nMinhas dúvidas:\n${conversa}` : "Gostaria de falar com a coordenação pedagógica."}`,
    );

    window.open(
      `https://wa.me/244955916711?text=${textoWhatsapp}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  function selecionarOpcao(pergunta: string, resposta: string) {
    setMensagens((atuais) => [
      ...atuais,
      { id: Date.now(), remetente: "utilizador", texto: pergunta },
      { id: Date.now() + 1, remetente: "equipa", texto: resposta },
    ]);
  }

  function enviarMensagemLivre() {
    const mensagem = texto.trim();
    if (!mensagem) return;

    setMensagens((atuais) => [
      ...atuais,
      { id: Date.now(), remetente: "utilizador", texto: mensagem },
      {
        id: Date.now() + 1,
        remetente: "equipa",
        texto:
          "Recebemos a sua mensagem. Pode continuar a conversa diretamente com o nosso suporte no WhatsApp.",
      },
    ]);
    setTexto("");
  }

  function voltarParaPerfis() {
    setPerfil(null);
    setTexto("");
    setMensagens([mensagemInicial]);
    window.localStorage.removeItem("tm-educa-chat-perfil");
    window.localStorage.setItem(
      "tm-educa-chat-publico",
      JSON.stringify([mensagemInicial]),
    );
  }

  if (!visivel) return null;

  return (
    <aside
      aria-label="Chat de atendimento da TM-Educa"
      className="fixed bottom-5 right-5 z-40 print:hidden">
      {!aberto ? (
        <button
          type="button"
          onClick={() => setAberto(true)}
          aria-label="Abrir chat de atendimento da TM-Educa"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FF2D75] text-white shadow-lg shadow-black/20 transition-all duration-200 hover:scale-105 hover:bg-[#E11D48] active:scale-95 sm:h-14 sm:w-14">
          <MessageCircle className="h-6 w-6 sm:h-7 sm:w-7" />
        </button>
      ) : (
        <section className="flex h-[min(520px,calc(100vh-120px))] w-[calc(100vw-32px)] sm:w-95 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl shadow-slate-900/20 dark:border-slate-700 dark:bg-[#07182E]">
          <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              {perfil && (
                <button
                  type="button"
                  onClick={voltarParaPerfis}
                  aria-label="Voltar à escolha de perfil"
                  title="Voltar"
                  className="flex h-8 items-center gap-1 rounded-full px-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-[#FF2D75] dark:text-slate-300 dark:hover:bg-slate-800">
                  <ArrowLeft className="h-4 w-4" />
                  <span>Voltar</span>
                </button>
              )}
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FF2D75] text-white">
                {perfil === "encarregado" ? (
                  <Users className="h-5 w-5" />
                ) : perfil === "explicador" ? (
                  <GraduationCap className="h-5 w-5" />
                ) : (
                  <MessageCircle className="h-5 w-5" />
                )}
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#0A192F] dark:text-white">
                  Atendimento TM-Educa
                </h2>
                <p className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Equipa disponível
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAberto(false)}
              aria-label="Fechar chat"
              className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </header>

          {aberto && (
            <>
              <div
                ref={areaMensagens}
                className="flex-1 space-y-3 overflow-y-auto scrollbar-none bg-slate-50 px-4 py-4 dark:bg-[#091426]"
                aria-live="polite">
                {!perfil ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF1F5] text-[#FF2D75] dark:bg-[#FF2D75]/10">
                      <MessageCircle className="h-6 w-6" />
                    </div>
                    <h3 className="text-base font-semibold text-[#0A192F] dark:text-white">
                      Como deseja ser atendido?
                    </h3>
                    <p className="mt-1 max-w-67.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      Escolha o seu perfil para personalizar o atendimento.
                    </p>
                    <div className="mt-5 grid w-full grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => escolherPerfil("encarregado")}
                        className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-4 text-sm font-semibold text-[#0A192F] transition hover:border-[#FF2D75] hover:text-[#FF2D75] dark:border-slate-700 dark:bg-[#07182E] dark:text-white">
                        <Users className="h-7 w-7 text-[#FF2D75]" />
                        <span>Encarregado</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => escolherPerfil("explicador")}
                        className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-4 text-sm font-semibold text-[#0A192F] transition hover:border-[#FF2D75] hover:text-[#FF2D75] dark:border-slate-700 dark:bg-[#07182E] dark:text-white">
                        <GraduationCap className="h-7 w-7 text-[#FF2D75]" />
                        <span>Explicador</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {mensagens.map((mensagem) => (
                      <div
                        key={mensagem.id}
                        className={`flex ${mensagem.remetente === "utilizador" ? "justify-end" : "justify-start"}`}>
                        <p
                          data-resposta-equipa={
                            mensagem.remetente === "equipa" ? "true" : undefined
                          }
                          className={`max-w-[82%] rounded-lg px-3 py-2.5 text-sm leading-relaxed ${
                            mensagem.remetente === "utilizador"
                              ? "bg-[#0A192F] text-white"
                              : "border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-[#07182E] dark:text-slate-200"
                          }`}>
                          {mensagem.texto}
                        </p>
                      </div>
                    ))}

                    <div className="flex justify-start">
                      <div className="max-w-[90%] space-y-2 rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-[#07182E]">
                        <p className="px-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          Posso responder a estas dúvidas:
                        </p>
                        {opcoesPorPerfil[perfil].map((opcao) => (
                          <button
                            key={opcao.pergunta}
                            type="button"
                            onClick={() =>
                              selecionarOpcao(opcao.pergunta, opcao.resposta)
                            }
                            className="block w-full rounded-md border border-slate-200 px-3 py-2 text-left text-xs leading-snug text-[#0A192F] transition hover:border-[#FF2D75] hover:text-[#FF2D75] dark:border-slate-700 dark:text-slate-200">
                            {opcao.pergunta}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {perfil && (
                <div className="border-t border-slate-100 p-3 dark:border-slate-800">
                  <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Ou envie uma mensagem livre:
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Digite sua mensagem..."
                      value={texto}
                      onChange={(e) => setTexto(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") enviarMensagemLivre();
                      }}
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm leading-snug text-[#0A192F] placeholder:text-slate-400 transition focus:border-[#FF2D75] focus:outline-none dark:border-slate-700 dark:bg-[#07182E] dark:text-slate-200"
                    />
                    <button
                      type="button"
                      title="Enviar mensagem"
                      aria-label="Enviar mensagem"
                      onClick={enviarMensagemLivre}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FF2D75] text-white transition-all duration-200 hover:bg-[#E11D48] active:scale-95">
                      <Send className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={continuarNoWhatsapp}
                className="border-t border-slate-100 px-4 py-2 text-xs font-semibold text-emerald-600 hover:bg-emerald-50 dark:border-slate-800 dark:text-emerald-400 dark:hover:bg-emerald-950/30">
                Continuar esta conversa no WhatsApp
              </button>

              <button
                type="button"
                onClick={voltarParaPerfis}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-center text-sm font-semibold text-[#0A192F] transition hover:border-[#FF2D75] hover:text-[#FF2D75] dark:border-slate-700 dark:bg-[#07182E] dark:text-white">
                Voltar à seleção de perfil
              </button>
            </>
          )}
        </section>
      )}
    </aside>
  );
}
