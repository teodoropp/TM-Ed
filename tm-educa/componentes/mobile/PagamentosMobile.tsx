/** @format */

"use client";

import * as React from "react";
import { ModalFaturaOficialPDF } from "@/componentes/financeiro/ModalFaturaOficialPDF";
import { ModalSubmeterComprovativo } from "@/componentes/financeiro/ModalSubmeterComprovativo";
import {
  CabecalhoMovel,
  CARTAO_MOVEL,
  ChipMovel,
  ResumoMovel,
  SeccaoMovel,
  SegmentadoMovel,
  VazioMovel,
  type TomChip,
} from "@/componentes/mobile/primitivas";
import { cn } from "@/lib/utils";
import { Check, Copy, FileText, Landmark, Wallet } from "lucide-react";

export interface FaturaMovel {
  id: string;
  numeroFatura: string;
  mesReferencia: string;
  estado: string;
  valorKz: number;
  dataVencimento: Date | string;
  dataPagamento: Date | string | null;
  referenciaBancaria: string | null;
  alunoNome?: string;
  disciplinaNome?: string;
}

export interface ContaBancariaMovel {
  banco: string;
  sigla: string;
  iban: string;
  numeroConta?: string;
  titular: string;
}

interface PagamentosMobileProps {
  porLiquidar: FaturaMovel[];
  liquidadas: FaturaMovel[];
  totalPendente: number;
  totalPago: number;
  emAtraso: number;
  emConferencia: number;
  clienteNome: string;
  clienteBi: string | null;
  contas: ContaBancariaMovel[];
}

function formatarKwanzas(valor: number) {
  return `${valor.toLocaleString("pt-PT")} Kz`;
}

function formatarData(valor: Date | string) {
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(valor));
}

function diasAte(data: Date | string) {
  return Math.ceil((new Date(data).getTime() - Date.now()) / 86_400_000);
}

function rotuloEstado(estado: string) {
  if (estado === "Pago") return "Pago";
  if (estado === "EmAnalise") return "Em análise";
  if (estado === "Falhado") return "Rejeitado";
  return "Pendente";
}

function tomEstado(estado: string, atrasada: boolean): TomChip {
  if (estado === "Pago") return "verde";
  if (estado === "EmAnalise") return "ambar";
  if (estado === "Falhado") return "perigo";
  return atrasada ? "perigo" : "rosa";
}

function CartaoFatura({
  fatura,
  clienteNome,
  clienteBi,
}: {
  fatura: FaturaMovel;
  clienteNome: string;
  clienteBi: string | null;
}) {
  const dias = diasAte(fatura.dataVencimento);
  const paga = fatura.estado === "Pago";
  const atrasada = !paga && fatura.estado !== "EmAnalise" && dias < 0;

  const prazo = paga
    ? fatura.dataPagamento
      ? `Pago a ${formatarData(fatura.dataPagamento)}`
      : "Liquidado"
    : fatura.estado === "EmAnalise"
      ? "Comprovativo em conferência"
      : dias < 0
        ? `Venceu a ${formatarData(fatura.dataVencimento)} · ${Math.abs(dias)} ${
            Math.abs(dias) === 1 ? "dia" : "dias"
          } de atraso`
        : dias === 0
          ? "Vence hoje"
          : `Vence a ${formatarData(fatura.dataVencimento)} · faltam ${dias} ${
              dias === 1 ? "dia" : "dias"
            }`;

  return (
    <div
      className={cn(
        "mb-2.5 rounded-[12px] border p-3.5",
        atrasada
          ? "border-[#FF2D75]/35 bg-[#FF2D75]/[0.03] dark:bg-[#FF2D75]/[0.06]"
          : "border-slate-200 bg-white dark:border-slate-800 dark:bg-[#07182E]",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-mono text-[12px] font-semibold text-slate-900 dark:text-white">
            {fatura.numeroFatura}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">{fatura.mesReferencia}</p>
        </div>
        <ChipMovel tom={tomEstado(fatura.estado, atrasada)}>
          {rotuloEstado(fatura.estado)}
        </ChipMovel>
      </div>

      <div className="mt-2.5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          {fatura.alunoNome && (
            <p className="truncate text-[12px] text-slate-700 dark:text-slate-200">
              {fatura.alunoNome}
              {fatura.disciplinaNome && (
                <span className="text-slate-400"> · {fatura.disciplinaNome}</span>
              )}
            </p>
          )}
          <p className="mt-0.5 text-[11px] text-slate-400">{prazo}</p>
          {paga && fatura.referenciaBancaria && (
            <p className="mt-0.5 font-mono text-[10.5px] text-slate-400">
              {fatura.referenciaBancaria}
            </p>
          )}
        </div>
        <p className="shrink-0 text-[17px] font-semibold leading-none tabular-nums text-slate-900 dark:text-white">
          {formatarKwanzas(fatura.valorKz)}
        </p>
      </div>

      <div className="mt-3 flex items-center gap-2 [&>*]:min-w-0 [&>*]:flex-1">
        <ModalFaturaOficialPDF
          cobrancaId={fatura.id}
          numeroFatura={fatura.numeroFatura}
          clienteNome={clienteNome}
          clienteBi={clienteBi}
          alunoNome={fatura.alunoNome}
          disciplinaNome={fatura.disciplinaNome}
          mesReferencia={fatura.mesReferencia}
          valorKz={fatura.valorKz}
          estado={fatura.estado}
          dataVencimento={paga ? undefined : fatura.dataVencimento}
          dataPagamento={paga ? fatura.dataPagamento : undefined}
          referenciaBancaria={paga ? fatura.referenciaBancaria : undefined}
        />

        {!paga &&
          (fatura.estado === "Pendente" || fatura.estado === "Falhado" ? (
            <ModalSubmeterComprovativo
              cobrancaId={fatura.id}
              numeroFatura={fatura.numeroFatura}
              valorKz={fatura.valorKz}
              mesReferencia={fatura.mesReferencia}
            />
          ) : (
            <ChipMovel tom="ambar" className="h-10 justify-center">
              Em conferência
            </ChipMovel>
          ))}
      </div>
    </div>
  );
}

