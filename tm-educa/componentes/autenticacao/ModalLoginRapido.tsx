/** @format */

"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Eye, EyeOff, X, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { acaoEntrar } from "@/modulos/autenticacao/acoes";
import { LogoTMEduca } from "@/componentes/ui/logo-tmeduca";

interface ModalLoginRapidoProps {
  aberto: boolean;
  aoFechar: () => void;
}

export function ModalLoginRapido({ aberto, aoFechar }: ModalLoginRapidoProps) {
  const [montado, setMontado] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [palavraPasse, setPalavraPasse] = React.useState("");
  const [mostrarSenha, setMostrarSenha] = React.useState(false);
  const [carregando, setCarregando] = React.useState(false);
  const [erro, setErro] = React.useState<string | null>(null);

  React.useEffect(() => {
    setMontado(true);
  }, []);

  React.useEffect(() => {
    if (!aberto) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") aoFechar();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = anterior;
      document.removeEventListener("keydown", onKey);
    };
  }, [aberto, aoFechar]);

  async function submeter(e: React.FormEvent) {
    e.preventDefault();
    setCarregando(true);
    setErro(null);

    try {
      const res = await acaoEntrar({ email, palavraPasse });
      if (!res.sucesso) {
        setErro(res.mensagem);
        setCarregando(false);
        return;
      }
      window.location.href = res.urlRedirecionamento || "/portal-encarregado";
    } catch {
      setErro("Não foi possível validar o acesso. Tente novamente.");
      setCarregando(false);
    }
  }

  if (!aberto || !montado) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Entrar na Conta"
    >
      {/* Fundo escurecido com blur */}
      <button
        type="button"
        aria-label="Fechar login"
        onClick={aoFechar}
        className="absolute inset-0 bg-[#040B16]/75 backdrop-blur-sm transition-opacity"
      />

      {/* Cartão do Modal */}
      <div className="tm-page-enter relative z-10 w-full max-w-[390px] overflow-hidden rounded-[14px] border border-white/15 bg-[#07182E] p-6 text-white shadow-2xl">
        {/* Topo: Logo + Fechar */}
        <div className="flex items-center justify-between">
          <LogoTMEduca tamanho="sm" variante="horizontal" corTexto="claro" />
          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar modal"
            className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5">
          <h2 className="text-xl font-bold tracking-tight text-white">
            Entrar na Conta
          </h2>
          <p className="mt-1 text-xs text-slate-300">
            Aceda ao ecossistema de excelência pedagógica de Angola
          </p>
        </div>

        {erro && (
          <div className="mt-4 flex items-center gap-2 rounded-[8px] border border-[#FF2D75]/50 bg-[#FF2D75]/15 px-3 py-2.5 text-xs text-rose-100">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#FF2D75]" />
            <span>{erro}</span>
          </div>
        )}

        <form onSubmit={submeter} className="mt-4 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Correio Eletrónico
            </label>
            <input
              required
              type="email"
              autoComplete="email"
              placeholder="nome@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-[8px] border border-white/15 bg-[#0F2744] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#FF2D75] focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-medium text-slate-300">
                Palavra-passe
              </label>
              <Link
                href="/recuperar-senha"
                onClick={aoFechar}
                className="text-[11px] font-medium text-[#FF2D75] hover:underline"
              >
                Esqueceu-se?
              </Link>
            </div>
            <div className="relative">
              <input
                required
                type={mostrarSenha ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                value={palavraPasse}
                onChange={(e) => setPalavraPasse(e.target.value)}
                className="w-full rounded-[8px] border border-white/15 bg-[#0F2744] px-3.5 py-2.5 pr-10 text-sm text-white placeholder:text-slate-400 focus:border-[#FF2D75] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setMostrarSenha((v) => !v)}
                aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {mostrarSenha ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1 pt-0.5 text-[11px] text-slate-300">
            <p className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#FF2D75]" />
              Mínimo de 6 caracteres
            </p>
            <p className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#FF2D75]" />
              Acesso encriptado a dados e portais
            </p>
          </div>

          <button
            type="submit"
            disabled={carregando}
            className="tm-btn-fluido flex w-full items-center justify-center gap-2 rounded-[8px] bg-[#FF2D75] py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-pink-500/20 hover:bg-[#e11d62] disabled:opacity-60"
          >
            {carregando ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                A validar acesso...
              </>
            ) : (
              "Entrar na Conta"
            )}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-[11px] text-slate-400">
          <span className="h-px flex-1 bg-white/10" />
          <span>ou aceda com</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <button
          type="button"
          onClick={() => {
            window.location.href = "/api/auth/google?modo=entrar";
          }}
          className="tm-btn-fluido flex w-full items-center justify-center gap-2.5 rounded-[8px] border border-white/15 bg-white/5 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
            />
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
            />
            <path
              fill="#FBBC05"
              d="M5.3 14.8c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3L1.6 7.4C.6 9.3 0 11.6 0 14s.6 4.7 1.6 6.6l3.7-2.8z"
            />
            <path
              fill="#34A853"
              d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.4 7.4 23 12 23z"
            />
          </svg>
          Continuar com o Google
        </button>

        <div className="mt-5 border-t border-white/10 pt-4 text-center text-xs text-slate-300">
          Ainda não tem conta?{" "}
          <Link
            href="/registar"
            onClick={aoFechar}
            className="font-semibold text-[#FF2D75] hover:underline"
          >
            Registar
          </Link>
        </div>
      </div>
    </div>,
    document.body,
  );
}
