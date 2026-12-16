import { baseDados } from "@/servicos/base-dados";
import { obterSessao } from "@/modulos/autenticacao/sessao";

let colunaFotoGarantida: Promise<void> | null = null;

export async function garantirColunaFotoEncarregado() {
  if (!colunaFotoGarantida) {
    colunaFotoGarantida = baseDados
      .$executeRawUnsafe(
        `ALTER TABLE perfis_encarregados ADD COLUMN IF NOT EXISTS foto_url TEXT;`,
      )
      .then(() => undefined)
      .catch((erro) => {
        colunaFotoGarantida = null;
        throw erro;
      });
  }
  await colunaFotoGarantida;
}

export async function obterFotoEncarregadoPorUtilizadorId(
  utilizadorId: string,
): Promise<string | null> {
  try {
    await garantirColunaFotoEncarregado();
    const linhas = await baseDados.$queryRaw<{ foto_url: string | null }[]>`
      SELECT foto_url
      FROM perfis_encarregados
      WHERE utilizador_id = ${utilizadorId}
      LIMIT 1
    `;
    return linhas[0]?.foto_url ?? null;
  } catch {
    return null;
  }
}

/**
 * Obtém o perfil completo do pai com os respetivos filhos e foto de perfil.
 */
export async function obterPerfilEncarregadoLogado() {
  const sessao = await obterSessao();
  if (!sessao) return null;

  const [perfil, fotoUrl] = await Promise.all([
    baseDados.perfilEncarregado.findUnique({
      where: { utilizadorId: sessao.utilizadorId },
      include: {
        utilizador: true,
        alunos: {
          where: { activo: true },
          orderBy: { criadoEm: "desc" },
        },
      },
    }),
    obterFotoEncarregadoPorUtilizadorId(sessao.utilizadorId),
  ]);

  if (!perfil) return null;

  return {
    ...perfil,
    fotoUrl,
  };
}

/**
 * Consulta de todos os pais registados na plataforma para a administração.
 */
export async function obterTodosPaissAdmin() {
  const sessao = await obterSessao();
  if (!sessao || sessao.funcao !== "ADMINISTRADOR") return [];

  return await baseDados.perfilEncarregado.findMany({
    include: {
      utilizador: true,
      alunos: {
        where: { activo: true },
      },
    },
    orderBy: { criadoEm: "desc" },
  });
}
