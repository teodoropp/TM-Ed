export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { obterUtilizadorAutenticado } from "@/modulos/autenticacao/consultas";
import { obterCobrancasEncarregado } from "@/modulos/financeiro/consultas";
import { CONTAS_BANCARIAS_TM_EDUCA } from "@/regras/calculo-financeiro";
import { ModalSubmeterComprovativo } from "@/componentes/financeiro/ModalSubmeterComprovativo";
import { ModalFaturaOficialPDF } from "@/componentes/financeiro/ModalFaturaOficialPDF";
import { CabecalhoPaginaPais } from "@/componentes/encarregados/CabecalhoPaginaPais";
import {
  PagamentosMobile,
  type FaturaMovel,
} from "@/componentes/mobile/PagamentosMobile";
import { CreditCard, Clock3, Landmark, FileText, CheckCheck } from "lucide-react";

export const metadata = {
  title: "Pagamentos e Faturas | Portal dos Pais TM-Educa",
};

const AZULEJO =
  "flex min-w-0 flex-col overflow-hidden rounded-[5px] border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900";
const CABECALHO =
  "flex h-[52px] shrink-0 items-center gap-3 border-b border-slate-100 px-5 dark:border-slate-800";
const BADGE =
  "flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400";
const TITULO = "truncate text-[13.5px] font-semibold text-slate-900 dark:text-white";
const ROTULO = "text-[10.5px] font-semibold uppercase tracking-wider text-slate-400";
const CELULA_TITULO =
  "border-b border-slate-100 px-4 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800";

const CHIP = "inline-flex shrink-0 items-center rounded-[5px] border px-2 py-0.5 text-[11px] font-semibold";
const CHIP_NEUTRO =
  "border-slate-200 bg-slate-50/60 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";
const CHIP_VERDE =
  "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300";
const CHIP_ESPERA =
  "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300";
const CHIP_MAU =
  "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300";
const CHIP_ROSA = "border-[#FF2D75]/30 bg-[#FF2D75]/[0.06] text-[#FF2D75]";

function formatarKwanzas(valor: number) {
  return `${valor.toLocaleString("pt-PT")} Kz`;
}

function formatarDataCurta(valor: Date | string) {
  return new Intl.DateTimeFormat("pt-PT", { day: "2-digit", month: "short", year: "numeric" }).format(
    new Date(valor),
  );
}

function diasAteVencimento(dataVencimento: Date | string, agora: Date) {
  const vencimento = new Date(dataVencimento);
  const umDia = 1000 * 60 * 60 * 24;
  return Math.ceil((vencimento.getTime() - agora.getTime()) / umDia);
}

function classeEstado(estado: string, emAtraso: boolean) {
  if (estado === "Pago") return CHIP_VERDE;
  if (estado === "EmAnalise") return CHIP_ESPERA;
  if (estado === "Falhado") return CHIP_MAU;
  if (estado === "Pendente") return emAtraso ? CHIP_MAU : CHIP_ROSA;
  return CHIP_NEUTRO;
}

function rotuloEstado(estado: string) {
  if (estado === "Pago") return "Pago";
  if (estado === "EmAnalise") return "Em análise";
  if (estado === "Falhado") return "Rejeitado";
  if (estado === "Pendente") return "Pendente";
  return estado;
}

function legendaPrazo(dias: number, estado: string) {
  if (estado === "EmAnalise") return "Comprovativo em conferência";
  if (dias < 0) return `${Math.abs(dias)} ${Math.abs(dias) === 1 ? "dia" : "dias"} de atraso`;
  if (dias === 0) return "Vence hoje";
  return `Faltam ${dias} ${dias === 1 ? "dia" : "dias"}`;
}

