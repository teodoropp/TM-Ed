/** @format */

import crypto from "crypto";
import * as webpush from "web-push";
import { baseDados } from "@/servicos/base-dados";

export interface DadosSubscricaoPush {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface NotificacaoItem {
  id: string;
  utilizadorId: string;
  titulo: string;
  mensagem: string;
  url: string;
  tipo: string;
  lida: boolean;
  criadoEm: string;
}

interface LinhaSubscricao {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
}

interface LinhaNotificacao {
  id: string;
  utilizador_id: string;
  titulo: string;
  mensagem: string;
  url: string;
  tipo: string;
  lida: boolean;
  criado_em: Date | string;
}

let tabelasProntas: Promise<void> | null = null;
let vapidConfigurado = false;

function configurarVapid(): boolean {
  if (vapidConfigurado) return true;

  const publica = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const privada = process.env.VAPID_PRIVATE_KEY?.trim();
  const assunto = process.env.VAPID_SUBJECT?.trim() || "mailto:suporte@tmeduca.ao";

  if (!publica || !privada) {
    return false;
  }

  webpush.setVapidDetails(assunto, publica, privada);
  vapidConfigurado = true;
  return true;
}

/**
 * Garante que as tabelas de notificações e subscrições Push existem no PostgreSQL.
 */
export async function garantirTabelasNotificacoes() {
  if (!tabelasProntas) {
    tabelasProntas = (async () => {
      await baseDados.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS subscricoes_push (
          id TEXT PRIMARY KEY,
          utilizador_id TEXT NOT NULL,
          endpoint TEXT NOT NULL UNIQUE,
          p256dh TEXT NOT NULL,
          auth TEXT NOT NULL,
          user_agent TEXT,
          criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await baseDados.$executeRawUnsafe(`
        CREATE INDEX IF NOT EXISTS idx_subscricoes_push_utilizador
          ON subscricoes_push (utilizador_id);
      `);
      await baseDados.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS notificacoes_utilizador (
          id TEXT PRIMARY KEY,
          utilizador_id TEXT NOT NULL,
          titulo TEXT NOT NULL,
          mensagem TEXT NOT NULL,
          url TEXT NOT NULL DEFAULT '/portal-encarregado',
          tipo TEXT NOT NULL DEFAULT 'geral',
          lida BOOLEAN NOT NULL DEFAULT FALSE,
          criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await baseDados.$executeRawUnsafe(`
        CREATE INDEX IF NOT EXISTS idx_notificacoes_utilizador_uid_data
          ON notificacoes_utilizador (utilizador_id, criado_em DESC);
      `);
    })().catch((erro) => {
      tabelasProntas = null;
      throw erro;
    });
  }
  await tabelasProntas;
}

/** Guarda ou atualiza a subscrição Web Push do telemóvel/navegador do utilizador. */
export async function registarSubscricaoPush(
  utilizadorId: string,
  subscricao: DadosSubscricaoPush,
  userAgent?: string | null,
) {
  await garantirTabelasNotificacoes();
  const id = crypto.randomUUID();

  await baseDados.$executeRaw`
    INSERT INTO subscricoes_push (id, utilizador_id, endpoint, p256dh, auth, user_agent, criado_em, atualizado_em)
    VALUES (${id}, ${utilizadorId}, ${subscricao.endpoint}, ${subscricao.keys.p256dh}, ${subscricao.keys.auth}, ${userAgent ?? null}, NOW(), NOW())
    ON CONFLICT (endpoint)
    DO UPDATE SET
      utilizador_id = EXCLUDED.utilizador_id,
      p256dh = EXCLUDED.p256dh,
      auth = EXCLUDED.auth,
      user_agent = EXCLUDED.user_agent,
      atualizado_em = NOW()
  `;
}

/** Remove a subscrição Push de um dispositivo específico. */
export async function removerSubscricaoPush(utilizadorId: string, endpoint: string) {
  await garantirTabelasNotificacoes();
  await baseDados.$executeRaw`
    DELETE FROM subscricoes_push
    WHERE utilizador_id = ${utilizadorId} AND endpoint = ${endpoint}
  `;
}

/** Conta quantos dispositivos têm Push ativo para o utilizador. */
export async function contarDispositivosPush(utilizadorId: string): Promise<number> {
  await garantirTabelasNotificacoes();
  const linhas = await baseDados.$queryRaw<{ total: bigint | number }[]>`
    SELECT COUNT(*)::bigint AS total
    FROM subscricoes_push
    WHERE utilizador_id = ${utilizadorId}
  `;
  return Number(linhas[0]?.total ?? 0);
}

/** Lista as notificações recentes do utilizador. */
export async function listarNotificacoesUtilizador(
  utilizadorId: string,
  limite = 20,
): Promise<{ itens: NotificacaoItem[]; naoLidas: number }> {
  await garantirTabelasNotificacoes();

  const linhas = await baseDados.$queryRaw<LinhaNotificacao[]>`
    SELECT id, utilizador_id, titulo, mensagem, url, tipo, lida, criado_em
    FROM notificacoes_utilizador
    WHERE utilizador_id = ${utilizadorId}
    ORDER BY criado_em DESC
    LIMIT ${limite}
  `;

  const contagem = await baseDados.$queryRaw<{ total: bigint | number }[]>`
    SELECT COUNT(*)::bigint AS total
    FROM notificacoes_utilizador
    WHERE utilizador_id = ${utilizadorId} AND lida = FALSE
  `;

  return {
    itens: linhas.map((l) => ({
      id: l.id,
      utilizadorId: l.utilizador_id,
      titulo: l.titulo,
      mensagem: l.mensagem,
      url: l.url,
      tipo: l.tipo,
      lida: l.lida,
      criadoEm:
        l.criado_em instanceof Date
          ? l.criado_em.toISOString()
          : String(l.criado_em),
    })),
    naoLidas: Number(contagem[0]?.total ?? 0),
  };
}

/** Marca uma ou todas as notificações do utilizador como lidas. */
export async function marcarNotificacoesComoLidas(
  utilizadorId: string,
  notificacaoId?: string,
) {
  await garantirTabelasNotificacoes();
  if (notificacaoId) {
    await baseDados.$executeRaw`
      UPDATE notificacoes_utilizador
      SET lida = TRUE
      WHERE id = ${notificacaoId} AND utilizador_id = ${utilizadorId}
    `;
  } else {
    await baseDados.$executeRaw`
      UPDATE notificacoes_utilizador
      SET lida = TRUE
      WHERE utilizador_id = ${utilizadorId} AND lida = FALSE
    `;
  }
}

/**
 * Cria a notificação na base de dados e envia Push imediato para todos os
 * telemóveis/navegadores subscritos do utilizador.
 */
export async function criarEEnviarNotificacao({
  utilizadorId,
  titulo,
  mensagem,
  url = "/portal-encarregado",
  tipo = "geral",
  tag,
}: {
  utilizadorId: string;
  titulo: string;
  mensagem: string;
  url?: string;
  tipo?: string;
  tag?: string;
}): Promise<{ notificacaoId: string; enviados: number; falhas: number }> {
  await garantirTabelasNotificacoes();

  const notificacaoId = crypto.randomUUID();
  await baseDados.$executeRaw`
    INSERT INTO notificacoes_utilizador (id, utilizador_id, titulo, mensagem, url, tipo, lida, criado_em)
    VALUES (${notificacaoId}, ${utilizadorId}, ${titulo}, ${mensagem}, ${url}, ${tipo}, FALSE, NOW())
  `;

  if (!configurarVapid()) {
    return { notificacaoId, enviados: 0, falhas: 0 };
  }

  const subscricoes = await baseDados.$queryRaw<LinhaSubscricao[]>`
    SELECT id, endpoint, p256dh, auth
    FROM subscricoes_push
    WHERE utilizador_id = ${utilizadorId}
  `;

  if (subscricoes.length === 0) {
    return { notificacaoId, enviados: 0, falhas: 0 };
  }

  const payload = JSON.stringify({
    titulo,
    mensagem,
    url,
    tag: tag || `tm-educa-${tipo}-${notificacaoId}`,
  });

  let enviados = 0;
  let falhas = 0;

  await Promise.all(
    subscricoes.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.p256dh,
              auth: sub.auth,
            },
          },
          payload,
        );
        enviados += 1;
      } catch (erro: unknown) {
        falhas += 1;
        const statusCode =
          typeof erro === "object" && erro !== null && "statusCode" in erro
            ? Number((erro as { statusCode?: number }).statusCode)
            : 0;
        // Subscrição expirada ou revogada pelo dispositivo: limpa automaticamente
        if (statusCode === 404 || statusCode === 410) {
          await baseDados.$executeRaw`
            DELETE FROM subscricoes_push WHERE id = ${sub.id}
          `.catch(() => undefined);
        }
      }
    }),
  );

  return { notificacaoId, enviados, falhas };
}
