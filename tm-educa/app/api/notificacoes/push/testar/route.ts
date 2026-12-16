/** @format */

import { NextResponse } from "next/server";
import { obterUtilizadorAutenticado } from "@/modulos/autenticacao/consultas";
import { criarEEnviarNotificacao } from "@/servicos/notificacoes-push";

export async function POST() {
  const utilizador = await obterUtilizadorAutenticado();
  if (!utilizador) {
    return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });
  }

  const rotaPadrao =
    utilizador.perfilProfessor
      ? "/portal-professor"
      : utilizador.perfilAdmin
        ? "/administracao"
        : "/portal-encarregado";

  const resultado = await criarEEnviarNotificacao({
    utilizadorId: utilizador.id,
    titulo: "TM-Educa · Notificações ativas",
    mensagem: `Olá ${utilizador.nomeCompleto.split(" ")[0]}! Vai receber avisos de aulas, faturas e atualizações diretamente no seu telemóvel.`,
    url: rotaPadrao,
    tipo: "teste",
  });

  return NextResponse.json({
    sucesso: true,
    enviados: resultado.enviados,
    falhas: resultado.falhas,
  });
}
