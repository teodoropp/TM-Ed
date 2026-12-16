/** @format */

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { acaoAtualizarFotoEncarregado } from "@/modulos/encarregados/acoes";

/**
 * Redimensiona e recorta a imagem selecionada num quadrado nítido (máx. 400x400)
 * em formato JPEG leve para carregamento instantâneo em telemóvel e computador.
 */
function comprimirImagemParaAvatar(ficheiro: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    leitor.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Ficheiro de imagem inválido."));
      img.onload = () => {
        const tamanho = 400;
        const canvas = document.createElement("canvas");
        canvas.width = tamanho;
        canvas.height = tamanho;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Não foi possível processar a imagem."));
          return;
        }

        const lado = Math.min(img.width, img.height);
        const sx = (img.width - lado) / 2;
        const sy = (img.height - lado) / 2;

        ctx.drawImage(img, sx, sy, lado, lado, 0, 0, tamanho, tamanho);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = String(leitor.result);
    };
    leitor.readAsDataURL(ficheiro);
  });
}

interface SeletorFotoPerfilEncarregadoProps {
  fotoInicial?: string | null;
  iniciais: string;
  nomeCompleto: string;
  tamanho?: "md" | "lg";
  /**
   * "direto" grava imediatamente via Server Action (página de visualização).
   * "formulario" apenas devolve a nova foto ao formulário pai.
   */
  modo?: "direto" | "formulario";
  aoAlterar?: (fotoUrl: string | null) => void;
}

export function SeletorFotoPerfilEncarregado({
  fotoInicial = null,
  iniciais,
  nomeCompleto,
  tamanho = "lg",
  modo = "direto",
  aoAlterar,
}: SeletorFotoPerfilEncarregadoProps) {
  const router = useRouter();
  const inputRef = React.useRef<HTMLInputElement>(null);

  const [foto, setFoto] = React.useState<string | null>(fotoInicial);
  const [aGuardar, setAGuardar] = React.useState(false);
  const [erro, setErro] = React.useState<string | null>(null);

  React.useEffect(() => {
    setFoto(fotoInicial);
  }, [fotoInicial]);

  async function aoEscolherFicheiro(e: React.ChangeEvent<HTMLInputElement>) {
    const ficheiro = e.target.files?.[0];
    e.target.value = "";
    if (!ficheiro) return;

    if (!ficheiro.type.startsWith("image/")) {
      setErro("Selecione uma imagem (JPG, PNG ou WebP).");
      return;
    }

    setErro(null);
    setAGuardar(true);

    try {
      const dataUrl = await comprimirImagemParaAvatar(ficheiro);

      if (modo === "direto") {
        const res = await acaoAtualizarFotoEncarregado(dataUrl);
        if (!res.sucesso) {
          setErro(res.mensagem);
        } else {
          setFoto(dataUrl);
          aoAlterar?.(dataUrl);
          router.refresh();
        }
      } else {
        setFoto(dataUrl);
        aoAlterar?.(dataUrl);
      }
    } catch (err) {
      setErro(
        err instanceof Error
          ? err.message
          : "Não foi possível carregar a foto.",
      );
    } finally {
      setAGuardar(false);
    }
  }

  async function removerFoto() {
    setErro(null);
    if (modo === "direto") {
      setAGuardar(true);
      try {
        const res = await acaoAtualizarFotoEncarregado(null);
        if (!res.sucesso) {
          setErro(res.mensagem);
        } else {
          setFoto(null);
          aoAlterar?.(null);
          router.refresh();
        }
      } finally {
        setAGuardar(false);
      }
    } else {
      setFoto(null);
      aoAlterar?.(null);
    }
  }

  const dimensoes = tamanho === "lg" ? "h-20 w-20 text-2xl" : "h-16 w-16 text-xl";

  return (
    <div className="flex flex-col items-start gap-2 shrink-0">
      <div className="relative">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={aGuardar}
          aria-label="Alterar foto de perfil"
          className={`group relative flex ${dimensoes} shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-slate-200 bg-[#FF2D75] font-semibold tracking-wide text-white transition-opacity focus:outline-none focus:ring-2 focus:ring-[#FF2D75] dark:border-slate-700`}
        >
          {foto ? (
            <img
              src={foto}
              alt={nomeCompleto}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{iniciais}</span>
          )}

          <span className="absolute inset-0 flex items-center justify-center bg-[#0A192F]/50 opacity-0 transition-opacity group-hover:opacity-100">
            {aGuardar ? (
              <Loader2 className="h-5 w-5 animate-spin text-white" />
            ) : (
              <Camera className="h-5 w-5 text-white" />
            )}
          </span>
        </button>

        {/* Botão de câmara visível no canto */}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={aGuardar}
          title="Alterar foto de perfil"
          className="absolute -bottom-0.5 -right-0.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#0A192F] text-white shadow-xs transition-colors hover:bg-[#FF2D75] dark:border-[#07182E]"
        >
          {aGuardar ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Camera className="h-3.5 w-3.5" />
          )}
        </button>

        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={aoEscolherFicheiro}
          className="hidden"
        />
      </div>

      {modo === "formulario" && (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={aGuardar}
            className="text-[11px] font-semibold text-[#FF2D75] hover:underline"
          >
            {foto ? "Trocar foto" : "Adicionar foto"}
          </button>
          {foto && (
            <button
              type="button"
              onClick={removerFoto}
              disabled={aGuardar}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-[#FF2D75] dark:text-slate-400"
            >
              <Trash2 className="h-3 w-3" />
              Remover
            </button>
          )}
        </div>
      )}

      {erro && (
        <p className="max-w-[180px] text-[11px] font-medium text-[#FF2D75]">
          {erro}
        </p>
      )}
    </div>
  );
}
