"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2, TriangleAlert, X, Loader2 } from "lucide-react";
import { acaoRemoverAluno } from "@/modulos/alunos/acoes";

interface BotaoRemoverAlunoProps {
  alunoId: string;
  nomeAluno: string;
}

export function BotaoRemoverAluno({
  alunoId,
  nomeAluno,
}: BotaoRemoverAlunoProps) {
  const router = useRouter();
  const [modalAberto, setModalAberto] = React.useState(false);
  const [carregando, setCarregando] = React.useState(false);
  const [erro, setErro] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!modalAberto) return;
    function aoEsc(e: KeyboardEvent) {
      if (e.key === "Escape" && !carregando) {
        setModalAberto(false);
      }
    }
    document.addEventListener("keydown", aoEsc);
    return () => document.removeEventListener("keydown", aoEsc);
  }, [modalAberto, carregando]);

  async function confirmarRemocao() {
    setCarregando(true);
    setErro(null);

    try {
      const res = await acaoRemoverAluno(alunoId);
      if (!res.sucesso) {
        setErro(res.mensagem || "Não foi possível apagar este aluno.");
        setCarregando(false);
        return;
      }

      setModalAberto(false);
      router.push("/portal-encarregado/alunos");
      router.refresh();
    } catch {
      setErro("Ocorreu um erro inesperado ao apagar o aluno. Tente novamente.");
      setCarregando(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setErro(null);
          setModalAberto(true);
        }}
        className="inline-flex h-9 items-center gap-1.5 rounded-[5px] border border-[#FF2D75] bg-transparent px-4 text-xs font-medium text-[#FF2D75] dark:text-white transition-all duration-500 ease-in-out hover:bg-[#FF2D75] hover:text-white cursor-pointer"
      >
        <Trash2 className="h-3.5 w-3.5" />
        Remover
      </button>

      {modalAberto && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-[2px]"
            onClick={() => !carregando && setModalAberto(false)}
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-modal-remover-aluno"
            className="relative z-[101] w-full max-w-md overflow-hidden rounded-[5px] border border-slate-300 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#07182E]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <TriangleAlert className="h-5 w-5 shrink-0 text-[#FF2D75]" />
                <h3
                  id="titulo-modal-remover-aluno"
                  className="text-base font-semibold text-black dark:text-white"
                >
                  Apagar aluno?
                </h3>
              </div>

              <button
                type="button"
                disabled={carregando}
                onClick={() => setModalAberto(false)}
                aria-label="Fechar modal"
                className="rounded-[4px] p-1 text-neutral-700 hover:bg-slate-100 hover:text-black dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <p className="text-xs leading-relaxed text-neutral-800 dark:text-slate-300">
                Tem a certeza de que quer mesmo apagar o aluno{" "}
                <strong className="text-black dark:text-white">
                  {nomeAluno}
                </strong>
                ? O perfil será removido da sua lista e esta ação não pode ser
                desfeita.
              </p>

              {erro && (
                <div className="rounded-[5px] border border-[#FF2D75] bg-[#FF2D75]/10 p-3 text-xs font-medium text-black dark:text-rose-200">
                  {erro}
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
              <button
                type="button"
                disabled={carregando}
                onClick={() => setModalAberto(false)}
                className="inline-flex h-9 items-center justify-center rounded-[5px] border border-slate-300 bg-white px-4 text-xs font-medium text-black transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-transparent dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancelar
              </button>

              <button
                type="button"
                disabled={carregando}
                onClick={confirmarRemocao}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[5px] border border-[#FF2D75] bg-[#FF2D75] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#e11d62] disabled:opacity-60 cursor-pointer"
              >
                {carregando ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    A apagar...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" />
                    Sim, apagar aluno
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
