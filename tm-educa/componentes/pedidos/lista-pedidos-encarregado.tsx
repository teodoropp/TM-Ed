"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { EstadoPedido } from "@prisma/client";
import { obterDetalheEstadoPedido } from "@/regras/maquina-estados-pedido";
import { formatarKz } from "@/regras/calculo-preco";
import { Badge } from "@/componentes/ui/badge";
import { cn } from "@/lib/utils";

export interface LinhaPedidoEncarregado {
  id: string;
  estado: EstadoPedido;
  disciplina: string;
  disciplinasAdicionais: string | null;
  anoEscolar: string;
  aluno: string;
  modalidade: string;
  municipio: string | null;
  horarioPreferencial: string;
  duracaoMinutos: number;
  frequenciaSemanal: number;
  estimativaMensalKz: number;
  explicador: string | null;
}

/**
 * Lista dos pedidos do encarregado: contadores por estado que filtram a tabela.
 * Os estados vêm dos próprios pedidos, por isso a lista acompanha a máquina de estados.
 */
export function ListaPedidosEncarregado({ pedidos }: { pedidos: LinhaPedidoEncarregado[] }) {
  const router = useRouter();
  const [filtro, setFiltro] = React.useState<string>("");

  const comEstado = React.useMemo(
    () =>
      pedidos.map((pedido) => ({
        ...pedido,
        detalhe: obterDetalheEstadoPedido(pedido.estado),
      })),
    [pedidos]
  );

  /** Um contador por rótulo de estado presente, pela ordem em que aparece. */
  const contadores = React.useMemo(() => {
    const mapa = new Map<string, number>();
    for (const pedido of comEstado) {
      mapa.set(pedido.detalhe.rotulo, (mapa.get(pedido.detalhe.rotulo) ?? 0) + 1);
    }
    return [{ rotulo: "Todos", total: comEstado.length, chave: "" }].concat(
      Array.from(mapa, ([rotulo, total]) => ({ rotulo, total, chave: rotulo }))
    );
  }, [comEstado]);

  const visiveis = React.useMemo(
    () => (filtro ? comEstado.filter((p) => p.detalhe.rotulo === filtro) : comEstado),
    [comEstado, filtro]
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-5">
        {contadores.slice(0, 4).map((contador) => {
          const activo = filtro === contador.chave;
          return (
            <button
              key={contador.rotulo}
              type="button"
              onClick={() => setFiltro(contador.chave)}
              aria-pressed={activo}
              className={cn(
                "rounded-[12px] border bg-white px-4 py-3 text-left transition-colors lg:rounded-[5px] lg:px-5 lg:py-4 dark:bg-slate-900 dark:lg:bg-[#07182E]",
                activo
                  ? "border-[#FF2D75] ring-1 ring-[#FF2D75]/25"
                  : "border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
              )}
            >
              <span className="block text-xl font-semibold leading-6 tabular-nums text-slate-900 lg:text-2xl lg:leading-7 dark:text-white">
                {contador.total}
              </span>
              <span className="block truncate text-[11px] text-slate-500 lg:text-xs dark:text-slate-400">
                {contador.rotulo}
              </span>
            </button>
          );
        })}
      </div>

      {/* TELEMÓVEL: UM PEDIDO POR CARTÃO */}
      <div className="space-y-2.5 lg:hidden">
        {visiveis.length === 0 ? (
          <div className="rounded-[12px] border border-slate-200 bg-white px-6 py-10 text-center text-[12px] text-slate-500 dark:border-slate-800 dark:bg-[#07182E] dark:text-slate-400">
            Nenhum pedido neste estado.
          </div>
        ) : (
          visiveis.map((pedido) => (
            <Link
              key={pedido.id}
              href={`/portal-encarregado/pedidos/${pedido.id}`}
              className="block rounded-[12px] border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#07182E]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-slate-900 dark:text-white">
                    {pedido.disciplina} · {pedido.anoEscolar}
                  </p>
                  <p className="mt-0.5 truncate text-[11.5px] text-slate-400">
                    {pedido.aluno}
                    {pedido.explicador && ` · ${pedido.explicador}`}
                  </p>
                </div>
                <Badge
                  variante={pedido.detalhe.variante}
                  className="shrink-0 rounded-[7px] px-2 py-0.5 text-[10.5px] font-semibold"
                >
                  {pedido.detalhe.rotulo}
                </Badge>
              </div>

              {pedido.disciplinasAdicionais && (
                <p className="mt-1.5 truncate text-[11px] text-amber-600 dark:text-amber-400">
                  + {pedido.disciplinasAdicionais}
                </p>
              )}

              <div className="mt-3 flex items-end justify-between gap-3 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                <div className="min-w-0">
                  <p className="truncate text-[11.5px] text-slate-600 dark:text-slate-300">
                    {pedido.modalidade}
                    {pedido.municipio ? ` · ${pedido.municipio}` : ""}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">
                    {pedido.horarioPreferencial} · {pedido.duracaoMinutos} min ·{" "}
                    {pedido.frequenciaSemanal}x/semana
                  </p>
                </div>
                <p className="shrink-0 text-[14px] font-semibold tabular-nums text-slate-900 dark:text-white">
                  {formatarKz(pedido.estimativaMensalKz)}
                </p>
              </div>
            </Link>
          ))
        )}
      </div>

      <div className="hidden overflow-hidden rounded-[5px] border border-slate-200 bg-white lg:block dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-xs">
            <thead className="text-left text-slate-500 dark:text-slate-400">
              <tr className="border-b border-slate-100 dark:border-slate-800">
                {["Pedido", "Modalidade", "Horário", "Mensalidade", "Estado"].map((coluna) => (
                  <th key={coluna} className="px-5 py-2.5 font-medium">
                    {coluna}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visiveis.map((pedido) => (
                <tr
                  key={pedido.id}
                  onClick={() => router.push(`/portal-encarregado/pedidos/${pedido.id}`)}
                  className="cursor-pointer border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40"
                >
                  <td className="px-5 py-3">
                    <Link
                      href={`/portal-encarregado/pedidos/${pedido.id}`}
                      className="block text-[13px] font-medium text-slate-900 hover:text-[#FF2D75] dark:text-white"
                    >
                      {pedido.disciplina} · {pedido.anoEscolar}
                    </Link>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {pedido.aluno}
                      {pedido.explicador && <span className="text-slate-400"> · {pedido.explicador}</span>}
                      {pedido.disciplinasAdicionais && (
                        <span className="text-amber-600 dark:text-amber-400"> · + {pedido.disciplinasAdicionais}</span>
                      )}
                    </p>
                  </td>
                  <td className="px-5 py-3 text-slate-600 dark:text-slate-300">
                    {pedido.modalidade}
                    {pedido.municipio ? ` · ${pedido.municipio}` : ""}
                  </td>
                  <td className="px-5 py-3 text-slate-600 tabular-nums dark:text-slate-300">
                    {pedido.horarioPreferencial}
                    <span className="block text-[11px] text-slate-400">
                      {pedido.duracaoMinutos} min · {pedido.frequenciaSemanal}x/semana
                    </span>
                  </td>
                  <td className="px-5 py-3 font-medium tabular-nums text-slate-800 dark:text-slate-200">
                    {formatarKz(pedido.estimativaMensalKz)}
                  </td>
                  <td className="px-5 py-3">
                    <Badge variante={pedido.detalhe.variante} className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                      {pedido.detalhe.rotulo}
                    </Badge>
                  </td>
                </tr>
              ))}

              {visiveis.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                    Nenhum pedido neste estado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
