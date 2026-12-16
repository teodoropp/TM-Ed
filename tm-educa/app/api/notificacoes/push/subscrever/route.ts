/** @format */

import { NextRequest, NextResponse } from "next/server";
import { obterUtilizadorAutenticado } from "@/modulos/autenticacao/consultas";
import {
  contarDispositivosPush,
  registarSubscricaoPush,
  removerSubscricaoPush,
} from "@/servicos/notificacoes-push";

export async function GET() {
  const utilizador = await obterUtilizadorAutenticado();
  if (!utilizador) {
    return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });
  }

  const dispositivos = await contarDispositivosPush(utilizador.id);

  return NextResponse.json({
    vapidPublicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? null,
    dispositivosAtivos: dispositivos,
  });
}

export async function POST(req: NextRequest) {
  const utilizador = await obterUtilizadorAutenticado();
  if (!utilizador) {
    return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });
  }

  try {
    const corpo = await req.json();
    const endpoint = typeof corpo?.endpoint === "string" ? corpo.endpoint.trim() : "";
    const p256dh = typeof corpo?.keys?.p256dh === "string" ? corpo.keys.p256dh.trim() : "";
    const auth = typeof corpo?.keys?.auth === "string" ? corpo.keys.auth.trim() : "";

    if (!endpoint || !p256dh || !auth) {
      return NextResponse.json(
        { erro: "Dados de subscrição Push inválidos." },
        { status: 400 },
      );
    }

    await registarSubscricaoPush(
      utilizador.id,
      { endpoint, keys: { p256dh, auth } },
      req.headers.get("user-agent"),
    );

    return NextResponse.json({ sucesso: true });
  } catch (erro) {
    console.error("Erro ao registar subscrição Push:", erro);
    return NextResponse.json(
      { erro: "Não foi possível ativar as notificações neste dispositivo." },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  const utilizador = await obterUtilizadorAutenticado();
  if (!utilizador) {
    return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });
  }

  try {
    const corpo = await req.json();
    const endpoint = typeof corpo?.endpoint === "string" ? corpo.endpoint.trim() : "";
    if (!endpoint) {
      return NextResponse.json({ erro: "Endpoint em falta." }, { status: 400 });
    }

    await removerSubscricaoPush(utilizador.id, endpoint);
    return NextResponse.json({ sucesso: true });
  } catch (erro) {
    console.error("Erro ao remover subscrição Push:", erro);
    return NextResponse.json(
      { erro: "Não foi possível desativar as notificações." },
      { status: 500 },
    );
  }
}
