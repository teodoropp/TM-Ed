"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  CheckCircle2,
  Lock,
  ArrowRight,
  MailCheck,
  X,
  ChevronRight,
  ChevronLeft,
  ShieldAlert,
  Loader2,
  Upload,
  FileText,
  ShieldCheck,
} from "lucide-react";
import {
  telefoneValidoOnboarding,
  type EstadoOnboarding,
} from "@/modulos/autenticacao/onboarding";
import { acaoGuardarPassoOnboardingProfessor } from "@/modulos/professores/acoes";
import { acaoGuardarPassoOnboardingEncarregado } from "@/modulos/encarregados/acoes";
import { cn } from "@/lib/utils";

export interface DadosIniciaisOnboardingProfessor {
  telefone: string;
  formacaoAcademica: string;
  anosExperiencia: number;
  biografia: string;
  disciplinasIds: string[];
  municipios: string[];
  biNumero: string;
  biAnexoUrl: string;
  disciplinasDisponiveis: Array<{ id: string; nome: string }>;
}

export interface DadosIniciaisOnboardingEncarregado {
  telefone: string;
  profissao: string;
  municipio: string;
  bairro: string;
  endereco: string;
}

interface GuiaOnboardingPortalProps {
  estado: EstadoOnboarding;
  nomeUtilizador?: string | null;
  emailUtilizador?: string | null;
  dadosProfessor?: DadosIniciaisOnboardingProfessor;
  dadosEncarregado?: DadosIniciaisOnboardingEncarregado;
  children: React.ReactNode;
}

const OPCAO_TODA_LUANDA =
  "Toda a Província de Luanda (Sem restrição de bairros)";

const MUNICIPIOS_LUANDA = [
  "Luanda (Ingombota, Maianga, Alvalade, Maculusso, Samba, Sambizanga, Rangel, Miramar, Ilha)",
  "Talatona (Benfica, Camama, Cidade Universitária, Morro Bento, Lar do Patriota, Futungo)",
  "Belas (Centralidade do Kilamba, Morro dos Veados, Ramiros, Vila Verde, Barra do Cuanza)",
  "Kilamba Kiaxi (Golf 1 e 2, Palanca, Projecto Nova Vida, Sapú, Calemba 2)",
  "Viana (Zango 1 a 5 e 8000, Estalagem, Vila de Viana, Capalanga, Baía, Kikuxi)",
  "Cazenga (Hoji-ya-Henda, Tala Hadi, Cazenga Popular, Kalawenda)",
  "Cacuaco (Centralidade do Sequele, Kikolo, Vidrul, Funda, Vila de Cacuaco)",
  "Icolo e Bengo (Catete, Bom Jesus, Calomboloca, Cabiri)",
  "Quiçama (Muxima, Demba Chio, Cabo Ledo)",
  "Aulas Online (Acesso Remoto Sem Limitação Geográfica)",
];

/**
 * Dispara aviso visual quando o utilizador tenta clicar numa secção bloqueada do menu.
 */
export function notificarFuncionalidadeBloqueada(rotulo: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("tm-onboarding-bloqueado", { detail: { rotulo } })
  );
}

