import { describe, it, expect } from "vitest";
import {
  PERCENTAGEM_PRIMEIRO_ALUNO,
  PERCENTAGEM_ALUNOS_SEGUINTES,
  percentagemPorOrdem,
  aplicarPercentagem,
  calcularRemuneracaoProfessor,
  calcularImpactoNovaAtribuicao,
  calcularMargemMensal,
  type AlunoRemunerado,
} from "@/regras/remuneracao-progressiva";

function aluno(alunoId: string, mensalCobradoKz: number, dia: number): AlunoRemunerado {
  return { alunoId, mensalCobradoKz, atribuidoEm: new Date(2026, 0, dia) };
}

describe("Modelo progressivo de remuneração dos explicadores", () => {
  it("aplica 60% ao primeiro aluno e 30% aos seguintes", () => {
    expect(percentagemPorOrdem(1)).toBe(PERCENTAGEM_PRIMEIRO_ALUNO);
    expect(percentagemPorOrdem(2)).toBe(PERCENTAGEM_ALUNOS_SEGUINTES);
    expect(percentagemPorOrdem(7)).toBe(PERCENTAGEM_ALUNOS_SEGUINTES);
    expect(() => percentagemPorOrdem(0)).toThrow();
  });

  it("calcula o exemplo oficial de mensalidades de 100.000 Kz", () => {
    const resultado = calcularRemuneracaoProfessor([
      aluno("a1", 100000, 1),
      aluno("a2", 100000, 2),
      aluno("a3", 100000, 3),
      aluno("a4", 100000, 4),
    ]);

    expect(resultado.linhas.map((l) => l.remuneracaoMensalKz)).toEqual([60000, 30000, 30000, 30000]);
    expect(resultado.totalMensalKz).toBe(150000);
    expect(resultado.totalAlunos).toBe(4);
  });

  it("usa a antiguidade da atribuição para decidir quem recebe os 60%", () => {
    const resultado = calcularRemuneracaoProfessor([
      aluno("recente", 80000, 20),
      aluno("antigo", 50000, 2),
    ]);

    expect(resultado.linhas[0].alunoId).toBe("antigo");
    expect(resultado.linhas[0].percentagem).toBe(60);
    expect(resultado.linhas[0].remuneracaoMensalKz).toBe(30000);
    expect(resultado.linhas[1].remuneracaoMensalKz).toBe(24000);
    expect(resultado.totalMensalKz).toBe(54000);
  });

  it("soma as horas do mesmo aluno em vez de o contar duas vezes", () => {
    const resultado = calcularRemuneracaoProfessor([
      aluno("a1", 60000, 5),
      aluno("a1", 40000, 9),
      aluno("a2", 100000, 12),
    ]);

    expect(resultado.totalAlunos).toBe(2);
    expect(resultado.linhas[0].mensalCobradoKz).toBe(100000);
    expect(resultado.linhas[0].remuneracaoMensalKz).toBe(60000);
    expect(resultado.linhas[1].remuneracaoMensalKz).toBe(30000);
  });

  it("apresenta a proposta como actual, aumento e nova total", () => {
    const actuais = [aluno("a1", 100000, 1), aluno("a2", 100000, 2), aluno("a3", 100000, 3)];
    const impacto = calcularImpactoNovaAtribuicao(actuais, aluno("a4", 100000, 10));

    expect(impacto.remuneracaoActualKz).toBe(120000);
    expect(impacto.aumentoMensalKz).toBe(30000);
    expect(impacto.novaRemuneracaoMensalKz).toBe(150000);
  });

  it("dá 60% ao primeiro aluno de um professor sem alunos", () => {
    const impacto = calcularImpactoNovaAtribuicao([], aluno("a1", 90000, 4));

    expect(impacto.remuneracaoActualKz).toBe(0);
    expect(impacto.aumentoMensalKz).toBe(54000);
    expect(impacto.novaRemuneracaoMensalKz).toBe(54000);
  });

  it("recalcula o futuro quando um aluno sai e promove o seguinte a 60%", () => {
    const antes = calcularRemuneracaoProfessor([
      aluno("a1", 100000, 1),
      aluno("a2", 80000, 6),
      aluno("a3", 60000, 9),
    ]);
    expect(antes.totalMensalKz).toBe(60000 + 24000 + 18000);

    const depois = calcularRemuneracaoProfessor([aluno("a2", 80000, 6), aluno("a3", 60000, 9)]);
    expect(depois.linhas[0].percentagem).toBe(60);
    expect(depois.linhas[0].remuneracaoMensalKz).toBe(48000);
    expect(depois.totalMensalKz).toBe(48000 + 18000);
  });

  it("arredonda para Kwanzas inteiros", () => {
    expect(aplicarPercentagem(33333, 30)).toBe(10000);
    expect(aplicarPercentagem(12345, 60)).toBe(7407);
    expect(() => aplicarPercentagem(-1, 60)).toThrow();
  });

  it("calcula a margem mensal da plataforma para a administração", () => {
    const remuneracao = calcularRemuneracaoProfessor([aluno("a1", 100000, 1), aluno("a2", 100000, 2)]);

    expect(remuneracao.totalCobradoKz).toBe(200000);
    expect(remuneracao.totalMensalKz).toBe(90000);
    expect(calcularMargemMensal(remuneracao)).toBe(110000);
  });

  it("devolve zero para um professor sem alunos activos", () => {
    const resultado = calcularRemuneracaoProfessor([]);
    expect(resultado.totalAlunos).toBe(0);
    expect(resultado.totalMensalKz).toBe(0);
    expect(resultado.linhas).toEqual([]);
  });
});
