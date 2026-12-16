export const dynamic = "force-dynamic";

import { obterUtilizadorAutenticado } from "@/modulos/autenticacao/consultas";
import { obterPedidoPorId } from "@/modulos/pedidos/consultas";
import { obterDetalheEstadoPedido } from "@/regras/maquina-estados-pedido";
import { formatarKz } from "@/regras/calculo-preco";
import { Badge } from "@/componentes/ui/badge";
import { CabecalhoPaginaPais } from "@/componentes/encarregados/CabecalhoPaginaPais";
import { BotaoGerarComprovativoPDF } from "@/componentes/pedidos/ModalComprovativoPedidoPDF";
import {
  GraduationCap,
  UserCheck,
  History,
  BookOpen,
  Check,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { notFound, redirect } from "next/navigation";

export const metadata = {
  title: "Detalhes do Pedido de Acompanhamento | TM-Educa",
};

interface PropsPaginaDetalhesPedido {
  params: Promise<{ id: string }>;
}

/** Cabeçalho normalizado dos painéis, igual ao do resto do portal. */
function PainelCabecalho({
  icone: Icone,
  titulo,
  legenda,
}: {
  icone: LucideIcon;
  titulo: string;
  legenda: string;
}) {
  return (
    <div className="flex h-[52px] shrink-0 items-center gap-3 border-b border-slate-100 px-5 dark:border-slate-800">
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
      >
        <Icone className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{titulo}</p>
        <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{legenda}</p>
      </div>
    </div>
  );
}

/** Linha de condição: rótulo à esquerda, valor à direita. */
function Condicao({ rotulo, valor }: { rotulo: string; valor: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-50 py-2.5 last:border-0 dark:border-slate-800/60">
      <dt className="shrink-0 text-slate-500 dark:text-slate-400">{rotulo}</dt>
      <dd className="min-w-0 truncate text-right font-medium text-slate-800 dark:text-slate-200">{valor}</dd>
    </div>
  );
}

const PAINEL = "overflow-hidden rounded-[5px] border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900";

export default async function PaginaDetalhesPedido({ params }: PropsPaginaDetalhesPedido) {
  const { id } = await params;
  const utilizador = await obterUtilizadorAutenticado();

  if (!utilizador) {
    redirect(`/entrar?callbackUrl=/portal-encarregado/pedidos/${id}`);
  }

  const pedido = await obterPedidoPorId(id);
  if (!pedido) {
    notFound();
  }

  const detalhe = obterDetalheEstadoPedido(pedido.estado);

  const listaDisciplinas = [
    pedido.disciplina.nome,
    ...(pedido.disciplinasAdicionais
      ? pedido.disciplinasAdicionais.split(",").map((d) => d.trim()).filter(Boolean)
      : []),
  ];

  const dadosComprovativo = {
    numeroPedido: `PED-${new Date(pedido.criadoEm).getFullYear()}-${pedido.id.slice(0, 6).toUpperCase()}`,
    dataEmissao: pedido.criadoEm,
    nomeEncarregado: pedido.encarregado.utilizador.nomeCompleto,
    emailEncarregado: pedido.encarregado.utilizador.email,
    telefoneEncarregado: pedido.encarregado.utilizador.telefone,
    municipio: pedido.municipio,
    bairro: pedido.bairro,
    endereco: pedido.endereco,
    nomeAluno: pedido.aluno.nomeCompleto,
    anoEscolar: pedido.anoEscolar.nome,
    sistemaEnsino: pedido.aluno.sistemaEnsino,
    disciplinas: listaDisciplinas,
    modalidade: pedido.modalidade,
    duracaoMinutos: pedido.duracaoMinutos,
    frequenciaSemanal: pedido.frequenciaSemanal,
    diasSemana: pedido.diasSemana,
    horarioPreferencial: pedido.horarioPreferencial,
    objetivo: pedido.objetivo,
    observacoes: pedido.observacoes,
    precoUnitarioKz: pedido.precoUnitarioKz,
    estimativaMensalKz: pedido.estimativaMensalKz,
    estado: detalhe.rotulo,
  };

  return (
    <div className="container mx-auto max-w-7xl space-y-5 px-0 py-0 lg:px-8 lg:py-8">
      <CabecalhoPaginaPais
        titulo={`${pedido.disciplina.nome} · ${pedido.anoEscolar.nome}`}
        descricao={`${pedido.aluno.nomeCompleto} · submetido em ${new Date(pedido.criadoEm).toLocaleDateString("pt-AO")}`}
        icone={GraduationCap}
        caminho={[
          { rotulo: "Pedidos de Apoio", href: "/portal-encarregado/pedidos" },
          { rotulo: "Detalhes" },
        ]}
        acoes={
          <Badge variante={detalhe.variante} className="rounded-full px-3 py-1 text-xs font-semibold">
            {detalhe.rotulo}
          </Badge>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* ---------- CONDIÇÕES E HISTÓRICO ---------- */}
        <div className="flex flex-col gap-5 lg:col-span-8">
          <section className={PAINEL}>
            <PainelCabecalho icone={BookOpen} titulo="Condições contratadas" legenda="O que foi pedido" />

            <dl className="px-5 text-xs">
              <Condicao
                rotulo="Modalidade"
                valor={`${pedido.modalidade}${pedido.municipio ? ` · ${pedido.municipio}` : ""}`}
              />
              <Condicao rotulo="Duração da aula" valor={`${pedido.duracaoMinutos} minutos`} />
              <Condicao rotulo="Frequência" valor={`${pedido.frequenciaSemanal} aulas por semana`} />
              <Condicao rotulo="Dias pretendidos" valor={pedido.diasSemana} />
              <Condicao rotulo="Horário" valor={pedido.horarioPreferencial} />
              <Condicao rotulo="Objectivo" valor={pedido.objetivo} />
              {pedido.bairro && <Condicao rotulo="Bairro" valor={pedido.bairro} />}
              {pedido.endereco && <Condicao rotulo="Endereço" valor={pedido.endereco} />}
            </dl>

            <div className="border-t border-slate-100 px-5 py-4 dark:border-slate-800">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Disciplinas abrangidas ({listaDisciplinas.length})
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {listaDisciplinas.map((disciplina, indice) => (
                  <span
                    key={`${disciplina}-${indice}`}
                    className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {disciplina}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-[11px] leading-4 text-slate-500 dark:text-slate-400">
                O valor é fixado por ano de escolaridade e frequência semanal. As disciplinas escolhidas não acrescentam
                custo.
              </p>
            </div>

            {pedido.observacoes && (
              <div className="border-t border-slate-100 px-5 py-4 dark:border-slate-800">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Observações</p>
                <p className="mt-1 text-xs leading-5 text-slate-700 dark:text-slate-300">{pedido.observacoes}</p>
              </div>
            )}
          </section>

          <section className={PAINEL}>
            <PainelCabecalho icone={History} titulo="Histórico" legenda="Cada etapa do pedido" />
            <ol className="flex flex-col px-5 py-4">
              {pedido.historico.map((entrada, indice) => {
                const info = obterDetalheEstadoPedido(entrada.novoEstado);
                const ultimo = indice === pedido.historico.length - 1;
                return (
                  <li key={entrada.id} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        aria-hidden="true"
                        className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#FF2D75]/15 text-[#FF2D75]"
                      >
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                      {!ultimo && <span aria-hidden="true" className="my-1 w-px flex-1 bg-slate-200 dark:bg-slate-700" />}
                    </div>
                    <div className="min-w-0 pb-4">
                      <p className="text-[13px] text-slate-900 dark:text-white">{info.rotulo}</p>
                      <p className="text-[11px] tabular-nums text-slate-400">
                        {new Date(entrada.criadoEm).toLocaleString("pt-AO")}
                      </p>
                      {entrada.motivo && (
                        <p className="mt-0.5 text-[11px] leading-4 text-slate-600 dark:text-slate-400">{entrada.motivo}</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        {/* ---------- INVESTIMENTO, EXPLICADOR E COMPROVATIVO ---------- */}
        <aside className="lg:col-span-4">
          <div className={`${PAINEL} lg:sticky lg:top-6`}>
            <PainelCabecalho icone={Wallet} titulo="Investimento" legenda="Tabela regulamentada TM-Educa" />

            <dl className="px-5 py-1 text-xs">
              <div className="flex items-center justify-between gap-3 py-2">
                <dt className="text-slate-500 dark:text-slate-400">Preço por aula</dt>
                <dd className="font-medium tabular-nums text-slate-800 dark:text-slate-200">
                  {formatarKz(pedido.precoUnitarioKz)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2">
                <dt className="text-slate-500 dark:text-slate-400">Aulas por mês</dt>
                <dd className="font-medium tabular-nums text-slate-800 dark:text-slate-200">
                  {pedido.frequenciaSemanal * 4} (4 semanas)
                </dd>
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-slate-200 pt-3 pb-2 dark:border-slate-700">
                <dt className="text-[13px] font-semibold text-slate-900 dark:text-white">Estimativa mensal</dt>
                <dd className="text-lg font-semibold tabular-nums text-[#FF2D75]">
                  {formatarKz(pedido.estimativaMensalKz)}
                </dd>
              </div>
              <p className="pb-3 text-[11px] text-slate-400">Valor único do {pedido.anoEscolar.nome}</p>
            </dl>

            <div className="border-t border-slate-100 px-5 py-4 dark:border-slate-800">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <UserCheck aria-hidden="true" className="h-3.5 w-3.5" />
                Explicador
              </p>

              {pedido.professorAtribuido ? (
                <div className="mt-2 flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {pedido.professorAtribuido.utilizador.nomeCompleto
                      .split(" ")
                      .slice(0, 2)
                      .map((parte) => parte[0])
                      .join("")}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium text-slate-900 dark:text-white">
                      {pedido.professorAtribuido.utilizador.nomeCompleto}
                    </span>
                    <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {pedido.professorAtribuido.formacaoAcademica || "Explicador credenciado"}
                    </span>
                  </span>
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Ainda por atribuir. A direcção pedagógica avisa assim que houver explicador.
                </p>
              )}
            </div>

            <div className="border-t border-slate-100 p-5 dark:border-slate-800">
              <BotaoGerarComprovativoPDF dados={dadosComprovativo} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
