/**
 * Lógica central de verificação de conclusão de perfil (Onboarding obrigatório)
 * para Professores e Encarregados (Pais) da TM-Educa.
 */

export interface PassoOnboarding {
  id: string;
  titulo: string;
  descricao: string;
  concluido: boolean;
  /** Atributo data-onboarding-campo do elemento no formulário para scroll/foco guiado */
  campoAlvo: string;
}

export interface EstadoOnboarding {
  perfilCompleto: boolean;
  funcao: "PROFESSOR" | "ENCARREGADO";
  rotaPerfil: string;
  rotaInicio: string;
  totalPassos: number;
  passosConcluidos: number;
  percentual: number;
  passos: PassoOnboarding[];
}

const TELEFONES_PLACEHOLDER = new Set([
  "",
  "+244 923 000 000",
  "+244923000000",
  "923000000",
  "000000000",
]);

/**
 * Verifica se o número de telefone é real e não um placeholder automático do OAuth.
 */
export function telefoneValidoOnboarding(telefone?: string | null): boolean {
  const limpo = (telefone || "").trim();
  if (limpo.length < 9) return false;
  if (TELEFONES_PLACEHOLDER.has(limpo)) return false;
  const apenasDigitos = limpo.replace(/\D/g, "");
  if (apenasDigitos.length < 9) return false;
  if (apenasDigitos === "244923000000" || apenasDigitos === "923000000") {
    return false;
  }
  return true;
}

/**
 * Avalia se o perfil do Professor possui todas as configurações obrigatórias preenchidas.
 */
export function avaliarOnboardingProfessor(dados: {
  telefone?: string | null;
  formacaoAcademica?: string | null;
  biografia?: string | null;
  biAnexoUrl?: string | null;
  totalDisciplinas: number;
  totalZonas: number;
}): EstadoOnboarding {
  const passos: PassoOnboarding[] = [
    {
      id: "telefone",
      titulo: "Telefone / WhatsApp",
      descricao: "Informe o seu contacto telefónico real para coordenação pedagógica.",
      concluido: telefoneValidoOnboarding(dados.telefone),
      campoAlvo: "campo-telefone",
    },
    {
      id: "formacao",
      titulo: "Formação Académica",
      descricao: "Indique o seu grau académico ou curso principal.",
      concluido: (dados.formacaoAcademica || "").trim().length >= 3,
      campoAlvo: "campo-formacao",
    },
    {
      id: "biografia",
      titulo: "Apresentação Pedagógica",
      descricao: "Escreva uma breve biografia sobre a sua experiência e metodologia.",
      concluido: (dados.biografia || "").trim().length >= 10,
      campoAlvo: "campo-biografia",
    },
    {
      id: "disciplinas",
      titulo: "Disciplinas Habilitadas",
      descricao: "Selecione pelo menos uma disciplina que está apto(a) a lecionar.",
      concluido: dados.totalDisciplinas > 0,
      campoAlvo: "campo-disciplinas",
    },
    {
      id: "zonas",
      titulo: "Zonas de Atendimento",
      descricao: "Defina pelo menos um município ou modalidade onde pode dar aulas.",
      concluido: dados.totalZonas > 0,
      campoAlvo: "campo-zonas",
    },
    {
      id: "bi",
      titulo: "Bilhete de Identidade (BI)",
      descricao: "Carregue uma foto nítida ou PDF do seu BI para verificação de segurança.",
      concluido: (dados.biAnexoUrl || "").trim().length > 20,
      campoAlvo: "campo-bi",
    },
  ];

  const passosConcluidos = passos.filter((p) => p.concluido).length;
  const totalPassos = passos.length;
  const percentual = Math.round((passosConcluidos / totalPassos) * 100);

  return {
    perfilCompleto: passosConcluidos === totalPassos,
    funcao: "PROFESSOR",
    rotaPerfil: "/portal-professor/perfil",
    rotaInicio: "/portal-professor",
    totalPassos,
    passosConcluidos,
    percentual,
    passos,
  };
}

/**
 * Avalia se o perfil do Encarregado (Pai) possui todas as configurações obrigatórias preenchidas.
 */
export function avaliarOnboardingEncarregado(dados: {
  telefone?: string | null;
  profissao?: string | null;
  municipio?: string | null;
  bairro?: string | null;
  endereco?: string | null;
}): EstadoOnboarding {
  const passos: PassoOnboarding[] = [
    {
      id: "telefone",
      titulo: "Telefone de Contacto",
      descricao: "Confirme o seu número de telefone ou WhatsApp para contacto direto.",
      concluido: telefoneValidoOnboarding(dados.telefone),
      campoAlvo: "campo-telefone",
    },
    {
      id: "profissao",
      titulo: "Profissão",
      descricao: "Indique a sua área profissional para registo no seu perfil.",
      concluido: (dados.profissao || "").trim().length >= 2,
      campoAlvo: "campo-profissao",
    },
    {
      id: "municipio",
      titulo: "Município de Residência",
      descricao: "Indique o município onde reside para compatibilidade de explicadores.",
      concluido: (dados.municipio || "").trim().length >= 2,
      campoAlvo: "campo-municipio",
    },
    {
      id: "bairro",
      titulo: "Bairro",
      descricao: "Informe o seu bairro para localização das aulas ao domicílio.",
      concluido: (dados.bairro || "").trim().length >= 2,
      campoAlvo: "campo-bairro",
    },
    {
      id: "endereco",
      titulo: "Endereço Detalhado",
      descricao: "Adicione a morada e pontos de referência para contratos e aulas.",
      concluido: (dados.endereco || "").trim().length >= 5,
      campoAlvo: "campo-endereco",
    },
  ];

  const passosConcluidos = passos.filter((p) => p.concluido).length;
  const totalPassos = passos.length;
  const percentual = Math.round((passosConcluidos / totalPassos) * 100);

  return {
    perfilCompleto: passosConcluidos === totalPassos,
    funcao: "ENCARREGADO",
    rotaPerfil: "/portal-encarregado/perfil",
    rotaInicio: "/portal-encarregado",
    totalPassos,
    passosConcluidos,
    percentual,
    passos,
  };
}
