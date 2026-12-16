"use client";

import * as React from "react";
import { acaoAtualizarPerfilProfessor } from "@/modulos/professores/acoes";
import { Botao } from "@/componentes/ui/botao";
import { Input } from "@/componentes/ui/input";
import {
  Loader2,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Globe,
  Camera,
  Phone,
  GraduationCap,
  BookOpen,
  Save,
  X,
  Upload,
  Trash2,
} from "lucide-react";

export interface PropriedadesFormularioPerfilDocente {
  nomeCompleto?: string;
  perfilInicial: {
    fotoUrl?: string | null;
    telefone?: string | null;
    formacaoAcademica?: string | null;
    anosExperiencia?: number;
    biografia?: string | null;
    zonasAtendimento?: Array<{ municipio: string }>;
    disciplinasIds?: string[];
  };
  disciplinasDisponiveis?: Array<{ id: string; nome: string }>;
  aoConcluir?: () => void;
  aoCancelar?: () => void;
}

const OPCAO_TODA_LUANDA =
  "Toda a Província de Luanda (Sem restrição de bairros)";

const MUNICIPIOS_DISPONIVEIS = [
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

export function FormularioPerfilDocente({
  nomeCompleto = "Professor",
  perfilInicial,
  disciplinasDisponiveis = [],
  aoConcluir,
  aoCancelar,
}: PropriedadesFormularioPerfilDocente) {
  const [fotoUrl, setFotoUrl] = React.useState(perfilInicial.fotoUrl || "");
  const [telefone, setTelefone] = React.useState(() => {
    const tel = (perfilInicial.telefone || "").trim();
    return tel === "+244 923 000 000" ? "" : tel;
  });
  const [formacaoAcademica, setFormacaoAcademica] = React.useState(
    perfilInicial.formacaoAcademica || ""
  );
  const [anosExperiencia, setAnosExperiencia] = React.useState(
    perfilInicial.anosExperiencia || 0
  );
  const [biografia, setBiografia] = React.useState(
    perfilInicial.biografia || ""
  );
  const [disciplinasSelecionadas, setDisciplinasSelecionadas] = React.useState<
    string[]
  >(perfilInicial.disciplinasIds || []);

  const [municipiosSelecionados, setMunicipiosSelecionados] = React.useState<
    string[]
  >(() => {
    const iniciais =
      perfilInicial.zonasAtendimento?.map((z) => z.municipio) || [];
    if (iniciais.length === 0) {
      return [OPCAO_TODA_LUANDA, ...MUNICIPIOS_DISPONIVEIS];
    }
    return iniciais;
  });

  const [carregando, setCarregando] = React.useState(false);
  const [mensagemSucesso, setMensagemSucesso] = React.useState<string | null>(
    null
  );
  const [mensagemErro, setMensagemErro] = React.useState<string | null>(null);

  const iniciaisNome = React.useMemo(() => {
    const partes = (nomeCompleto || "Professor")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (partes.length >= 2) {
      return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
    }
    return (partes[0] || "P").slice(0, 2).toUpperCase();
  }, [nomeCompleto]);

  const cobreTodaLuanda = municipiosSelecionados.includes(OPCAO_TODA_LUANDA);

  function tratarUploadFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const ficheiro = e.target.files?.[0];
    if (!ficheiro) return;
    setMensagemErro(null);

    if (!["image/jpeg", "image/png", "image/webp"].includes(ficheiro.type)) {
      setMensagemErro(
        "Formato de imagem inválido. Escolha um ficheiro JPG, PNG ou WEBP."
      );
      return;
    }

    if (ficheiro.size > 3 * 1024 * 1024) {
      setMensagemErro("A fotografia deve ter no máximo 3 MB.");
      return;
    }

    const leitor = new FileReader();
    leitor.onload = () => {
      if (typeof leitor.result === "string") {
        setFotoUrl(leitor.result);
      }
    };
    leitor.readAsDataURL(ficheiro);
  }

  function alternarDisciplina(id: string) {
    setDisciplinasSelecionadas((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function alternarTodaLuanda() {
    if (cobreTodaLuanda) {
      setMunicipiosSelecionados([]);
    } else {
      setMunicipiosSelecionados([OPCAO_TODA_LUANDA, ...MUNICIPIOS_DISPONIVEIS]);
    }
  }

  function alternarMunicipio(m: string) {
    setMunicipiosSelecionados((prev) => {
      const existe = prev.includes(m);
      let novo = existe ? prev.filter((item) => item !== m) : [...prev, m];

      if (existe && novo.includes(OPCAO_TODA_LUANDA)) {
        novo = novo.filter((item) => item !== OPCAO_TODA_LUANDA);
      }
      return novo;
    });
  }

  function selecionarTudo() {
    setMunicipiosSelecionados([OPCAO_TODA_LUANDA, ...MUNICIPIOS_DISPONIVEIS]);
  }

  function desmarcarTudo() {
    setMunicipiosSelecionados([]);
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setCarregando(true);
    setMensagemSucesso(null);
    setMensagemErro(null);

    try {
      const res = await acaoAtualizarPerfilProfessor(
        {
          fotoUrl: fotoUrl.trim() || null,
          telefone: telefone.trim() || null,
          formacaoAcademica,
          anosExperiencia: Number(anosExperiencia),
          biografia,
        },
        municipiosSelecionados,
        disciplinasDisponiveis.length > 0 ? disciplinasSelecionadas : undefined
      );

      if (!res.sucesso) {
        setMensagemErro(res.mensagem);
        setCarregando(false);
        return;
      }

      setMensagemSucesso(res.mensagem);
      setCarregando(false);

      if (aoConcluir) {
        setTimeout(() => {
          aoConcluir();
          window.location.reload();
        }, 700);
      } else {
        window.location.reload();
      }
    } catch {
      setMensagemErro("Ocorreu um erro ao guardar o perfil de explicador.");
      setCarregando(false);
    }
  }

  const classeBloco =
    "rounded-[5px] border border-slate-300 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-[#07182E] space-y-4";

  return (
    <form onSubmit={guardar} className="space-y-5 portal-tipografia">
      {mensagemErro && (
        <div className="flex items-center gap-3 rounded-[5px] border border-[#FF2D75] bg-white p-4 text-xs text-black dark:bg-[#07182E] dark:text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#FF2D75]" />
          <p>{mensagemErro}</p>
        </div>
      )}

      {mensagemSucesso && (
        <div className="flex items-center gap-3 rounded-[5px] border border-[#0A192F] bg-white p-4 text-xs text-black dark:border-slate-600 dark:bg-[#07182E] dark:text-white">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF2D75]" />
          <p>{mensagemSucesso}</p>
        </div>
      )}

      {/* BLOCO 1: FOTOGRAFIA DE PERFIL (UPLOAD DO DISPOSITIVO) */}
      <section className={classeBloco}>
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <Camera className="h-4 w-4 text-[#0A192F] dark:text-slate-300" />
          <h3 className="text-sm font-semibold text-black dark:text-white">
            Fotografia de Perfil
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          {/* Avatar Redondo: Foto ou Iniciais do 1.º e 2.º nome em fundo rosa */}
          <div className="shrink-0">
            {fotoUrl ? (
              <img
                src={fotoUrl}
                alt={nomeCompleto}
                className="h-20 w-20 rounded-full object-cover border border-slate-300 dark:border-slate-700"
                onError={() => setFotoUrl("")}
              />
            ) : (
              <div className="h-20 w-20 rounded-full bg-[#FF2D75] flex items-center justify-center text-white text-2xl font-semibold tracking-wide">
                {iniciaisNome}
              </div>
            )}
          </div>

          <div className="space-y-2.5 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex items-center gap-2 rounded-[5px] border border-[#FF2D75] bg-transparent px-4 py-2 text-xs font-medium text-[#FF2D75] dark:text-white transition-all duration-500 ease-in-out hover:bg-[#FF2D75] hover:text-white cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                <span>
                  {fotoUrl
                    ? "Carregar nova foto do dispositivo"
                    : "Enviar foto do dispositivo"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={tratarUploadFoto}
                  disabled={carregando}
                  className="hidden"
                />
              </label>

              {fotoUrl && (
                <button
                  type="button"
                  onClick={() => setFotoUrl("")}
                  disabled={carregando}
                  className="inline-flex items-center gap-1.5 rounded-[5px] border border-slate-300 px-3 py-2 text-xs text-black hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remover foto
                </button>
              )}
            </div>
            <p className="text-[11px] text-neutral-700 dark:text-slate-400">
              Formatos aceites: JPG, PNG ou WEBP (máx. 3 MB). Se não carregar foto,
              serão exibidas as iniciais do seu primeiro e segundo nome.
            </p>
          </div>
        </div>
      </section>

      {/* BLOCO 2: CONTACTO E EXPERIÊNCIA */}
      <section className={classeBloco}>
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <Phone className="h-4 w-4 text-[#0A192F] dark:text-slate-300" />
          <h3 className="text-sm font-semibold text-black dark:text-white">
            Contacto e Experiência
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div data-onboarding-campo="campo-telefone" className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-black dark:text-slate-300 block">
              Contacto Telefónico / WhatsApp *
            </label>
            <Input
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              placeholder="Ex.: +244 923 456 789"
              required
              disabled={carregando}
              className="rounded-[5px] h-10 border-slate-300 dark:border-slate-700 text-xs text-black dark:text-white font-normal"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-black dark:text-slate-300 block">
              Anos de Experiência de Ensino
            </label>
            <Input
              type="number"
              min={0}
              max={50}
              value={anosExperiencia}
              onChange={(e) => setAnosExperiencia(Number(e.target.value))}
              required
              disabled={carregando}
              className="rounded-[5px] h-10 border-slate-300 dark:border-slate-700 text-xs text-black dark:text-white font-normal"
            />
          </div>
        </div>
      </section>

      {/* BLOCO 3: FORMAÇÃO ACADÉMICA E APRESENTAÇÃO */}
      <section className={classeBloco}>
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <GraduationCap className="h-4 w-4 text-[#0A192F] dark:text-slate-300" />
          <h3 className="text-sm font-semibold text-black dark:text-white">
            Formação Académica e Apresentação Pedagógica
          </h3>
        </div>

        <div className="space-y-4">
          <div data-onboarding-campo="campo-formacao" className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-black dark:text-slate-300 block">
              Formação Académica e Habilitações Literárias *
            </label>
            <Input
              value={formacaoAcademica}
              onChange={(e) => setFormacaoAcademica(e.target.value)}
              placeholder="Ex.: Licenciatura em Ensino da Matemática (ISCED-Luanda)"
              required
              disabled={carregando}
              className="rounded-[5px] h-10 border-slate-300 dark:border-slate-700 text-xs text-black dark:text-white font-normal"
            />
          </div>

          <div data-onboarding-campo="campo-biografia" className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-black dark:text-slate-300 block">
              Biografia e Apresentação aos Pais e Alunos *
            </label>
            <textarea
              value={biografia}
              onChange={(e) => setBiografia(e.target.value)}
              placeholder="Apresente o seu percurso, metodologia pedagógica, foco de ensino e estilo de acompanhamento..."
              rows={4}
              required
              className="w-full rounded-[5px] border border-slate-300 bg-white p-3 text-xs text-black placeholder:text-neutral-500 focus:outline-none focus:border-[#FF2D75] dark:border-slate-700 dark:bg-[#0A192F] dark:text-slate-100 font-normal"
              disabled={carregando}
            />
          </div>
        </div>
      </section>

      {/* BLOCO 4: DISCIPLINAS HABILITADAS */}
      {disciplinasDisponiveis.length > 0 && (
        <section data-onboarding-campo="campo-disciplinas" className={classeBloco}>
          <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#0A192F] dark:text-slate-300" />
              <h3 className="text-sm font-semibold text-black dark:text-white">
                Disciplinas Curriculares que Leciona
              </h3>
            </div>
            <p className="text-xs text-neutral-700 dark:text-slate-400 mt-1 font-normal">
              Selecione as disciplinas em que está habilitado para receber propostas
              de acompanhamento:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {disciplinasDisponiveis.map((disc) => {
              const selecionada = disciplinasSelecionadas.includes(disc.id);
              return (
                <div
                  key={disc.id}
                  onClick={() => alternarDisciplina(disc.id)}
                  className={`p-3 rounded-[5px] border cursor-pointer transition-colors flex items-center gap-2.5 ${
                    selecionada
                      ? "border-[#FF2D75] bg-slate-50 dark:bg-[#0A192F]"
                      : "border-slate-300 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-700 bg-white dark:bg-[#07182E]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selecionada}
                    readOnly
                    className="h-3.5 w-3.5 accent-[#FF2D75] cursor-pointer"
                  />
                  <span className="text-xs font-medium text-black dark:text-slate-200">
                    {disc.nome}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* BLOCO 5: ZONAS DE ATENDIMENTO */}
      <section data-onboarding-campo="campo-zonas" className={classeBloco}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#0A192F] dark:text-slate-300" />
              <h3 className="text-sm font-semibold text-black dark:text-white">
                Zonas de Atendimento Presencial em Luanda & Online
              </h3>
            </div>
            <p className="text-xs text-neutral-700 dark:text-slate-400 mt-1 font-normal">
              Escolha cobertura integral ou áreas prioritárias de atendimento:
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={selecionarTudo}
              className="text-xs text-[#FF2D75] hover:underline cursor-pointer font-medium"
            >
              Selecionar Toda Luanda
            </button>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <button
              type="button"
              onClick={desmarcarTudo}
              className="text-xs text-neutral-700 dark:text-slate-400 hover:underline cursor-pointer font-normal"
            >
              Limpar
            </button>
          </div>
        </div>

        <div
          onClick={alternarTodaLuanda}
          className={`p-4 rounded-[5px] border cursor-pointer transition-colors flex items-center justify-between gap-3 ${
            cobreTodaLuanda
              ? "border-[#FF2D75] bg-slate-50 dark:bg-[#0A192F]"
              : "border-slate-300 dark:border-slate-800 hover:border-slate-400 bg-white dark:bg-[#07182E]"
          }`}
        >
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={cobreTodaLuanda}
              readOnly
              className="h-4 w-4 accent-[#FF2D75] cursor-pointer"
            />
            <div>
              <span className="text-xs font-semibold text-black dark:text-white block">
                {OPCAO_TODA_LUANDA}
              </span>
              <span className="text-[11px] text-neutral-700 dark:text-slate-400 font-normal">
                Disponível para dar aulas ao domicílio em qualquer município ou
                bairro da província de Luanda.
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          {MUNICIPIOS_DISPONIVEIS.map((m) => {
            const selecionado = municipiosSelecionados.includes(m);
            const isOnline = m.includes("Online");

            return (
              <div
                key={m}
                onClick={() => alternarMunicipio(m)}
                className={`p-3 rounded-[5px] border cursor-pointer transition-colors flex items-start gap-2.5 ${
                  selecionado
                    ? "border-[#FF2D75] bg-slate-50 dark:bg-[#0A192F]"
                    : "border-slate-300 dark:border-slate-800 hover:border-slate-400 bg-white dark:bg-[#07182E]"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selecionado}
                  readOnly
                  className="mt-0.5 h-3.5 w-3.5 accent-[#FF2D75] cursor-pointer"
                />
                <span className="text-xs font-normal text-black dark:text-slate-200 flex items-center gap-1.5">
                  {isOnline ? (
                    <Globe className="h-3.5 w-3.5 shrink-0 text-[#0A192F] dark:text-slate-400" />
                  ) : (
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0A192F] dark:text-slate-400" />
                  )}
                  {m}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* BOTÕES DE AÇÃO */}
      <div className="flex items-center justify-end gap-3 pt-2">
        {aoCancelar && (
          <Botao
            type="button"
            variante="contorno"
            onClick={aoCancelar}
            disabled={carregando}
            className="rounded-[5px] h-9 px-4 text-xs font-normal"
          >
            <X className="h-3.5 w-3.5 mr-1.5" />
            Cancelar
          </Botao>
        )}

        <button
          type="submit"
          disabled={carregando}
          className="inline-flex items-center justify-center rounded-[5px] h-9 px-5 text-xs font-semibold border border-[#FF2D75] bg-transparent text-[#FF2D75] dark:text-white transition-all duration-500 ease-in-out hover:bg-[#FF2D75] hover:text-white disabled:opacity-60 cursor-pointer"
        >
          {carregando ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
              A Guardar Alterações...
            </>
          ) : (
            <>
              <Save className="h-3.5 w-3.5 mr-1.5" />
              Guardar Perfil
            </>
          )}
        </button>
      </div>
    </form>
  );
}