export function GuiaOnboardingPortal({
  estado,
  nomeUtilizador,
  emailUtilizador,
  dadosProfessor,
  dadosEncarregado,
  children,
}: GuiaOnboardingPortalProps) {
  const pathname = usePathname();
  const router = useRouter();

  const ehProfessor = estado.funcao === "PROFESSOR";
  const primeiroNome =
    (nomeUtilizador || (ehProfessor ? "Professor" : "Encarregado"))
      .trim()
      .split(" ")[0] || "Utilizador";

  const estaNaPaginaPerfil =
    pathname === estado.rotaPerfil ||
    pathname?.startsWith(`${estado.rotaPerfil}/`);

  // Estado local espelhado dos passos para atualização imediata na barra superior
  const [concluidosMapa, setConcluidosMapa] = React.useState<
    Record<string, boolean>
  >(() => {
    const mapa: Record<string, boolean> = {};
    for (const p of estado.passos) {
      mapa[p.id] = p.concluido;
    }
    return mapa;
  });

  React.useEffect(() => {
    const mapa: Record<string, boolean> = {};
    for (const p of estado.passos) {
      mapa[p.id] = p.concluido;
    }
    setConcluidosMapa(mapa);
  }, [estado.passos]);

  const passosAtuais = React.useMemo(
    () =>
      estado.passos.map((p) => ({
        ...p,
        concluido: Boolean(concluidosMapa[p.id]),
      })),
    [estado.passos, concluidosMapa]
  );

  const passosConcluidosCount = passosAtuais.filter((p) => p.concluido).length;
  const totalPassos = passosAtuais.length;
  const percentualAtual = Math.round((passosConcluidosCount / totalPassos) * 100);
  const tudoConcluido = passosConcluidosCount === totalPassos;

  // Estados dos campos dentro do modal wizard
  const [telefone, setTelefone] = React.useState(() => {
    const tel = (
      ehProfessor ? dadosProfessor?.telefone : dadosEncarregado?.telefone
    )?.trim() || "";
    return tel === "+244 923 000 000" ? "" : tel;
  });

  // Campos Professor
  const [formacaoAcademica, setFormacaoAcademica] = React.useState(
    dadosProfessor?.formacaoAcademica || ""
  );
  const [anosExperiencia, setAnosExperiencia] = React.useState(
    dadosProfessor?.anosExperiencia ?? 0
  );
  const [biografia, setBiografia] = React.useState(
    dadosProfessor?.biografia || ""
  );
  const [disciplinasIds, setDisciplinasIds] = React.useState<string[]>(
    dadosProfessor?.disciplinasIds || []
  );
  const [municipios, setMunicipios] = React.useState<string[]>(
    dadosProfessor?.municipios || []
  );
  const [biNumero, setBiNumero] = React.useState(dadosProfessor?.biNumero || "");
  const [biAnexoUrl, setBiAnexoUrl] = React.useState(
    dadosProfessor?.biAnexoUrl || ""
  );
  const [biNomeFicheiro, setBiNomeFicheiro] = React.useState("");

  // Campos Encarregado
  const [profissao, setProfissao] = React.useState(
    dadosEncarregado?.profissao || ""
  );
  const [municipio, setMunicipio] = React.useState(
    dadosEncarregado?.municipio || ""
  );
  const [bairro, setBairro] = React.useState(dadosEncarregado?.bairro || "");
  const [endereco, setEndereco] = React.useState(
    dadosEncarregado?.endereco || ""
  );

  // Controlo do Modal Passo a Passo
  const [modalAberto, setModalAberto] = React.useState(false);
  const [indiceAtivo, setIndiceAtivo] = React.useState(0);
  const [guardando, setGuardando] = React.useState(false);
  const [erroModal, setErroModal] = React.useState<string | null>(null);
  const [avisoBloqueio, setAvisoBloqueio] = React.useState<string | null>(null);

  // Redirecionamento automático para a página de perfil enquanto incompleto
  React.useEffect(() => {
    if (!tudoConcluido && pathname && !estaNaPaginaPerfil) {
      router.replace(`${estado.rotaPerfil}?onboarding=1`);
    }
  }, [tudoConcluido, pathname, estaNaPaginaPerfil, estado.rotaPerfil, router]);

  // Abre automaticamente no primeiro passo pendente quando o utilizador acaba de se registar (?onboarding=1)
  React.useEffect(() => {
    if (tudoConcluido || !estaNaPaginaPerfil) return;
    try {
      const chave = `tm_onboarding_modal_auto_${estado.funcao}`;
      const params = new URLSearchParams(window.location.search);
      const forcar = params.get("onboarding") === "1";
      const jaAbriu = window.sessionStorage.getItem(chave);

      if (forcar && !jaAbriu) {
        const primeiroPendenteIdx = passosAtuais.findIndex((p) => !p.concluido);
        setIndiceAtivo(primeiroPendenteIdx >= 0 ? primeiroPendenteIdx : 0);
        setModalAberto(true);
        window.sessionStorage.setItem(chave, "1");
      }
    } catch {
      // ignora
    }
  }, [tudoConcluido, estaNaPaginaPerfil, estado.funcao, passosAtuais]);

  // Escuta cliques em funcionalidades bloqueadas do menu lateral
  React.useEffect(() => {
    function aoTentarAcederBloqueado(e: Event) {
      const custom = e as CustomEvent<{ rotulo?: string }>;
      const rotulo = custom.detail?.rotulo || "esta funcionalidade";
      setAvisoBloqueio(
        `«${rotulo}» está temporariamente bloqueada. Termine primeiro as configurações obrigatórias do seu perfil.`
      );
    }

    window.addEventListener("tm-onboarding-bloqueado", aoTentarAcederBloqueado);
    return () =>
      window.removeEventListener(
        "tm-onboarding-bloqueado",
        aoTentarAcederBloqueado
      );
  }, []);

  React.useEffect(() => {
    if (!avisoBloqueio) return;
    const timer = setTimeout(() => setAvisoBloqueio(null), 5000);
    return () => clearTimeout(timer);
  }, [avisoBloqueio]);

  function abrirNoPasso(indice: number) {
    setErroModal(null);
    setIndiceAtivo(indice);
    setModalAberto(true);
  }

  function abrirProximoPendente() {
    const idx = passosAtuais.findIndex((p) => !p.concluido);
    abrirNoPasso(idx >= 0 ? idx : 0);
  }

  const passoAtual = passosAtuais[indiceAtivo] || passosAtuais[0];

  // Valida se o passo aberto no modal já está preenchido para mostrar o botão "Seguinte"
  function passoAtualValido(): boolean {
    if (!passoAtual) return false;
    switch (passoAtual.id) {
      case "telefone":
        return telefoneValidoOnboarding(telefone);
      case "formacao":
        return formacaoAcademica.trim().length >= 3;
      case "biografia":
        return biografia.trim().length >= 10;
      case "disciplinas":
        return disciplinasIds.length > 0;
      case "zonas":
        return municipios.length > 0;
      case "bi":
        return biAnexoUrl.trim().length > 20;
      case "profissao":
        return profissao.trim().length >= 2;
      case "municipio":
        return municipio.trim().length >= 2;
      case "bairro":
        return bairro.trim().length >= 2;
      case "endereco":
        return endereco.trim().length >= 5;
      default:
        return false;
    }
  }

  const podeAvancar = passoAtualValido();

  function tratarUploadBI(e: React.ChangeEvent<HTMLInputElement>) {
    const ficheiro = e.target.files?.[0];
    if (!ficheiro) return;
    setErroModal(null);

    const tiposPermitidos = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];
    if (!tiposPermitidos.includes(ficheiro.type)) {
      setErroModal(
        "Formato inválido. Carregue uma imagem (JPG, PNG, WEBP) ou um ficheiro PDF."
      );
      return;
    }

    if (ficheiro.size > 5 * 1024 * 1024) {
      setErroModal("O ficheiro excede o limite de 5 MB.");
      return;
    }

    setBiNomeFicheiro(ficheiro.name);
    const leitor = new FileReader();
    leitor.onload = () => {
      if (typeof leitor.result === "string") {
        setBiAnexoUrl(leitor.result);
      }
    };
    leitor.readAsDataURL(ficheiro);
  }

  async function guardarEAvancar() {
    if (!passoAtual || !podeAvancar) return;
    setGuardando(true);
    setErroModal(null);

    try {
      let resultado: { sucesso: boolean; mensagem: string };

      if (ehProfessor) {
        resultado = await acaoGuardarPassoOnboardingProfessor({
          passo: passoAtual.id as
            | "telefone"
            | "formacao"
            | "biografia"
            | "disciplinas"
            | "zonas"
            | "bi",
          telefone,
          formacaoAcademica,
          anosExperiencia,
          biografia,
          disciplinasIds,
          municipios,
          biNumero,
          biAnexoUrl,
        });
      } else {
        const valorMap: Record<string, string> = {
          telefone,
          profissao,
          municipio,
          bairro,
          endereco,
        };
        resultado = await acaoGuardarPassoOnboardingEncarregado({
          passo: passoAtual.id as
            | "telefone"
            | "profissao"
            | "municipio"
            | "bairro"
            | "endereco",
          valor: valorMap[passoAtual.id] || "",
        });
      }

      if (!resultado.sucesso) {
        setErroModal(resultado.mensagem);
        setGuardando(false);
        return;
      }

      // Atualiza imediatamente o estado do passo na barra superior
      const novoMapa = {
        ...concluidosMapa,
        [passoAtual.id]: true,
      };
      setConcluidosMapa(novoMapa);
      setGuardando(false);

      const todosCompletosAgora = estado.passos.every((p) => novoMapa[p.id]);

      if (todosCompletosAgora) {
        setModalAberto(false);
        router.refresh();
        window.location.reload();
        return;
      }

      // Avança para o próximo passo na ordem (ou próximo pendente)
      if (indiceAtivo < totalPassos - 1) {
        setIndiceAtivo(indiceAtivo + 1);
      } else {
        const proximoPendente = estado.passos.findIndex((p) => !novoMapa[p.id]);
        if (proximoPendente >= 0) {
          setIndiceAtivo(proximoPendente);
        }
      }

      router.refresh();
    } catch {
      setErroModal("Ocorreu um erro ao guardar. Tente novamente.");
      setGuardando(false);
    }
  }

  // Assim que terminar tudo, a parte de cima desaparece automaticamente
  if (tudoConcluido) {
    return <>{children}</>;
  }

  // Bloqueio total de conteúdo fora da página de perfil
  if (!estaNaPaginaPerfil) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-4">
        <div className="w-full max-w-lg rounded-[5px] border border-slate-300 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
          <div className="mx-auto mb-4 flex justify-center">
            <Lock className="h-7 w-7 text-[#0A192F] dark:text-slate-200" />
          </div>
          <h2 className="text-xl font-semibold text-black dark:text-white">
            Complete o seu perfil para continuar
          </h2>
          <p className="mt-2 text-sm text-neutral-800 dark:text-slate-300">
            Antes de aceder às restantes funcionalidades da plataforma TM-Educa,
            precisa de concluir as configurações obrigatórias do seu perfil (
            {passosConcluidosCount} de {totalPassos} concluídas).
          </p>
          <button
            type="button"
            onClick={() => router.replace(`${estado.rotaPerfil}?onboarding=1`)}
            className="mt-6 inline-flex items-center gap-2 rounded-[5px] border border-[#FF2D75] bg-transparent px-5 py-2.5 text-sm font-medium text-[#FF2D75] dark:text-white transition-all duration-500 ease-in-out hover:bg-[#FF2D75] hover:text-white cursor-pointer"
          >
            <span>Ir para o Meu Perfil</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  const cobreTodaLuanda = municipios.includes(OPCAO_TODA_LUANDA);
  const proximoPassoPendenteRestante = estado.passos.filter(
    (p) => !concluidosMapa[p.id] && p.id !== passoAtual?.id
  ).length;
  const ehUltimoPendente = proximoPassoPendenteRestante === 0;

  return (
    <>
      {/* TOAST DE AVISO QUANDO CLICA NUMA SECÇÃO BLOQUEADA */}
      {avisoBloqueio && (
        <div className="fixed bottom-5 right-5 z-[90] max-w-md">
          <div className="flex items-start gap-3 rounded-[5px] border border-slate-300 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-[#0A192F]">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#FF2D75]" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-black dark:text-white">
                Funcionalidade bloqueada
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-neutral-800 dark:text-slate-300">
                {avisoBloqueio}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAvisoBloqueio(null)}
              className="text-neutral-700 hover:text-black dark:text-slate-400 dark:hover:text-white cursor-pointer"
              aria-label="Fechar aviso"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* CARD SUPERIOR DE CONFIGURAÇÃO OBRIGATÓRIA */}
      <div className="mx-auto mb-6 max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[5px] border border-slate-300 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#07182E]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center rounded-[4px] border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#0A192F] dark:border-slate-700 dark:bg-[#0A192F] dark:text-slate-200">
                  Configuração Inicial Obrigatória
                </span>
                <span className="text-xs font-semibold text-black dark:text-slate-300">
                  {passosConcluidosCount} de {totalPassos} concluídos (
                  {percentualAtual}%)
                </span>
              </div>

              <h2 className="text-base font-semibold text-black dark:text-white">
                Olá, {primeiroNome}! Termine o seu perfil para desbloquear toda a
                plataforma.
              </h2>
              <p className="text-xs text-neutral-800 dark:text-slate-400">
                Clique em qualquer opção abaixo para preencher passo a passo. Assim
                que terminar todas, esta barra desaparecerá automaticamente.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={abrirProximoPendente}
                className="inline-flex items-center gap-2 rounded-[5px] border border-[#FF2D75] bg-transparent px-4 py-2.5 text-xs font-semibold text-[#FF2D75] dark:text-white transition-all duration-500 ease-in-out hover:bg-[#FF2D75] hover:text-white cursor-pointer"
              >
                <span>Preencher próximo passo</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Barra de Progresso */}
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-[3px] bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-[3px] bg-[#0A192F] dark:bg-[#FF2D75] transition-all duration-500"
              style={{ width: `${Math.max(5, percentualAtual)}%` }}
            />
          </div>

          {/* Botões dos Passos */}
          <div
            className={cn(
              "mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2",
              totalPassos >= 6 ? "lg:grid-cols-6" : "lg:grid-cols-5"
            )}
          >
            {passosAtuais.map((passo, indice) => (
              <button
                key={passo.id}
                type="button"
                onClick={() => abrirNoPasso(indice)}
                className={cn(
                  "flex items-center gap-2 rounded-[5px] border px-3 py-2.5 text-left text-xs transition-all duration-300 cursor-pointer",
                  passo.concluido
                    ? "border-slate-300 bg-slate-50 text-black font-semibold dark:border-slate-700 dark:bg-[#0A192F] dark:text-slate-100"
                    : "border-slate-300 bg-white text-black hover:border-[#FF2D75] dark:border-slate-800 dark:bg-[#0A192F]/50 dark:text-slate-300 dark:hover:border-[#FF2D75]"
                )}
              >
                {passo.concluido ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF2D75]" />
                ) : (
                  <span className="text-[11px] font-bold text-[#0A192F] dark:text-slate-400 shrink-0">
                    {indice + 1}.
                  </span>
                )}
                <span className="truncate font-medium">{passo.titulo}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* CONTEÚDO DA PÁGINA DE PERFIL */}
      {children}

      {/* MODAL INTERATIVO DE PREENCHIMENTO PASSO A PASSO */}
      {modalAberto && passoAtual && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-[2px]"
            onClick={() => !guardando && setModalAberto(false)}
          />

          <div className="relative z-[101] w-full max-w-xl overflow-hidden rounded-[5px] border border-slate-300 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#07182E]">
            <div className="p-6 max-h-[85vh] overflow-y-auto">
              {/* Cabeçalho do Modal */}
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-[4px] border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#0A192F] dark:border-slate-700 dark:bg-[#0A192F] dark:text-slate-200">
                      Passo {indiceAtivo + 1} de {totalPassos}
                    </span>
                    {passoAtual.concluido && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-black dark:text-slate-200">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#FF2D75]" />
                        Preenchido
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-black dark:text-white">
                    {passoAtual.titulo}
                  </h3>
                  <p className="text-xs text-neutral-800 dark:text-slate-400">
                    {passoAtual.descricao}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={guardando}
                  onClick={() => setModalAberto(false)}
                  className="rounded-[4px] p-1.5 text-neutral-700 hover:bg-slate-100 hover:text-black dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                  aria-label="Fechar modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Aviso de e-mail enviado no primeiro passo */}
              {indiceAtivo === 0 && emailUtilizador && (
                <div className="mt-4 flex items-start gap-2.5 rounded-[5px] border border-slate-300 bg-slate-50 p-3 text-xs text-black dark:border-slate-700 dark:bg-[#0A192F] dark:text-slate-200">
                  <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FF2D75]" />
                  <span>
                    Enviámos um e-mail de boas-vindas para{" "}
                    <strong>{emailUtilizador}</strong>.
                  </span>
                </div>
              )}

              {/* Erro de validação */}
              {erroModal && (
                <div className="mt-4 rounded-[5px] border border-[#FF2D75] bg-[#FF2D75]/10 p-3 text-xs font-medium text-black dark:text-rose-200">
                  {erroModal}
                </div>
              )}

              {/* CONTEÚDO DO FORMULÁRIO PARA O PASSO ATUAL */}
              <div className="mt-5 space-y-4">
                {passoAtual.id === "telefone" && (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-black dark:text-slate-200">
                      Número de Telefone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      placeholder="Ex.: +244 923 456 789"
                      autoFocus
                      className="w-full h-11 rounded-[5px] border border-slate-400 bg-white px-3.5 text-sm text-black placeholder:text-neutral-500 focus:border-[#FF2D75] focus:outline-none dark:border-slate-600 dark:bg-[#0A192F] dark:text-white dark:placeholder:text-slate-400"
                    />
                    <p className="text-[11px] text-neutral-700 dark:text-slate-400">
                      Digite um número real com pelo menos 9 dígitos para contacto
                      direto.
                    </p>
                  </div>
                )}

                {passoAtual.id === "formacao" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-black dark:text-slate-200">
                        Formação Académica / Habilitações *
                      </label>
                      <input
                        type="text"
                        value={formacaoAcademica}
                        onChange={(e) => setFormacaoAcademica(e.target.value)}
                        placeholder="Ex.: Licenciatura em Ensino da Matemática (ISCED-Luanda)"
                        autoFocus
                        className="w-full h-11 rounded-[5px] border border-slate-400 bg-white px-3.5 text-sm text-black placeholder:text-neutral-500 focus:border-[#FF2D75] focus:outline-none dark:border-slate-600 dark:bg-[#0A192F] dark:text-white dark:placeholder:text-slate-400"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-black dark:text-slate-200">
                        Anos de Experiência
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={50}
                        value={anosExperiencia}
                        onChange={(e) =>
                          setAnosExperiencia(Number(e.target.value) || 0)
                        }
                        className="w-full h-11 rounded-[5px] border border-slate-400 bg-white px-3.5 text-sm text-black focus:border-[#FF2D75] focus:outline-none dark:border-slate-600 dark:bg-[#0A192F] dark:text-white"
                      />
                    </div>
                  </div>
                )}

                {passoAtual.id === "biografia" && (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-black dark:text-slate-200">
                      Apresentação Pedagógica (mínimo 10 caracteres) *
                    </label>
                    <textarea
                      rows={5}
                      value={biografia}
                      onChange={(e) => setBiografia(e.target.value)}
                      placeholder="Descreva a sua experiência, metodologia de ensino e como acompanha os seus alunos..."
                      autoFocus
                      className="w-full rounded-[5px] border border-slate-400 bg-white p-3.5 text-sm text-black placeholder:text-neutral-500 focus:border-[#FF2D75] focus:outline-none dark:border-slate-600 dark:bg-[#0A192F] dark:text-white dark:placeholder:text-slate-400"
                    />
                  </div>
                )}

                {passoAtual.id === "disciplinas" && (
                  <div className="space-y-3">
                    <p className="text-xs font-medium text-black dark:text-slate-200">
                      Selecione pelo menos uma disciplina que leciona:
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 max-h-60 overflow-y-auto pr-1">
                      {(dadosProfessor?.disciplinasDisponiveis || []).map(
                        (disc) => {
                          const marcada = disciplinasIds.includes(disc.id);
                          return (
                            <button
                              key={disc.id}
                              type="button"
                              onClick={() =>
                                setDisciplinasIds((prev) =>
                                  prev.includes(disc.id)
                                    ? prev.filter((id) => id !== disc.id)
                                    : [...prev, disc.id]
                                )
                              }
                              className={cn(
                                "flex items-center gap-2.5 rounded-[5px] border p-3 text-left text-xs transition-colors cursor-pointer",
                                marcada
                                  ? "border-[#FF2D75] bg-[#FF2D75]/10 text-black font-semibold dark:text-white"
                                  : "border-slate-300 bg-white text-black hover:border-[#0A192F] dark:border-slate-700 dark:bg-[#0A192F] dark:text-slate-200"
                              )}
                            >
                              <input
                                type="checkbox"
                                checked={marcada}
                                readOnly
                                className="h-4 w-4 accent-[#FF2D75]"
                              />
                              <span>{disc.nome}</span>
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                )}

                {passoAtual.id === "zonas" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-black dark:text-slate-200">
                        Escolha onde pode dar aulas:
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setMunicipios(
                            cobreTodaLuanda
                              ? []
                              : [OPCAO_TODA_LUANDA, ...MUNICIPIOS_LUANDA]
                          )
                        }
                        className="text-xs font-semibold text-[#FF2D75] hover:underline cursor-pointer"
                      >
                        {cobreTodaLuanda
                          ? "Desmarcar tudo"
                          : "Selecionar Toda Luanda"}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto pr-1">
                      {MUNICIPIOS_LUANDA.map((m) => {
                        const marcada = municipios.includes(m);
                        return (
                          <button
                            key={m}
                            type="button"
                            onClick={() =>
                              setMunicipios((prev) => {
                                const existe = prev.includes(m);
                                let novo = existe
                                  ? prev.filter((item) => item !== m)
                                  : [...prev, m];
                                if (existe && novo.includes(OPCAO_TODA_LUANDA)) {
                                  novo = novo.filter(
                                    (item) => item !== OPCAO_TODA_LUANDA
                                  );
                                }
                                return novo;
                              })
                            }
                            className={cn(
                              "flex items-start gap-2.5 rounded-[5px] border p-2.5 text-left text-xs transition-colors cursor-pointer",
                              marcada
                                ? "border-[#FF2D75] bg-[#FF2D75]/10 text-black font-semibold dark:text-white"
                                : "border-slate-300 bg-white text-black hover:border-[#0A192F] dark:border-slate-700 dark:bg-[#0A192F] dark:text-slate-200"
                            )}
                          >
                            <input
                              type="checkbox"
                              checked={marcada}
                              readOnly
                              className="mt-0.5 h-4 w-4 accent-[#FF2D75]"
                            />
                            <span>{m}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {passoAtual.id === "bi" && (
                  <div className="space-y-4">
                    <div className="flex items-start gap-2.5 rounded-[5px] border border-slate-300 bg-slate-50 p-3 text-xs text-black dark:border-slate-700 dark:bg-[#0A192F] dark:text-slate-200">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FF2D75]" />
                      <span>
                        Para maior segurança das famílias e validação da sua conta
                        de explicador, apresente o seu{" "}
                        <strong>Bilhete de Identidade (foto ou PDF)</strong>.
                      </span>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-black dark:text-slate-200">
                        Número do Bilhete de Identidade (Opcional)
                      </label>
                      <input
                        type="text"
                        value={biNumero}
                        onChange={(e) => setBiNumero(e.target.value)}
                        placeholder="Ex.: 004512389LA042"
                        className="w-full h-11 rounded-[5px] border border-slate-400 bg-white px-3.5 text-sm text-black placeholder:text-neutral-500 focus:border-[#FF2D75] focus:outline-none dark:border-slate-600 dark:bg-[#0A192F] dark:text-white dark:placeholder:text-slate-400"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-black dark:text-slate-200">
                        Anexo do BI (Foto JPG/PNG ou PDF — máx. 5 MB) *
                      </label>

                      <label className="flex flex-col items-center justify-center gap-2 rounded-[5px] border-2 border-dashed border-slate-400 bg-slate-50 p-5 text-center transition-colors hover:border-[#FF2D75] hover:bg-[#FF2D75]/5 cursor-pointer dark:border-slate-600 dark:bg-[#0A192F]/70">
                        <Upload className="h-6 w-6 text-[#FF2D75]" />
                        <span className="text-xs font-semibold text-black dark:text-white">
                          {biAnexoUrl
                            ? "Substituir foto ou PDF do BI"
                            : "Clique para carregar foto ou PDF do BI"}
                        </span>
                        <span className="text-[11px] text-neutral-700 dark:text-slate-400">
                          Formatos aceites: JPG, PNG, WEBP ou PDF
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,application/pdf"
                          onChange={tratarUploadBI}
                          className="hidden"
                        />
                      </label>

                      {biAnexoUrl && (
                        <div className="flex items-center justify-between gap-3 rounded-[5px] border border-[#0A192F] bg-white p-3 dark:border-slate-600 dark:bg-[#0A192F]">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {biAnexoUrl.startsWith("data:image/") ? (
                              <img
                                src={biAnexoUrl}
                                alt="Pré-visualização do BI"
                                className="h-10 w-14 rounded-[4px] object-cover border border-slate-300"
                              />
                            ) : (
                              <FileText className="h-6 w-6 shrink-0 text-[#FF2D75]" />
                            )}
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-black dark:text-white">
                                {biNomeFicheiro || "Documento do BI carregado"}
                              </p>
                              <p className="text-[11px] text-neutral-700 dark:text-slate-400">
                                Pronto para envio
                              </p>
                            </div>
                          </div>
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#FF2D75]" />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {passoAtual.id === "profissao" && (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-black dark:text-slate-200">
                      Profissão *
                    </label>
                    <input
                      type="text"
                      value={profissao}
                      onChange={(e) => setProfissao(e.target.value)}
                      placeholder="Ex.: Economista, Engenheiro, Gestor..."
                      autoFocus
                      className="w-full h-11 rounded-[5px] border border-slate-400 bg-white px-3.5 text-sm text-black placeholder:text-neutral-500 focus:border-[#FF2D75] focus:outline-none dark:border-slate-600 dark:bg-[#0A192F] dark:text-white dark:placeholder:text-slate-400"
                    />
                  </div>
                )}

                {passoAtual.id === "municipio" && (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-black dark:text-slate-200">
                      Município de Residência *
                    </label>
                    <input
                      type="text"
                      value={municipio}
                      onChange={(e) => setMunicipio(e.target.value)}
                      placeholder="Ex.: Luanda, Talatona, Belas, Kilamba Kiaxi..."
                      autoFocus
                      className="w-full h-11 rounded-[5px] border border-slate-400 bg-white px-3.5 text-sm text-black placeholder:text-neutral-500 focus:border-[#FF2D75] focus:outline-none dark:border-slate-600 dark:bg-[#0A192F] dark:text-white dark:placeholder:text-slate-400"
                    />
                  </div>
                )}

                {passoAtual.id === "bairro" && (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-black dark:text-slate-200">
                      Bairro *
                    </label>
                    <input
                      type="text"
                      value={bairro}
                      onChange={(e) => setBairro(e.target.value)}
                      placeholder="Ex.: Alvalade, Miramar, Benfica, Nova Vida..."
                      autoFocus
                      className="w-full h-11 rounded-[5px] border border-slate-400 bg-white px-3.5 text-sm text-black placeholder:text-neutral-500 focus:border-[#FF2D75] focus:outline-none dark:border-slate-600 dark:bg-[#0A192F] dark:text-white dark:placeholder:text-slate-400"
                    />
                  </div>
                )}

                {passoAtual.id === "endereco" && (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-black dark:text-slate-200">
                      Endereço Detalhado / Pontos de Referência *
                    </label>
                    <textarea
                      rows={4}
                      value={endereco}
                      onChange={(e) => setEndereco(e.target.value)}
                      placeholder="Ex.: Rua Comandante Gika, Prédio 45, Apt 3B (junto ao Shopping)"
                      autoFocus
                      className="w-full rounded-[5px] border border-slate-400 bg-white p-3.5 text-sm text-black placeholder:text-neutral-500 focus:border-[#FF2D75] focus:outline-none dark:border-slate-600 dark:bg-[#0A192F] dark:text-white dark:placeholder:text-slate-400"
                    />
                  </div>
                )}
              </div>

              {/* RODAPÉ DO MODAL: BOTÃO SEGUINTE APARECE ASSIM QUE PREENCHER */}
              <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                <div>
                  {indiceAtivo > 0 && (
                    <button
                      type="button"
                      disabled={guardando}
                      onClick={() => {
                        setErroModal(null);
                        setIndiceAtivo(indiceAtivo - 1);
                      }}
                      className="inline-flex items-center gap-1 rounded-[5px] border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-black hover:bg-slate-100 dark:border-slate-700 dark:bg-transparent dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Anterior
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {podeAvancar ? (
                    <button
                      type="button"
                      disabled={guardando}
                      onClick={guardarEAvancar}
                      className="inline-flex items-center gap-1.5 rounded-[5px] border border-[#FF2D75] bg-transparent px-5 py-2.5 text-xs font-semibold text-[#FF2D75] dark:text-white transition-all duration-500 ease-in-out hover:bg-[#FF2D75] hover:text-white disabled:opacity-60 cursor-pointer"
                    >
                      {guardando ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          A guardar...
                        </>
                      ) : ehUltimoPendente ? (
                        <>
                          <span>Concluir Configuração</span>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          <span>Seguinte</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="text-xs font-medium text-neutral-700 dark:text-slate-400">
                      Preencha para continuar
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
