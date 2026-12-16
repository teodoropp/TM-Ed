/** @format */

import { NextRequest, NextResponse } from "next/server";
import { obterUtilizadorAutenticado } from "@/modulos/autenticacao/consultas";
import {
  listarNotificacoesUtilizador,
  marcarNotificacoesComoLidas,
} from "@/servicos/notificacoes-push";

export async function GET() {
  const utilizador = await obterUtilizadorAutenticado();
  if (!utilizador) {
    return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });
  }

  try {
    const dados = await listarNotificacoesUtilizador(utilizador.id, 20);
    return NextResponse.json(dados);
  } catch (erro) {
    console.error("Erro ao listar notificações:", erro);
    return NextResponse.json(
      { itens: [], naoLidas: 0 },
      { status: 200 },
    );
  }
}

export async function PATCH(req: NextRequest) {
  const utilizador = await obterUtilizadorAutenticado();
  if (!utilizador) {
    return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });
  }

  try {
    const corpo = await req.json().catch(() => ({}));
    const notificacaoId =
      typeof corpo?.id === "string" ? corpo.id : undefined;

    await marcarNotificacoesComoLidas(utilizador.id, notificacaoId);
    return NextResponse.json({ sucesso: true });
  } catch (erro) {
    console.error("Erro ao marcar notificações como lidas:", erro);
    return NextResponse.json({ erro: "Erro interno." }, { status: 500 });
  }
}
