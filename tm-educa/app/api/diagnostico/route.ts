import { NextResponse } from "next/server";
import { baseDados } from "@/servicos/base-dados";
import { obterSessao } from "@/modulos/autenticacao/sessao";

export const dynamic = "force-dynamic";

export async function GET() {
  const sessao = await obterSessao();
  if (!sessao || sessao.funcao !== "ADMINISTRADOR") {
    return NextResponse.json(
      { erro: "Acesso restrito à administração." },
      { status: 403 },
    );
  }

  const diagnostico: Record<string, unknown> = {
    dataHora: new Date().toISOString(),
    nodeEnv: process.env.NODE_ENV,
    variaveisAmbiente: {
      DATABASE_URL_definida: Boolean(process.env.DATABASE_URL),
      DIRECT_URL_definida: Boolean(process.env.DIRECT_URL),
      NEXTAUTH_SECRET_definida: Boolean(process.env.NEXTAUTH_SECRET),
      NEXTAUTH_URL_definida: Boolean(process.env.NEXTAUTH_URL),
      VAPID_definida: Boolean(
        process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY &&
          process.env.VAPID_PRIVATE_KEY,
      ),
    },
    baseDados: {
      conectada: false,
      totalUtilizadores: 0,
    },
  };

  try {
    await baseDados.$queryRaw`SELECT 1 as teste`;
    const contagem = await baseDados.utilizador.count();

    diagnostico.baseDados = {
      conectada: true,
      totalUtilizadores: contagem,
    };

    return NextResponse.json(diagnostico, { status: 200 });
  } catch {
    diagnostico.baseDados = {
      conectada: false,
      erro: "Falha ao comunicar com a base de dados.",
    };

    return NextResponse.json(diagnostico, { status: 500 });
  }
}
