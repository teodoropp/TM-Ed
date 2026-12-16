"use client";

import React, { useState, useMemo } from "react";
import { formatarKz, calcularEstimativaDetalhada } from "@/regras/calculo-preco";
import { Calculator, CheckCircle2, Clock, Calendar, Award, Users } from "lucide-react";

export interface ItemAnoComPrecos {
  id: string;
  nome: string;
  ciclo: {
    nome: string;
  };
  precos: {
    duracaoMinutos: number;
    precoPorAulaKz: number;
  }[];
}

interface PropsSimuladorPrecos {
  dadosAnos: ItemAnoComPrecos[];
  mostrarAvisoOficial?: boolean;
}

function formatarDuracao(minutos: number) {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (horas > 0 && resto > 0) return `${horas}h ${resto}min`;
  if (horas > 0) return `${horas}h`;
  return `${resto}min`;
}

export function SimuladorPrecos({ dadosAnos, mostrarAvisoOficial = true }: PropsSimuladorPrecos) {
  const primeiroAno = dadosAnos[0];
  const [anoSelecionadoId, setAnoSelecionadoId] = useState<string>(primeiroAno?.id || "");
  const [duracaoSelecionada, setDuracaoSelecionada] = useState<number>(60);
  const [frequenciaSemanal, setFrequenciaSemanal] = useState<number>(3);
  const [quantidadeAlunos, setQuantidadeAlunos] = useState<number>(1);

  const anoAtual = useMemo(() => {
    return dadosAnos.find((a) => a.id === anoSelecionadoId) || primeiroAno;
  }, [dadosAnos, anoSelecionadoId, primeiroAno]);

  const precoAulaUnitario = useMemo(() => {
    if (!anoAtual) return 0;
    const itemPreco = anoAtual.precos.find((p) => p.duracaoMinutos === duracaoSelecionada);
    return itemPreco ? itemPreco.precoPorAulaKz : 0;
  }, [anoAtual, duracaoSelecionada]);

  const estimativa = useMemo(() => {
    return calcularEstimativaDetalhada(precoAulaUnitario, frequenciaSemanal, quantidadeAlunos);
  }, [precoAulaUnitario, frequenciaSemanal, quantidadeAlunos]);

  return (
    <div className="space-y-5">
      {/* Cabeçalho solto e limpo */}
      <div className="space-y-1 px-0.5">
        <div className="flex items-center gap-2">
          <Calculator className="h-5 w-5 shrink-0 text-[#FF2D75]" />
          <h3 className="text-lg font-bold tracking-tight text-black dark:text-white">
            Simulador Oficial de Investimento Escolar
          </h3>
        </div>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          Calcule com precisão o valor mensal do acompanhamento personalizado para o seu filho.
        </p>
      </div>

      {/* Controlos em cartões soltos */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-4">
        {/* 1. Ano Escolar */}
        <div className="rounded-[10px] border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
          <label className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-black dark:text-slate-200">
            <Award className="h-4 w-4 text-[#FF2D75]" />
            Ano Escolar / Nível
          </label>
          <select
            value={anoSelecionadoId}
            onChange={(e) => setAnoSelecionadoId(e.target.value)}
            className="w-full rounded-[6px] border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-black transition-colors focus:border-[#FF2D75] focus:outline-none dark:border-slate-700 dark:bg-[#0A192F] dark:text-white"
          >
            {dadosAnos.map((ano) => (
              <option key={ano.id} value={ano.id}>
                {ano.nome} ({ano.ciclo.nome})
              </option>
            ))}
          </select>
        </div>

        {/* 2. Duração da Sessão */}
        <div className="rounded-[10px] border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
          <label className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-black dark:text-slate-200">
            <Clock className="h-4 w-4 text-[#FF2D75]" />
            Duração da Aula
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { min: 60, rotulo: "1h" },
              { min: 90, rotulo: "1h 30min" },
              { min: 120, rotulo: "2h" },
            ].map((item) => (
              <button
                key={item.min}
                type="button"
                onClick={() => setDuracaoSelecionada(item.min)}
                className={`rounded-[6px] border px-2 py-2.5 text-center text-xs font-semibold whitespace-nowrap transition-colors ${
                  duracaoSelecionada === item.min
                    ? "border-[#FF2D75] bg-[#FF2D75] text-white"
                    : "border-slate-300 bg-white text-black hover:border-[#FF2D75]/60 dark:border-slate-700 dark:bg-[#0A192F] dark:text-slate-200"
                }`}
              >
                {item.rotulo}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Dias Úteis por Semana */}
        <div className="rounded-[10px] border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
          <label className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-black dark:text-slate-200">
            <Calendar className="h-4 w-4 text-[#FF2D75]" />
            Dias Úteis por Semana
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[2, 3, 4].map((freq) => (
              <button
                key={freq}
                type="button"
                onClick={() => setFrequenciaSemanal(freq)}
                className={`rounded-[6px] border py-2.5 text-center text-xs font-bold transition-colors ${
                  frequenciaSemanal === freq
                    ? "border-[#FF2D75] bg-[#FF2D75] text-white"
                    : "border-slate-300 bg-white text-black hover:border-[#FF2D75]/60 dark:border-slate-700 dark:bg-[#0A192F] dark:text-slate-200"
                }`}
              >
                {freq}x
              </button>
            ))}
          </div>
        </div>

        {/* 4. Número de Filhos */}
        <div className="rounded-[10px] border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
          <label className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-black dark:text-slate-200">
            <Users className="h-4 w-4 text-[#FF2D75]" />
            N.º de Filhos
          </label>
          <select
            value={quantidadeAlunos}
            onChange={(e) => setQuantidadeAlunos(Number(e.target.value))}
            className="w-full rounded-[6px] border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-black transition-colors focus:border-[#FF2D75] focus:outline-none dark:border-slate-700 dark:bg-[#0A192F] dark:text-white"
          >
            <option value={1}>1 Filho</option>
            <option value={2}>2 Filhos</option>
            <option value={3}>3 Filhos</option>
            <option value={4}>4 Filhos</option>
          </select>
        </div>
      </div>

      {/* Painel de Resultados em 3 cartões soltos */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        <div className="rounded-[10px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
          <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Preço Oficial Unitário
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-black dark:text-white">
            {formatarKz(precoAulaUnitario)}
            <span className="ml-1.5 text-xs font-normal text-slate-500">/ aula</span>
          </p>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
            {formatarDuracao(duracaoSelecionada)} de tutoria dedicada
          </p>
        </div>

        <div className="rounded-[10px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
          <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Volume Mensal Estimado
          </span>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#0A192F] dark:text-white">
            {estimativa.totalAulasEstimadasMes} Aulas
          </p>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
            {frequenciaSemanal} dias úteis/semana × 4 semanas
          </p>
        </div>

        <div className="rounded-[10px] border border-white/10 border-l-[3px] border-l-[#FF2D75] bg-gradient-to-br from-[#0A192F] via-[#0B1E38] to-[#071426] p-5 text-white shadow-sm">
          <span className="text-[10.5px] font-bold uppercase tracking-widest text-[#FF6E9C]">
            Estimativa Mensal Total
          </span>
          <p className="mt-2 text-3xl font-bold leading-none tabular-nums text-white">
            {formatarKz(estimativa.totalEstimadoMensalKz)}
          </p>
          <p className="mt-2 text-xs text-slate-300">
            {estimativa.avisoEstimativa}
          </p>
        </div>
      </div>

      {mostrarAvisoOficial && (
        <div className="flex items-start gap-2 px-1 text-xs text-slate-600 dark:text-slate-400">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF2D75]" />
          <span>
            Valores regulamentados pela tabela oficial TM-Educa. Sem custos ocultos nem taxas de matrícula adicionais.
          </span>
        </div>
      )}
    </div>
  );
}
