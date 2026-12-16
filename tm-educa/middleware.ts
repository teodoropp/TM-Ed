import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const NOME_COOKIE_SESSAO = "tm_educa_sessao";

function obterSegredoMiddleware(): Uint8Array | null {
  const segredoEnv = process.env.NEXTAUTH_SECRET?.trim();
  if (segredoEnv && segredoEnv.length >= 32) {
    return new TextEncoder().encode(segredoEnv);
  }
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  return new TextEncoder().encode(
    "tm_educa_dev_local_only_secret_nao_usar_em_producao_32bytes",
  );
}

interface PayloadToken {
  utilizadorId: string;
  email: string;
  nomeCompleto: string;
  funcao: "ADMINISTRADOR" | "ENCARREGADO" | "PROFESSOR" | "ESCOLA";
}

function rotaPadraoPorFuncao(funcao: PayloadToken["funcao"]): string {
  switch (funcao) {
    case "ADMINISTRADOR":
      return "/administracao";
    case "PROFESSOR":
      return "/portal-professor";
    case "ESCOLA":
      return "/portal-escola";
    default:
      return "/portal-encarregado";
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(NOME_COOKIE_SESSAO)?.value;
  const segredo = obterSegredoMiddleware();

  let sessao: PayloadToken | null = null;

  if (token && segredo) {
    try {
      const { payload } = await jwtVerify(token, segredo, {
        algorithms: ["HS256"],
      });
      sessao = payload as unknown as PayloadToken;
    } catch {
      sessao = null;
    }
  }

  const rotasPublicasAutenticacao = ["/entrar", "/registar", "/recuperar-senha"];
  const estaEmRotaAutenticacao = rotasPublicasAutenticacao.some((rota) =>
    pathname.startsWith(rota),
  );

  if (sessao && estaEmRotaAutenticacao) {
    return NextResponse.redirect(
      new URL(rotaPadraoPorFuncao(sessao.funcao), request.url),
    );
  }

  const requerAdmin = pathname.startsWith("/administracao");
  const requerEncarregado = pathname.startsWith("/portal-encarregado");
  const requerProfessor = pathname.startsWith("/portal-professor");
  const requerEscola = pathname.startsWith("/portal-escola");

  const requerAutenticacao =
    requerAdmin || requerEncarregado || requerProfessor || requerEscola;

  if (requerAutenticacao) {
    if (!sessao) {
      const urlLogin = new URL("/entrar", request.url);
      urlLogin.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(urlLogin);
    }

    if (requerAdmin && sessao.funcao !== "ADMINISTRADOR") {
      return NextResponse.redirect(
        new URL(rotaPadraoPorFuncao(sessao.funcao), request.url),
      );
    }

    if (
      requerEncarregado &&
      sessao.funcao !== "ENCARREGADO" &&
      sessao.funcao !== "ADMINISTRADOR"
    ) {
      return NextResponse.redirect(
        new URL(rotaPadraoPorFuncao(sessao.funcao), request.url),
      );
    }

    if (
      requerProfessor &&
      sessao.funcao !== "PROFESSOR" &&
      sessao.funcao !== "ADMINISTRADOR"
    ) {
      return NextResponse.redirect(
        new URL(rotaPadraoPorFuncao(sessao.funcao), request.url),
      );
    }

    if (
      requerEscola &&
      sessao.funcao !== "ESCOLA" &&
      sessao.funcao !== "ADMINISTRADOR"
    ) {
      return NextResponse.redirect(
        new URL(rotaPadraoPorFuncao(sessao.funcao), request.url),
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/administracao/:path*",
    "/portal-encarregado/:path*",
    "/portal-professor/:path*",
    "/portal-escola/:path*",
    "/entrar",
    "/registar",
    "/recuperar-senha",
  ],
};
