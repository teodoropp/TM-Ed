export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { obterUtilizadorAutenticado } from "@/modulos/autenticacao/consultas";
import { obterAcompanhamentosParaAvaliar } from "@/modulos/qualidade/consultas";
import {
  PainelAvaliacoesEncarregado,
  type AvaliacaoSubmetida,
  type PendenteAvaliacao,
} from "@/componentes/qualidade/PainelAvaliacoesEncarregado";
import { AvaliacoesMobile } from "@/componentes/mobile/AvaliacoesMobile";
import { CabecalhoPaginaPais } from "@/componentes/encarregados/CabecalhoPaginaPais";
import { Star } from "lucide-react";

export const metadata = {
  title: "Avaliações de Explicadores | Portal dos Pais",
};

export default async function PaginaAvaliacoesEncarregado() {
  const utilizador = await obterUtilizadorAutenticado();

  if (
    !utilizador ||
    utilizador.funcao !== "ENCARREGADO" ||
    !utilizador.perfilEncarregado
  ) {
    redirect("/entrar?callbackUrl=/portal-encarregado/avaliacoes");
  }

  const acompanhamentos = await obterAcompanhamentosParaAvaliar(
    utilizador.perfilEncarregado.id
  );

  const pendentes: PendenteAvaliacao[] = acompanhamentos
    .filter((ac) => ac.avaliacoes.length === 0)
    .map((ac) => ({
      id: ac.id,
      nomeProfessor: ac.professor?.utilizador.nomeCompleto
        ? `Prof. ${ac.professor.utilizador.nomeCompleto}`
        : "Explicador",
      nomeAluno: ac.aluno.nomeCompleto,
      disciplina: ac.disciplina.nome,
      codigo: ac.codigo,
      estado: ac.estado,
    }));

  const submetidas: AvaliacaoSubmetida[] = acompanhamentos
    .flatMap((ac) =>
      ac.avaliacoes.map((av) => ({
        id: av.id,
        notaMedia: av.notaMedia,
        qualidadePedagogica: av.qualidadePedagogica,
        pontualidade: av.pontualidade,
        comunicacao: av.comunicacao,
        adaptacaoAluno: av.adaptacaoAluno,
        profissionalismo: av.profissionalismo,
        comentario: av.comentario,
        criadoEm: av.criadoEm,
        nomeProfessor: ac.professor?.utilizador.nomeCompleto
          ? `Prof. ${ac.professor.utilizador.nomeCompleto}`
          : "Explicador",
        nomeAluno: ac.aluno.nomeCompleto,
        disciplina: ac.disciplina.nome,
      }))
    )
    .sort((a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime());

  return (
    <div className="container mx-auto max-w-6xl space-y-5 px-0 py-0 lg:px-8 lg:py-8">
      {/* TELEMÓVEL */}
      <div className="lg:hidden">
        <AvaliacoesMobile pendentes={pendentes} submetidas={submetidas} />
      </div>

      <div className="hidden space-y-5 lg:block">
        <CabecalhoPaginaPais
          titulo="Avaliação dos Explicadores"
          descricao="Avalie o desempenho nas 5 dimensões pedagógicas e ajude-nos a manter a excelência educativa da rede."
          icone={Star}
        />

        <PainelAvaliacoesEncarregado pendentes={pendentes} submetidas={submetidas} />
      </div>
    </div>
  );
}