export default async function PaginaPagamentosEncarregado() {
  const utilizador = await obterUtilizadorAutenticado();
  if (
    !utilizador ||
    utilizador.funcao !== "ENCARREGADO" ||
    !utilizador.perfilEncarregado
  ) {
    redirect("/entrar?callbackUrl=/portal-encarregado/pagamentos");
  }

  const perfilEncarregado = utilizador.perfilEncarregado;
  const cobrancas = await obterCobrancasEncarregado(perfilEncarregado.id);
  const agora = new Date();

  const porLiquidar = cobrancas
    .filter((c) => c.estado === "Pendente" || c.estado === "EmAnalise" || c.estado === "Falhado")
    .sort((a, b) => new Date(a.dataVencimento).getTime() - new Date(b.dataVencimento).getTime());

  const liquidadas = cobrancas.filter((c) => c.estado === "Pago");

  const totalPendente = porLiquidar.reduce((acc, c) => acc + c.valorKz, 0);
  const totalPago = liquidadas.reduce((acc, c) => acc + c.valorKz, 0);

  const emAtraso = porLiquidar.filter(
    (c) => c.estado !== "EmAnalise" && new Date(c.dataVencimento) < agora,
  ).length;
  const emConferencia = porLiquidar.filter((c) => c.estado === "EmAnalise").length;

  const proxima = porLiquidar[0];
  const diasProxima = proxima ? diasAteVencimento(proxima.dataVencimento, agora) : 0;
  const acompProxima = proxima?.contrato.acompanhamentos[0];

  const detalhePorLiquidar = [
    `${porLiquidar.length} ${porLiquidar.length === 1 ? "fatura" : "faturas"} em aberto`,
    emAtraso > 0 ? `${emAtraso} em atraso` : null,
    emConferencia > 0 ? `${emConferencia} em conferência` : null,
  ]
    .filter(Boolean)
    .join(", ");

  const paraMovel = (cobranca: (typeof cobrancas)[number]): FaturaMovel => {
    const acomp = cobranca.contrato.acompanhamentos[0];
    return {
      id: cobranca.id,
      numeroFatura: cobranca.numeroFatura,
      mesReferencia: cobranca.mesReferencia,
      estado: cobranca.estado,
      valorKz: cobranca.valorKz,
      dataVencimento: cobranca.dataVencimento,
      dataPagamento: cobranca.dataPagamento,
      referenciaBancaria: cobranca.referenciaBancaria,
      alunoNome: acomp?.aluno.nomeCompleto,
      disciplinaNome: acomp?.disciplina.nome,
    };
  };

  return (
    <div className="container mx-auto max-w-6xl space-y-5 px-0 py-0 lg:px-8 lg:py-8">
      {/* TELEMÓVEL */}
      <div className="lg:hidden">
        <PagamentosMobile
          porLiquidar={porLiquidar.map(paraMovel)}
          liquidadas={liquidadas.map(paraMovel)}
          totalPendente={totalPendente}
          totalPago={totalPago}
          emAtraso={emAtraso}
          emConferencia={emConferencia}
          clienteNome={utilizador.nomeCompleto}
          clienteBi={perfilEncarregado.nif}
          contas={CONTAS_BANCARIAS_TM_EDUCA.map((conta) => ({
            banco: conta.banco,
            sigla: conta.sigla,
            iban: conta.iban,
            numeroConta: conta.numeroConta,
            titular: conta.titular,
          }))}
        />
      </div>

      <div className="hidden lg:block">
      <CabecalhoPaginaPais
        titulo="Pagamentos e Mensalidades"
        descricao="Consulte as faturas dos seus filhos, faça as transferências e envie os comprovativos de liquidação."
        icone={CreditCard}
      />
      </div>

      <div className="hidden auto-rows-[minmax(0,auto)] grid-cols-12 gap-5 lg:grid">
        {/* 1 · CONTA CORRENTE (4 × 2) */}
        <div className={`col-span-12 lg:col-span-4 lg:row-span-2 ${AZULEJO}`}>
          <div className={CABECALHO}>
            <span className={BADGE}>
              <CreditCard className="h-[15px] w-[15px]" />
            </span>
            <h2 className={TITULO}>A sua conta corrente</h2>
          </div>

          <div className="flex flex-1 flex-col">
            <div className="border-b border-slate-100 px-5 py-5 text-center dark:border-slate-800">
              <p className={ROTULO}>Em dívida</p>
              <p
                className={`mt-1.5 text-[32px] font-semibold leading-none tracking-tight tabular-nums ${
                  totalPendente > 0 ? "text-[#FF2D75]" : "text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {totalPendente.toLocaleString("pt-PT")}{" "}
                <span className="text-base font-medium">Kz</span>
              </p>
              <p className="mt-2 text-[11.5px] text-slate-400">
                {porLiquidar.length > 0 ? detalhePorLiquidar : "Não tem faturas em aberto"}
              </p>
            </div>

            {proxima && (
              <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                <p className={`${ROTULO} mb-2`}>Próxima a liquidar</p>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[12.5px] font-semibold text-slate-900 dark:text-white">
                      {proxima.numeroFatura}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-slate-400">
                      {proxima.mesReferencia} · {formatarDataCurta(proxima.dataVencimento)}
                    </p>
                    {acompProxima && (
                      <p className="mt-0.5 truncate text-[11.5px] text-slate-400">
                        {acompProxima.aluno.nomeCompleto} · {acompProxima.disciplina.nome}
                      </p>
                    )}
                  </div>
                  <span
                    className={`${CHIP} ${
                      proxima.estado === "EmAnalise"
                        ? CHIP_ESPERA
                        : diasProxima < 0
                        ? CHIP_MAU
                        : CHIP_ROSA
                    }`}
                  >
                    {formatarKwanzas(proxima.valorKz)}
                  </span>
                </div>
                <p className="mt-2 text-[11.5px] text-slate-400">
                  {legendaPrazo(diasProxima, proxima.estado)}
                </p>

                <div className="mt-3">
                  {proxima.estado === "Pendente" || proxima.estado === "Falhado" ? (
                    <ModalSubmeterComprovativo
                      cobrancaId={proxima.id}
                      numeroFatura={proxima.numeroFatura}
                      valorKz={proxima.valorKz}
                      mesReferencia={proxima.mesReferencia}
                    />
                  ) : (
                    <span className={`${CHIP} ${CHIP_ESPERA}`}>Comprovativo em conferência</span>
                  )}
                </div>
              </div>
            )}

            <div className="mt-auto grid grid-cols-2">
              <div className="border-r border-slate-100 px-5 py-3 dark:border-slate-800">
                <p className={ROTULO}>Já liquidado</p>
                <p className="mt-0.5 text-[15px] font-semibold tabular-nums text-slate-900 dark:text-white">
                  {formatarKwanzas(totalPago)}
                </p>
              </div>
              <div className="px-5 py-3">
                <p className={ROTULO}>Faturas pagas</p>
                <p className="mt-0.5 text-[15px] font-semibold tabular-nums text-slate-900 dark:text-white">
                  {liquidadas.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 2 · POR LIQUIDAR (8) */}
        <div className={`col-span-12 lg:col-span-8 ${AZULEJO}`}>
          <div className={CABECALHO}>
            <span className={BADGE}>
              <Clock3 className="h-[15px] w-[15px]" />
            </span>
            <h2 className={TITULO}>Por liquidar</h2>
            <span
              className={`ml-auto ${CHIP} ${porLiquidar.length > 0 ? CHIP_ROSA : CHIP_VERDE}`}
            >
              {porLiquidar.length > 0
                ? `${porLiquidar.length} · ${formatarKwanzas(totalPendente)}`
                : "Tudo em dia"}
            </span>
          </div>

          {porLiquidar.length === 0 ? (
            <div className="flex min-h-[150px] flex-1 flex-col items-center justify-center px-6 py-7 text-center">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
                <CheckCheck className="h-4 w-4" />
              </span>
              <p className="mt-3 text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">
                Está tudo em dia
              </p>
              <p className="mt-1 max-w-[300px] text-[11.5px] leading-relaxed text-slate-400">
                Os avisos de cobrança são gerados mensalmente para os acompanhamentos ativos e aparecem aqui.
              </p>
            </div>
          ) : (
            <div className="hidden sm:block">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50/60 dark:bg-slate-800/40">
                    <th className={CELULA_TITULO}>Fatura</th>
                    <th className={CELULA_TITULO}>Aluno</th>
                    <th className={CELULA_TITULO}>Vencimento</th>
                    <th className={`${CELULA_TITULO} text-right`}>Valor</th>
                    <th className={CELULA_TITULO}>Estado</th>
                    <th className={CELULA_TITULO} />
                  </tr>
                </thead>
                <tbody>
                  {porLiquidar.map((cobranca) => {
                    const acomp = cobranca.contrato.acompanhamentos[0];
                    const dias = diasAteVencimento(cobranca.dataVencimento, agora);
                    const atrasada = cobranca.estado !== "EmAnalise" && dias < 0;

                    return (
                      <tr
                        key={cobranca.id}
                        className={`border-b border-slate-100 last:border-b-0 dark:border-slate-800 ${
                          atrasada ? "bg-[#FF2D75]/[0.025]" : "hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                        }`}
                      >
                        <td className="whitespace-nowrap px-4 py-2.5">
                          <p className="font-mono text-[12px] font-semibold text-slate-900 dark:text-white">
                            {cobranca.numeroFatura}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-400">{cobranca.mesReferencia}</p>
                        </td>

                        <td className="px-4 py-2.5 text-[12.5px] text-slate-600 dark:text-slate-300">
                          {acomp ? (
                            <>
                              <p className="font-medium text-slate-800 dark:text-slate-100">
                                {acomp.aluno.nomeCompleto}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-400">{acomp.disciplina.nome}</p>
                            </>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-2.5 text-[12.5px] text-slate-600 dark:text-slate-300">
                          {formatarDataCurta(cobranca.dataVencimento)}
                          <span className="mt-0.5 block text-[11px] text-slate-400">
                            {legendaPrazo(dias, cobranca.estado)}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-2.5 text-right text-[12.5px] font-semibold tabular-nums text-slate-900 dark:text-white">
                          {formatarKwanzas(cobranca.valorKz)}
                        </td>

                        <td className="px-4 py-2.5">
                          <span className={`${CHIP} ${classeEstado(cobranca.estado, atrasada)}`}>
                            {rotuloEstado(cobranca.estado)}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-2.5">
                          <div className="flex items-center justify-end gap-2">
                            <ModalFaturaOficialPDF
                              cobrancaId={cobranca.id}
                              numeroFatura={cobranca.numeroFatura}
                              clienteNome={utilizador.nomeCompleto}
                              clienteBi={perfilEncarregado.nif}
                              alunoNome={acomp?.aluno.nomeCompleto}
                              disciplinaNome={acomp?.disciplina.nome}
                              mesReferencia={cobranca.mesReferencia}
                              valorKz={cobranca.valorKz}
                              estado={cobranca.estado}
                              dataVencimento={cobranca.dataVencimento}
                            />

                            {cobranca.estado === "Pendente" || cobranca.estado === "Falhado" ? (
                              <ModalSubmeterComprovativo
                                cobrancaId={cobranca.id}
                                numeroFatura={cobranca.numeroFatura}
                                valorKz={cobranca.valorKz}
                                mesReferencia={cobranca.mesReferencia}
                              />
                            ) : (
                              <span className={`${CHIP} ${CHIP_NEUTRO}`}>Em conferência</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* TELEMÓVEL: UMA FATURA POR CARTÃO */}
          {porLiquidar.length > 0 && (
            <div className="sm:hidden">
              {porLiquidar.map((cobranca) => {
                const acomp = cobranca.contrato.acompanhamentos[0];
                const dias = diasAteVencimento(cobranca.dataVencimento, agora);
                const atrasada = cobranca.estado !== "EmAnalise" && dias < 0;

                return (
                  <div
                    key={cobranca.id}
                    className={`border-b border-slate-100 px-4 py-3.5 last:border-b-0 dark:border-slate-800 ${
                      atrasada ? "bg-[#FF2D75]/[0.025]" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-mono text-[12px] font-semibold text-slate-900 dark:text-white">
                          {cobranca.numeroFatura}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">{cobranca.mesReferencia}</p>
                      </div>
                      <span className={`${CHIP} ${classeEstado(cobranca.estado, atrasada)}`}>
                        {rotuloEstado(cobranca.estado)}
                      </span>
                    </div>

                    <div className="mt-2 flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        {acomp && (
                          <p className="truncate text-[12px] text-slate-700 dark:text-slate-200">
                            {acomp.aluno.nomeCompleto}
                            <span className="text-slate-400"> · {acomp.disciplina.nome}</span>
                          </p>
                        )}
                        <p className="mt-0.5 text-[11.5px] text-slate-400">
                          {formatarDataCurta(cobranca.dataVencimento)} ·{" "}
                          {legendaPrazo(dias, cobranca.estado)}
                        </p>
                      </div>
                      <p className="shrink-0 text-[15px] font-semibold tabular-nums text-slate-900 dark:text-white">
                        {formatarKwanzas(cobranca.valorKz)}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <ModalFaturaOficialPDF
                        cobrancaId={cobranca.id}
                        numeroFatura={cobranca.numeroFatura}
                        clienteNome={utilizador.nomeCompleto}
                        clienteBi={perfilEncarregado.nif}
                        alunoNome={acomp?.aluno.nomeCompleto}
                        disciplinaNome={acomp?.disciplina.nome}
                        mesReferencia={cobranca.mesReferencia}
                        valorKz={cobranca.valorKz}
                        estado={cobranca.estado}
                        dataVencimento={cobranca.dataVencimento}
                      />

                      {cobranca.estado === "Pendente" || cobranca.estado === "Falhado" ? (
                        <ModalSubmeterComprovativo
                          cobrancaId={cobranca.id}
                          numeroFatura={cobranca.numeroFatura}
                          valorKz={cobranca.valorKz}
                          mesReferencia={cobranca.mesReferencia}
                        />
                      ) : (
                        <span className={`${CHIP} ${CHIP_NEUTRO}`}>Em conferência</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 3 · COMO PAGAR (8) */}
        <div className={`col-span-12 lg:col-span-8 ${AZULEJO}`}>
          <div className={CABECALHO}>
            <span className={BADGE}>
              <Landmark className="h-[15px] w-[15px]" />
            </span>
            <h2 className={TITULO}>Como pagar</h2>
            <span className={`ml-auto ${CHIP} ${CHIP_NEUTRO}`}>Contas oficiais TM-Educa</span>
          </div>

          <p className="border-b border-slate-100 px-5 py-3.5 text-[12px] leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Transfira ou deposite o valor da fatura numa destas contas e depois anexe o comprovativo na fatura
            correspondente. A conferência é feita pela TM-Educa.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2">
            {CONTAS_BANCARIAS_TM_EDUCA.map((conta, indice) => (
              <div
                key={conta.sigla}
                className={`border-slate-100 px-5 py-4 dark:border-slate-800 ${
                  indice === 0 ? "border-b sm:border-b-0 sm:border-r" : ""
                }`}
              >
                <p className="text-[12.5px] font-semibold text-slate-900 dark:text-white">{conta.banco}</p>
                <p className="mt-0.5 text-[11.5px] text-slate-400">Titular: {conta.titular}</p>

                <div className="mt-3 overflow-hidden rounded-[5px] border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-3 border-b border-slate-100 px-2.5 py-2 dark:border-slate-800">
                    <span className="w-[46px] shrink-0 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      IBAN
                    </span>
                    <span className="select-all break-all font-mono text-[11.5px] font-semibold text-slate-800 dark:text-slate-100">
                      {conta.iban}
                    </span>
                  </div>
                  {conta.numeroConta && (
                    <div className="flex items-center gap-3 px-2.5 py-2">
                      <span className="w-[46px] shrink-0 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Conta
                      </span>
                      <span className="select-all break-all font-mono text-[11.5px] font-semibold text-slate-800 dark:text-slate-100">
                        {conta.numeroConta}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4 · HISTÓRICO (12) */}
        <div className={`col-span-12 ${AZULEJO}`}>
          <div className={CABECALHO}>
            <span className={BADGE}>
              <FileText className="h-[15px] w-[15px]" />
            </span>
            <h2 className={TITULO}>Histórico de faturas</h2>
            <span className={`ml-auto ${CHIP} ${liquidadas.length > 0 ? CHIP_VERDE : CHIP_NEUTRO}`}>
              {liquidadas.length > 0
                ? `${liquidadas.length} liquidada${liquidadas.length === 1 ? "" : "s"} · ${formatarKwanzas(totalPago)}`
                : "0 liquidadas"}
            </span>
          </div>

          {liquidadas.length === 0 ? (
            <div className="flex min-h-[150px] flex-1 flex-col items-center justify-center px-6 py-7 text-center">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
                <FileText className="h-4 w-4" />
              </span>
              <p className="mt-3 text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">
                Ainda não existem faturas liquidadas
              </p>
              <p className="mt-1 max-w-[340px] text-[11.5px] leading-relaxed text-slate-400">
                Os avisos de cobrança são gerados mensalmente para os acompanhamentos ativos. Assim que liquidar,
                o comprovativo fica registado aqui.
              </p>
            </div>
          ) : (
            <div className="hidden sm:block">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50/60 dark:bg-slate-800/40">
                    <th className={CELULA_TITULO}>Fatura</th>
                    <th className={CELULA_TITULO}>Aluno e disciplina</th>
                    <th className={CELULA_TITULO}>Pago a</th>
                    <th className={CELULA_TITULO}>Referência</th>
                    <th className={`${CELULA_TITULO} text-right`}>Valor</th>
                    <th className={CELULA_TITULO}>Estado</th>
                    <th className={CELULA_TITULO} />
                  </tr>
                </thead>
                <tbody>
                  {liquidadas.map((cobranca) => {
                    const acomp = cobranca.contrato.acompanhamentos[0];

                    return (
                      <tr
                        key={cobranca.id}
                        className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70 dark:border-slate-800 dark:hover:bg-slate-800/30"
                      >
                        <td className="whitespace-nowrap px-4 py-2.5">
                          <p className="font-mono text-[12px] font-semibold text-slate-900 dark:text-white">
                            {cobranca.numeroFatura}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-400">{cobranca.mesReferencia}</p>
                        </td>

                        <td className="px-4 py-2.5 text-[12.5px] text-slate-600 dark:text-slate-300">
                          {acomp ? (
                            <>
                              <p className="font-medium text-slate-800 dark:text-slate-100">
                                {acomp.aluno.nomeCompleto}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-400">{acomp.disciplina.nome}</p>
                            </>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-2.5 text-[12.5px] text-slate-600 dark:text-slate-300">
                          {cobranca.dataPagamento ? formatarDataCurta(cobranca.dataPagamento) : "—"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[11.5px] text-slate-500 dark:text-slate-400">
                          {cobranca.referenciaBancaria || "—"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-2.5 text-right text-[12.5px] font-semibold tabular-nums text-slate-900 dark:text-white">
                          {formatarKwanzas(cobranca.valorKz)}
                        </td>

                        <td className="px-4 py-2.5">
                          <span className={`${CHIP} ${CHIP_VERDE}`}>Pago</span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-2.5 text-right">
                          <ModalFaturaOficialPDF
                            cobrancaId={cobranca.id}
                            numeroFatura={cobranca.numeroFatura}
                            clienteNome={utilizador.nomeCompleto}
                            clienteBi={perfilEncarregado.nif}
                            alunoNome={acomp?.aluno.nomeCompleto}
                            disciplinaNome={acomp?.disciplina.nome}
                            mesReferencia={cobranca.mesReferencia}
                            valorKz={cobranca.valorKz}
                            estado={cobranca.estado}
                            dataPagamento={cobranca.dataPagamento}
                            referenciaBancaria={cobranca.referenciaBancaria}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* TELEMÓVEL: HISTÓRICO EM CARTÕES */}
          {liquidadas.length > 0 && (
            <div className="sm:hidden">
              {liquidadas.map((cobranca) => {
                const acomp = cobranca.contrato.acompanhamentos[0];

                return (
                  <div
                    key={cobranca.id}
                    className="border-b border-slate-100 px-4 py-3.5 last:border-b-0 dark:border-slate-800"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-mono text-[12px] font-semibold text-slate-900 dark:text-white">
                          {cobranca.numeroFatura}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">{cobranca.mesReferencia}</p>
                      </div>
                      <span className={`${CHIP} ${CHIP_VERDE}`}>Pago</span>
                    </div>

                    <div className="mt-2 flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        {acomp && (
                          <p className="truncate text-[12px] text-slate-700 dark:text-slate-200">
                            {acomp.aluno.nomeCompleto}
                            <span className="text-slate-400"> · {acomp.disciplina.nome}</span>
                          </p>
                        )}
                        <p className="mt-0.5 text-[11.5px] text-slate-400">
                          {cobranca.dataPagamento
                            ? `Pago a ${formatarDataCurta(cobranca.dataPagamento)}`
                            : "Liquidado"}
                          {cobranca.referenciaBancaria && ` · ${cobranca.referenciaBancaria}`}
                        </p>
                      </div>
                      <p className="shrink-0 text-[15px] font-semibold tabular-nums text-slate-900 dark:text-white">
                        {formatarKwanzas(cobranca.valorKz)}
                      </p>
                    </div>

                    <div className="mt-3">
                      <ModalFaturaOficialPDF
                        cobrancaId={cobranca.id}
                        numeroFatura={cobranca.numeroFatura}
                        clienteNome={utilizador.nomeCompleto}
                        clienteBi={perfilEncarregado.nif}
                        alunoNome={acomp?.aluno.nomeCompleto}
                        disciplinaNome={acomp?.disciplina.nome}
                        mesReferencia={cobranca.mesReferencia}
                        valorKz={cobranca.valorKz}
                        estado={cobranca.estado}
                        dataPagamento={cobranca.dataPagamento}
                        referenciaBancaria={cobranca.referenciaBancaria}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