function LinhaBanco({ conta }: { conta: ContaBancariaMovel }) {
  const [copiado, setCopiado] = React.useState(false);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(conta.iban.replace(/\s/g, ""));
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      /* sem acesso à área de transferência: o IBAN continua selecionável */
    }
  };

  return (
    <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 last:border-b-0 dark:border-slate-800">
      <div className="min-w-0 flex-1">
        <p className="text-[12.5px] font-semibold text-slate-900 dark:text-white">{conta.sigla}</p>
        <p className="mt-0.5 select-all break-all font-mono text-[11px] text-slate-500 dark:text-slate-400">
          {conta.iban}
        </p>
        {conta.numeroConta && (
          <p className="mt-0.5 select-all break-all font-mono text-[10.5px] text-slate-400">
            {conta.numeroConta}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={copiar}
        aria-label={`Copiar IBAN do ${conta.sigla}`}
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border transition-colors",
          copiado
            ? "border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-900/60 dark:bg-emerald-950/40"
            : "border-slate-200 text-slate-500 active:bg-slate-50 dark:border-slate-700 dark:text-slate-300",
        )}
      >
        {copiado ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function PagamentosMobile({
  porLiquidar,
  liquidadas,
  totalPendente,
  totalPago,
  emAtraso,
  emConferencia,
  clienteNome,
  clienteBi,
  contas,
}: PagamentosMobileProps) {
  const [aba, setAba] = React.useState<"abertas" | "pagas">(
    porLiquidar.length > 0 ? "abertas" : "pagas",
  );

  const legenda = [
    `${porLiquidar.length} ${porLiquidar.length === 1 ? "fatura" : "faturas"}`,
    emAtraso > 0 ? `${emAtraso} em atraso` : null,
    emConferencia > 0 ? `${emConferencia} em conferência` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const lista = aba === "abertas" ? porLiquidar : liquidadas;

  return (
    <div>
      <CabecalhoMovel
        titulo="Pagamentos"
        descricao="Faturas dos seus filhos, transferências e comprovativos."
      />

      <div className="sticky top-14 z-10 -mx-4 bg-slate-50 px-4 pb-2.5 pt-1 dark:bg-[#050C18]">
        <ResumoMovel
          rotulo="Em dívida"
          valor={formatarKwanzas(totalPendente)}
          legenda={porLiquidar.length > 0 ? legenda : "Não tem faturas em aberto"}
          lado={{ rotulo: "Já liquidado", valor: formatarKwanzas(totalPago) }}
        />
      </div>

      <SegmentadoMovel
        className="mb-3"
        activo={aba}
        aoEscolher={(id) => setAba(id as "abertas" | "pagas")}
        opcoes={[
          { id: "abertas", rotulo: "Por liquidar", contador: porLiquidar.length },
          { id: "pagas", rotulo: "Pagas", contador: liquidadas.length },
        ]}
      />

      {lista.length === 0 ? (
        <div className={CARTAO_MOVEL}>
          <VazioMovel
            icone={aba === "abertas" ? Wallet : FileText}
            titulo={aba === "abertas" ? "Está tudo em dia" : "Ainda não há faturas pagas"}
            descricao={
              aba === "abertas"
                ? "Os avisos de cobrança são gerados mensalmente para os acompanhamentos ativos."
                : "Assim que liquidar uma fatura, ela fica registada aqui com o comprovativo."
            }
          />
        </div>
      ) : (
        lista.map((fatura) => (
          <CartaoFatura
            key={fatura.id}
            fatura={fatura}
            clienteNome={clienteNome}
            clienteBi={clienteBi}
          />
        ))
      )}

      <SeccaoMovel titulo="Como pagar" />
      <div className={CARTAO_MOVEL}>
        <p className="border-b border-slate-100 px-4 py-3 text-[11.5px] leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
          Transfira para uma destas contas e anexe o comprovativo na fatura. A conferência é feita
          pela TM-Educa.
        </p>
        {contas.map((conta) => (
          <LinhaBanco key={conta.sigla} conta={conta} />
        ))}
        <p className="flex items-center gap-2 border-t border-slate-100 px-4 py-2.5 text-[11px] text-slate-400 dark:border-slate-800">
          <Landmark className="h-3.5 w-3.5" />
          Titular: {contas[0]?.titular}
        </p>
      </div>
    </div>
  );
}
