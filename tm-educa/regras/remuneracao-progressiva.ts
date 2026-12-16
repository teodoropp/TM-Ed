/**
 * Modelo progressivo de remuneração dos explicadores da TM-Educa.
 *
 * REGRA INTERNA OFICIAL (confidencial, nunca exposta ao professor):
 *   - Primeiro aluno activo do professor: 60% do valor mensal pago pelo encarregado.
 *   - Segundo aluno e seguintes: 30% do valor mensal pago pelo respectivo encarregado.
 *
 * A ordem é dada pela antiguidade da atribuição confirmada. As disciplinas não entram
 * no preço: o valor mensal de um aluno é a soma das horas contratadas com este professor.
 *
 * Este ficheiro é puro: não lê a base de dados, não conhece sessões e não formata moeda.
 */

export const PERCENTAGEM_PRIMEIRO_ALUNO = 60;
export const PERCENTAGEM_ALUNOS_SEGUINTES = 30;

export interface AlunoRemunerado {
  /** Identificador do aluno. Dois acompanhamentos do mesmo aluno somam-se. */
  alunoId: string;
  /** Valor mensal cobrado ao encarregado por este aluno, em Kz. */
  mensalCobradoKz: number;
  /** Data da atribuição confirmada, que define a antiguidade. */
  atribuidoEm: Date;
}

export interface LinhaRemuneracao {
  alunoId: string;
  /** 1 = aluno mais antigo. */
  ordem: number;
  percentagem: number;
  mensalCobradoKz: number;
  remuneracaoMensalKz: number;
}

export interface RemuneracaoProfessor {
  linhas: LinhaRemuneracao[];
  totalAlunos: number;
  totalMensalKz: number;
  /** Soma do que os encarregados pagam. Só para a administração. */
  totalCobradoKz: number;
}

export interface ImpactoNovaAtribuicao {
  remuneracaoActualKz: number;
  aumentoMensalKz: number;
  novaRemuneracaoMensalKz: number;
}

/** Percentagem interna aplicada a um aluno pela sua ordem de antiguidade. */
export function percentagemPorOrdem(ordem: number): number {
  if (ordem < 1) {
    throw new Error("A ordem do aluno começa em 1.");
  }
  return ordem === 1 ? PERCENTAGEM_PRIMEIRO_ALUNO : PERCENTAGEM_ALUNOS_SEGUINTES;
}

/** Aplica uma percentagem a um valor mensal, em Kwanzas inteiros. */
export function aplicarPercentagem(mensalCobradoKz: number, percentagem: number): number {
  if (mensalCobradoKz < 0) {
    throw new Error("O valor mensal cobrado não pode ser negativo.");
  }
  return Math.round((mensalCobradoKz * percentagem) / 100);
}

/** Junta os acompanhamentos do mesmo aluno e ordena do mais antigo para o mais recente. */
function consolidarAlunos(alunos: AlunoRemunerado[]): AlunoRemunerado[] {
  const porAluno = new Map<string, AlunoRemunerado>();

  for (const aluno of alunos) {
    const existente = porAluno.get(aluno.alunoId);
    if (!existente) {
      porAluno.set(aluno.alunoId, { ...aluno });
      continue;
    }
    existente.mensalCobradoKz += aluno.mensalCobradoKz;
    if (aluno.atribuidoEm < existente.atribuidoEm) {
      existente.atribuidoEm = aluno.atribuidoEm;
    }
  }

  return [...porAluno.values()].sort((a, b) => {
    const diferenca = a.atribuidoEm.getTime() - b.atribuidoEm.getTime();
    return diferenca !== 0 ? diferenca : a.alunoId.localeCompare(b.alunoId);
  });
}

/** Remuneração mensal do professor a partir dos seus alunos activos. */
export function calcularRemuneracaoProfessor(alunos: AlunoRemunerado[]): RemuneracaoProfessor {
  const ordenados = consolidarAlunos(alunos);

  const linhas = ordenados.map((aluno, indice) => {
    const ordem = indice + 1;
    const percentagem = percentagemPorOrdem(ordem);
    return {
      alunoId: aluno.alunoId,
      ordem,
      percentagem,
      mensalCobradoKz: aluno.mensalCobradoKz,
      remuneracaoMensalKz: aplicarPercentagem(aluno.mensalCobradoKz, percentagem),
    };
  });

  return {
    linhas,
    totalAlunos: linhas.length,
    totalMensalKz: linhas.reduce((total, linha) => total + linha.remuneracaoMensalKz, 0),
    totalCobradoKz: linhas.reduce((total, linha) => total + linha.mensalCobradoKz, 0),
  };
}

/**
 * Impacto de uma nova atribuição na remuneração mensal do professor.
 * Devolve apenas o que o professor pode ver: actual, aumento e nova total.
 */
export function calcularImpactoNovaAtribuicao(
  alunosActuais: AlunoRemunerado[],
  novoAluno: AlunoRemunerado
): ImpactoNovaAtribuicao {
  const actual = calcularRemuneracaoProfessor(alunosActuais);
  const futura = calcularRemuneracaoProfessor([...alunosActuais, novoAluno]);
  return {
    remuneracaoActualKz: actual.totalMensalKz,
    aumentoMensalKz: futura.totalMensalKz - actual.totalMensalKz,
    novaRemuneracaoMensalKz: futura.totalMensalKz,
  };
}

/** Margem bruta mensal da plataforma sobre um professor. Só para a administração. */
export function calcularMargemMensal(remuneracao: RemuneracaoProfessor): number {
  return remuneracao.totalCobradoKz - remuneracao.totalMensalKz;
}
