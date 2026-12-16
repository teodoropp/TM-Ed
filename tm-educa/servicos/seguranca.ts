/** @format */

import { headers } from "next/headers";

interface RegistoTentativa {
  contagem: number;
  expiraEm: number;
}

const armazenamentoGlobal = globalThis as unknown as {
  __tmEducaRateLimit?: Map<string, RegistoTentativa>;
};

const mapaTentativas: Map<string, RegistoTentativa> =
  armazenamentoGlobal.__tmEducaRateLimit ?? new Map<string, RegistoTentativa>();

if (!armazenamentoGlobal.__tmEducaRateLimit) {
  armazenamentoGlobal.__tmEducaRateLimit = mapaTentativas;
}

const LIMITE_CHAVES_MEMORIA = 5000;

function limparExpirados(agora: number) {
  if (mapaTentativas.size < LIMITE_CHAVES_MEMORIA) return;
  for (const [chave, reg] of mapaTentativas.entries()) {
    if (reg.expiraEm <= agora) {
      mapaTentativas.delete(chave);
    }
  }
}

/**
 * Obtém o endereço IP mais provável do cliente a partir dos cabeçalhos HTTP.
 */
export async function obterIpCliente(): Promise<string> {
  try {
    const h = await headers();
    const forwarded = h.get("x-forwarded-for");
    if (forwarded) {
      return forwarded.split(",")[0].trim();
    }
    return h.get("x-real-ip")?.trim() || "ip-desconhecido";
  } catch {
    return "ip-desconhecido";
  }
}

/**
 * Aplica controlo de taxa (Rate Limiting) contra ataques de força bruta.
 */
export function verificarLimiteTentativas(
  chave: string,
  maxTentativas: number,
  janelaMs: number,
): { permitido: boolean; minutosRestantes: number } {
  const agora = Date.now();
  limparExpirados(agora);

  const atual = mapaTentativas.get(chave);

  if (!atual || atual.expiraEm <= agora) {
    mapaTentativas.set(chave, {
      contagem: 1,
      expiraEm: agora + janelaMs,
    });
    return { permitido: true, minutosRestantes: 0 };
  }

  if (atual.contagem >= maxTentativas) {
    const msRestantes = Math.max(0, atual.expiraEm - agora);
    return {
      permitido: false,
      minutosRestantes: Math.max(1, Math.ceil(msRestantes / 60000)),
    };
  }

  atual.contagem += 1;
  mapaTentativas.set(chave, atual);
  return { permitido: true, minutosRestantes: 0 };
}

/** Limpa o contador de tentativas após autenticação bem-sucedida. */
export function limparLimiteTentativas(chave: string) {
  mapaTentativas.delete(chave);
}

/**
 * Sanitiza URLs de redirecionamento (callbackUrl) para impedir ataques de Open Redirect.
 * Apenas aceita caminhos relativos internos começados por "/" (nunca "//" nem domínios externos).
 */
export function sanitizarCallbackUrl(url?: string | null): string {
  if (!url) return "";
  const limpa = url.trim();
  if (!limpa.startsWith("/") || limpa.startsWith("//") || limpa.includes("\\")) {
    return "";
  }
  return limpa;
}
