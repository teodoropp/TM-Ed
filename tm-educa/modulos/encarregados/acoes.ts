"use server";

import { baseDados } from "@/servicos/base-dados";
import { obterSessao } from "@/modulos/autenticacao/sessao";
import { garantirColunaFotoEncarregado } from "@/modulos/encarregados/consultas";
import { revalidatePath } from "next/cache";

export interface DadosPerfilEncarregadoForm {
  telefone?: string;
  nif?: string;
  municipio?: string;
  bairro?: string;
  endereco?: string;
  profissao?: string;
  fotoUrl?: string | null;
}

function validarFotoDataUrl(fotoUrl: string | null | undefined): string | null {
  if (!fotoUrl) return null;
  const limpa = fotoUrl.trim();
  if (!limpa) return null;
  if (
    !limpa.startsWith("data:image/") &&
    !limpa.startsWith("https://") &&
    !limpa.startsWith("/")
  ) {
    throw new Error("Formato de imagem inválido.");
  }
  if (limpa.length > 2_500_000) {
    throw new Error("A imagem é demasiado grande. Escolha uma foto mais leve.");
  }
  return limpa;
}

/**
 * Atualiza diretamente a foto de perfil do encarregado.
 */
export async function acaoAtualizarFotoEncarregado(fotoUrl: string | null) {
  const sessao = await obterSessao();
  if (!sessao) {
    return { sucesso: false, mensagem: "Sessão expirada." };
  }

  try {
    const fotoValidada = validarFotoDataUrl(fotoUrl);
    await garantirColunaFotoEncarregado();

    await baseDados.perfilEncarregado.upsert({
      where: { utilizadorId: sessao.utilizadorId },
      update: {},
      create: { utilizadorId: sessao.utilizadorId },
    });

    await baseDados.$executeRaw`
      UPDATE perfis_encarregados
      SET foto_url = ${fotoValidada}
      WHERE utilizador_id = ${sessao.utilizadorId}
    `;

    revalidatePath("/portal-encarregado/perfil");
    revalidatePath("/portal-encarregado/perfil/editar");
    revalidatePath("/portal-encarregado", "layout");

    return {
      sucesso: true,
      mensagem: fotoValidada
        ? "Foto de perfil atualizada com sucesso!"
        : "Foto de perfil removida.",
      fotoUrl: fotoValidada,
    };
  } catch (erro: unknown) {
    console.error("Erro ao atualizar foto de perfil do encarregado:", erro);
    return {
      sucesso: false,
      mensagem:
        erro instanceof Error
          ? erro.message
          : "Não foi possível guardar a foto de perfil.",
    };
  }
}

/**
 * Atualiza os dados de residência e contacto do pai.
 */
export async function acaoAtualizarPerfilEncarregado(
  dados: DadosPerfilEncarregadoForm
) {
  const sessao = await obterSessao();
  if (!sessao) {
    return { sucesso: false, mensagem: "Sessão expirada." };
  }

  try {
    await baseDados.$transaction(async (tx) => {
      if (dados.telefone && dados.telefone.trim().length >= 9) {
        await tx.utilizador.update({
          where: { id: sessao.utilizadorId },
          data: { telefone: dados.telefone.trim() },
        });
      }

      await tx.perfilEncarregado.upsert({
        where: { utilizadorId: sessao.utilizadorId },
        update: {
          nif: dados.nif?.trim() || null,
          municipio: dados.municipio?.trim() || null,
          bairro: dados.bairro?.trim() || null,
          endereco: dados.endereco?.trim() || null,
          profissao: dados.profissao?.trim() || null,
        },
        create: {
          utilizadorId: sessao.utilizadorId,
          nif: dados.nif?.trim() || null,
          municipio: dados.municipio?.trim() || null,
          bairro: dados.bairro?.trim() || null,
          endereco: dados.endereco?.trim() || null,
          profissao: dados.profissao?.trim() || null,
        },
      });
    });

    if (dados.fotoUrl !== undefined) {
      const fotoValidada = validarFotoDataUrl(dados.fotoUrl);
      await garantirColunaFotoEncarregado();
      await baseDados.$executeRaw`
        UPDATE perfis_encarregados
        SET foto_url = ${fotoValidada}
        WHERE utilizador_id = ${sessao.utilizadorId}
      `;
    }

    revalidatePath("/portal-encarregado/perfil");
    revalidatePath("/portal-encarregado/perfil/editar");
    revalidatePath("/portal-encarregado", "layout");

    return {
      sucesso: true,
      mensagem: "Perfil e morada atualizados com sucesso!",
    };
  } catch (erro) {
    console.error("Erro ao atualizar perfil de encarregado:", erro);
    return {
      sucesso: false,
      mensagem: "Ocorreu um erro ao atualizar os seus dados.",
    };
  }
}

/**
 * Guarda um passo individual do assistente de onboarding do encarregado (pai).
 */
export async function acaoGuardarPassoOnboardingEncarregado(dados: {
  passo: "telefone" | "profissao" | "municipio" | "bairro" | "endereco";
  valor: string;
}) {
  const sessao = await obterSessao();
  if (!sessao) {
    return { sucesso: false, mensagem: "Sessão expirada." };
  }

  const valorLimpo = (dados.valor || "").trim();
  if (!valorLimpo) {
    return { sucesso: false, mensagem: "Preencha este campo antes de avançar." };
  }

  try {
    await baseDados.$transaction(async (tx) => {
      if (dados.passo === "telefone") {
        if (valorLimpo.replace(/\D/g, "").length < 9) {
          throw new Error("Informe um número de telefone válido.");
        }
        await tx.utilizador.update({
          where: { id: sessao.utilizadorId },
          data: { telefone: valorLimpo },
        });
        return;
      }

      const campoAtualizacao: Record<string, string> = {
        [dados.passo]: valorLimpo,
      };

      await tx.perfilEncarregado.upsert({
        where: { utilizadorId: sessao.utilizadorId },
        update: campoAtualizacao,
        create: {
          utilizadorId: sessao.utilizadorId,
          ...campoAtualizacao,
        },
      });
    });

    revalidatePath("/portal-encarregado/perfil");
    revalidatePath("/portal-encarregado", "layout");

    return { sucesso: true, mensagem: "Informação guardada com sucesso." };
  } catch (erro: any) {
    console.error("Erro ao guardar passo de onboarding do encarregado:", erro);
    return {
      sucesso: false,
      mensagem: erro?.message || "Não foi possível guardar este passo.",
    };
  }
}
