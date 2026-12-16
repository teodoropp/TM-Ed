export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { Banknote } from "lucide-react";
import { obterUtilizadorAutenticado } from "@/modulos/autenticacao/consultas";
import { obterPerfilProfessorLogado } from "@/modulos/professores/consultas";
import { obterFolhasRemuneracaoProfessor } from "@/modulos/financeiro/consultas";
import {
  obterHistoricoRemuneracaoProfessor,
  obterRemuneracaoVisivelProfessor,
} from "@/modulos/professores/remuneracao";
import { CartaoRemuneracaoMensal } from "@/componentes/professores/CartaoRemuneracaoMensal";
import { formatarKz } from "@/regras/calculo-preco";
import { obterAulasProfessor } from "@/modulos/aulas/consultas";
import { CabecalhoPaginaProfessor } from "@/componentes/professores/CabecalhoPaginaProfessor";
import {
  VisualizadorRemuneracoesProfessor,
  FolhaRemuneracaoItem,
} from "@/componentes/professores/VisualizadorRemuneracoesProfessor";

export const metadata = {
  title: "Remunerações & Folhas | TM-Educa",
};

export default async function PaginaRemuneracoesProfessor() {
  const utilizador = await obterUtilizadorAutenticado();

  if (!utilizador || !utilizador.perfilProfessor || utilizador.funcao !== "PROFESSOR") {
    redirect("/entrar?callbackUrl=/portal-professor/remuneracoes");
  }

  const perfil = await obterPerfilProfessorLogado();
  if (!perfil) {
    redirect("/entrar?callbackUrl=/portal-professor/remuneracoes");
  }

  const [folhas, aulas, remuneracao, historico] = await Promise.all([
    obterFolhasRemuneracaoProfessor(perfil.id),
    obterAulasProfessor(perfil.id),
    obterRemuneracaoVisivelProfessor(perfil.id),
    obterHistoricoRemuneracaoProfessor(perfil.id),
  ]);

  const folhasFormatadas: FolhaRemuneracaoItem[] = folhas.map((f) => ({
    id: f.id,
    codigoFolha: f.codigoFolha,
    mesReferencia: f.mesReferencia,
    totalAulasElegiveis: f.totalAulasElegiveis,
    valorBrutoKz: f.valorBrutoKz,
    valorLiquidoKz: f.valorLiquidoKz,
    estado: f.estado,
    dataLiquidacao: f.dataLiquidacao,
    observacoes: f.observacoes,
  }));

  const aulasFormatadas = aulas.map((a) => ({
    id: a.id,
    dataHoraInicio: a.dataHoraInicio,
    duracaoMinutos: a.duracaoMinutos,
    estado: a.estado,
    remuneracaoPagaKz: a.remuneracaoPagaKz,
    acompanhamento: {
      aluno: {
        nomeCompleto: a.acompanhamento.aluno.nomeCompleto,
        anoEscolar: a.acompanhamento.aluno.anoEscolar,
      },
      disciplina: {
        nome: a.acompanhamento.disciplina.nome,
      },
    },
  }));

  return (
    <div className="space-y-6 portal-tipografia">
      <CabecalhoPaginaProfessor
        titulo="Remunerações & Folhas de Pagamento"
        descricao="Consulte os seus proventos acumulados, recibos mensais fechados pela contabilidade e o extrato detalhado por cada sessão ministrada."
        icone={Banknote}
      />

      <CartaoRemuneracaoMensal
        remuneracaoMensalKz={remuneracao.remuneracaoMensalKz}
        totalAlunosActivos={remuneracao.totalAlunosActivos}
        alunos={remuneracao.alunos}
      />

      {historico.length > 0 && (
        <section className="rounded-[12px] border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#07182E]">
          <h2 className="border-b border-slate-200 px-5 py-3 text-sm font-semibold text-slate-900 dark:border-slate-800 dark:text-white">
            Histórico da remuneração
          </h2>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {historico.map((registo) => (
              <li key={registo.id} className="flex items-center justify-between gap-4 px-5 py-3">
                <span className="min-w-0">
                  <span className="block truncate text-sm text-slate-900 dark:text-white">
                    {registo.descricao ?? "Alteração da remuneração"}
                  </span>
                  <span className="block text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {new Date(registo.criadoEm).toLocaleDateString("pt-PT")} · de {formatarKz(registo.remuneracaoAnteriorKz)} para {formatarKz(registo.remuneracaoNovaKz)}
                  </span>
                </span>
                <span
                  className={`shrink-0 text-sm font-semibold tabular-nums ${
                    registo.variacaoKz >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {registo.variacaoKz >= 0 ? "+" : "−"}
                  {formatarKz(Math.abs(registo.variacaoKz))}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <VisualizadorRemuneracoesProfessor folhas={folhasFormatadas} aulas={aulasFormatadas} />
    </div>
  );
}
