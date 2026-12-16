/** @format */

"use client";

import * as React from "react";
import { Bell, BellOff, BellRing, Check, Loader2, Send, X } from "lucide-react";
import { cn } from "@/lib/utils";

function urlBase64ParaUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

type EstadoPush =
  | "a_verificar"
  | "nao_suportado"
  | "bloqueado"
  | "inativo"
  | "ativo";

interface AtivadorNotificacoesPushProps {
  modo?: "compacto" | "banner";
  className?: string;
}

export function AtivadorNotificacoesPush({
  modo = "compacto",
  className,
}: AtivadorNotificacoesPushProps) {
  const [estado, setEstado] = React.useState<EstadoPush>("a_verificar");
  const [aProcessar, setAProcessar] = React.useState(false);
  const [aTestar, setATestar] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [dispensado, setDispensado] = React.useState(false);
  const [vapidPublicKey, setVapidPublicKey] = React.useState<string | null>(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? null,
  );

  React.useEffect(() => {
    let cancelado = false;

    async function verificar() {
      if (typeof window === "undefined") return;

      if (
        modo === "banner" &&
        window.localStorage.getItem("tm-push-banner-dispensado") === "1"
      ) {
        if (!cancelado) setDispensado(true);
      }

      if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      ) {
        if (!cancelado) setEstado("nao_suportado");
        return;
      }

      if (Notification.permission === "denied") {
        if (!cancelado) setEstado("bloqueado");
        return;
      }

      try {
        const res = await fetch("/api/notificacoes/push/subscrever");
        if (res.ok) {
          const dados = await res.json();
          if (!cancelado && dados?.vapidPublicKey) {
            setVapidPublicKey(dados.vapidPublicKey);
          }
        }
      } catch {
        // segue com a chave pública já disponível
      }

      try {
        const reg = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
        });
        await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        if (!cancelado) {
          setEstado(sub ? "ativo" : "inativo");
        }
      } catch {
        if (!cancelado) setEstado("inativo");
      }
    }

    verificar();
    return () => {
      cancelado = true;
    };
  }, [modo]);

  async function ativarPush() {
    if (!vapidPublicKey) {
      setFeedback("Chave de notificações não configurada.");
      return;
    }

    setAProcessar(true);
    setFeedback(null);

    try {
      const permissao = await Notification.requestPermission();
      if (permissao !== "granted") {
        setEstado(permissao === "denied" ? "bloqueado" : "inativo");
        setFeedback("Permissão recusada no dispositivo.");
        return;
      }

      const reg = await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
      });
      await navigator.serviceWorker.ready;

      let subscricao = await reg.pushManager.getSubscription();
      if (!subscricao) {
        subscricao = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ParaUint8Array(vapidPublicKey),
        });
      }

      const json = subscricao.toJSON();
      const resposta = await fetch("/api/notificacoes/push/subscrever", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endpoint: json.endpoint,
          keys: json.keys,
        }),
      });

      if (!resposta.ok) {
        throw new Error("Falha ao registar dispositivo.");
      }

      setEstado("ativo");
      setFeedback("Notificações ativadas neste dispositivo!");

      // Envia uma notificação de boas-vindas imediata para o telemóvel
      await fetch("/api/notificacoes/push/testar", { method: "POST" }).catch(
        () => undefined,
      );
    } catch (erro) {
      console.error(erro);
      setFeedback("Não foi possível ativar neste navegador.");
    } finally {
      setAProcessar(false);
    }
  }

  async function desativarPush() {
    setAProcessar(true);
    setFeedback(null);

    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        const endpoint = sub.endpoint;
        await sub.unsubscribe();
        await fetch("/api/notificacoes/push/subscrever", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint }),
        });
      }
      setEstado("inativo");
      setFeedback("Notificações desativadas neste dispositivo.");
    } catch {
      setFeedback("Erro ao desativar.");
    } finally {
      setAProcessar(false);
    }
  }

  async function enviarTeste() {
    setATestar(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/notificacoes/push/testar", {
        method: "POST",
      });
      if (res.ok) {
        setFeedback("Notificação enviada para o seu dispositivo!");
      } else {
        setFeedback("Não foi possível enviar o teste.");
      }
    } catch {
      setFeedback("Erro de rede ao enviar teste.");
    } finally {
      setATestar(false);
    }
  }

  if (modo === "banner") {
    if (dispensado || estado !== "inativo") return null;

    return (
      <div
        className={cn(
          "mb-4 flex items-center gap-3 rounded-[10px] border border-[#FF2D75]/30 bg-white px-3.5 py-3 shadow-sm dark:bg-[#07182E]",
          className,
        )}
      >
        <BellRing className="h-5 w-5 shrink-0 text-[#FF2D75]" />
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] font-semibold text-black dark:text-white">
            Receba alertas no telemóvel
          </p>
          <p className="text-[11px] text-slate-600 dark:text-slate-400">
            Avisos de aulas, faturas e confirmações em tempo real.
          </p>
        </div>
        <button
          type="button"
          onClick={ativarPush}
          disabled={aProcessar}
          className="inline-flex shrink-0 items-center gap-1 rounded-[7px] bg-[#FF2D75] px-3 py-1.5 text-[11.5px] font-semibold text-white disabled:opacity-60"
        >
          {aProcessar ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            "Ativar"
          )}
        </button>
        <button
          type="button"
          aria-label="Dispensar"
          onClick={() => {
            setDispensado(true);
            window.localStorage.setItem("tm-push-banner-dispensado", "1");
          }}
          className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  // Modo compacto (dentro do menu de notificações)
  return (
    <div
      className={cn(
        "rounded-[10px] border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#0A192F]/70",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {estado === "ativo" ? (
            <BellRing className="h-4 w-4 shrink-0 text-[#FF2D75]" />
          ) : estado === "bloqueado" || estado === "nao_suportado" ? (
            <BellOff className="h-4 w-4 shrink-0 text-slate-400" />
          ) : (
            <Bell className="h-4 w-4 shrink-0 text-[#FF2D75]" />
          )}
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-black dark:text-white">
              {estado === "ativo"
                ? "Alertas no dispositivo ativos"
                : estado === "bloqueado"
                  ? "Notificações bloqueadas"
                  : estado === "nao_suportado"
                    ? "Instale a app no ecrã inicial"
                    : "Notificações no telemóvel"}
            </p>
            <p className="truncate text-[10.5px] text-slate-500 dark:text-slate-400">
              {estado === "ativo"
                ? "Vai receber avisos mesmo fora da app"
                : estado === "bloqueado"
                  ? "Ative nas definições do navegador"
                  : estado === "nao_suportado"
                    ? "No iPhone, use Partilhar → Ecrã principal"
                    : "Receba avisos de aulas e faturas"}
            </p>
          </div>
        </div>

        {estado === "inativo" && (
          <button
            type="button"
            onClick={ativarPush}
            disabled={aProcessar}
            className="inline-flex shrink-0 items-center gap-1 rounded-[7px] bg-[#FF2D75] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#e11d62] disabled:opacity-60"
          >
            {aProcessar ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              "Ativar"
            )}
          </button>
        )}

        {estado === "ativo" && (
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={enviarTeste}
              disabled={aTestar}
              title="Enviar notificação de teste para este dispositivo"
              className="inline-flex items-center gap-1 rounded-[7px] border border-slate-300 bg-white px-2 py-1 text-[10.5px] font-semibold text-black transition-colors hover:border-[#FF2D75] hover:text-[#FF2D75] dark:border-slate-700 dark:bg-[#07182E] dark:text-slate-200"
            >
              {aTestar ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Send className="h-3 w-3" />
              )}
              Testar
            </button>
            <button
              type="button"
              onClick={desativarPush}
              disabled={aProcessar}
              title="Desativar neste dispositivo"
              className="rounded-[7px] p-1 text-slate-400 transition-colors hover:text-[#FF2D75]"
            >
              <BellOff className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {feedback && (
        <p className="mt-2 flex items-center gap-1 text-[10.5px] font-medium text-[#FF2D75]">
          <Check className="h-3 w-3 shrink-0" />
          {feedback}
        </p>
      )}
    </div>
  );
}
