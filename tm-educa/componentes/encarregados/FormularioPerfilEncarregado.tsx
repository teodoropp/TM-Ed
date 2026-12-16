"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { acaoAtualizarPerfilEncarregado } from "@/modulos/encarregados/acoes";
import { Input } from "@/componentes/ui/input";
import { SeletorFotoPerfilEncarregado } from "@/componentes/encarregados/SeletorFotoPerfilEncarregado";
import {
  MapPin,
  Briefcase,
  FileText,
  Phone,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Save,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

interface FormularioPerfilEncarregadoProps {
  dadosIniciais: {
    nomeCompleto: string;
    email: string;
    telefone: string;
    nif: string;
    profissao: string;
    municipio: string;
    bairro: string;
    endereco: string;
    fotoUrl?: string | null;
  };
}

export function FormularioPerfilEncarregado({
  dadosIniciais,
}: FormularioPerfilEncarregadoProps) {
  const router = useRouter();

  const [telefone, setTelefone] = React.useState(() => {
    const tel = (dadosIniciais.telefone || "").trim();
    return tel === "+244 923 000 000" ? "" : tel;
  });
  const [nif, setNif] = React.useState(dadosIniciais.nif || "");
  const [profissao, setProfissao] = React.useState(dadosIniciais.profissao || "");
  const [municipio, setMunicipio] = React.useState(dadosIniciais.municipio || "");
  const [bairro, setBairro] = React.useState(dadosIniciais.bairro || "");
  const [endereco, setEndereco] = React.useState(dadosIniciais.endereco || "");
  const [fotoUrl, setFotoUrl] = React.useState<string | null>(
    dadosIniciais.fotoUrl ?? null,
  );

  const [carregando, setCarregando] = React.useState(false);
  const [mensagemSucesso, setMensagemSucesso] = React.useState<string | null>(
    null
  );
  const [mensagemErro, setMensagemErro] = React.useState<string | null>(null);

  const iniciaisNome = React.useMemo(() => {
    const partes = (dadosIniciais.nomeCompleto || "Encarregado")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (partes.length >= 2) {
      return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
    }
    return (partes[0] || "E").slice(0, 2).toUpperCase();
  }, [dadosIniciais.nomeCompleto]);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setCarregando(true);
    setMensagemSucesso(null);
    setMensagemErro(null);

    try {
      const res = await acaoAtualizarPerfilEncarregado({
        telefone,
        nif,
        profissao,
        municipio,
        bairro,
        endereco,
        fotoUrl,
      });

      if (!res.sucesso) {
        setMensagemErro(res.mensagem);
        setCarregando(false);
        return;
      }

      setMensagemSucesso(res.mensagem);
      setCarregando(false);
      router.refresh();
      setTimeout(() => {
        window.location.href = "/portal-encarregado/perfil";
      }, 650);
    } catch {
      setMensagemErro("Ocorreu um erro ao guardar os seus dados. Tente novamente.");
      setCarregando(false);
    }
  }

  const classeBloco =
    "rounded-[5px] border border-slate-300 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-[#07182E]";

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

      {/* BENTO GRID DA PÁGINA DE EDIÇÃO DE PERFIL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* TILE 1 (4 colunas): RESUMO DA CONTA */}
        <section className={`${classeBloco} lg:col-span-4 flex flex-col justify-between space-y-5`}>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <SeletorFotoPerfilEncarregado
                fotoInicial={fotoUrl}
                iniciais={iniciaisNome}
                nomeCompleto={dadosIniciais.nomeCompleto}
                tamanho="md"
                modo="formulario"
                aoAlterar={setFotoUrl}
              />
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-black dark:text-white truncate">
                  {dadosIniciais.nomeCompleto}
                </h2>
                <p className="text-xs text-neutral-700 dark:text-slate-400 truncate">
                  {dadosIniciais.email}
                </p>
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800 text-xs">
              <div className="space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-neutral-700 dark:text-slate-400 block">
                  Nome Completo
                </span>
                <Input
                  value={dadosIniciais.nomeCompleto}
                  disabled
                  className="rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border-slate-300 dark:border-slate-700 text-xs"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-neutral-700 dark:text-slate-400 block">
                  Correio Eletrónico
                </span>
                <Input
                  value={dadosIniciais.email}
                  disabled
                  className="rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border-slate-300 dark:border-slate-700 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-[5px] border border-slate-200 bg-slate-50 p-3 text-[11px] text-neutral-800 dark:border-slate-800 dark:bg-[#0A192F] dark:text-slate-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FF2D75]" />
            <span>
              Os seus dados são usados apenas para coordenação de explicadores e
              emissão dos contratos de serviço.
            </span>
          </div>
        </section>

        {/* TILE 2 (8 colunas): IDENTIFICAÇÃO E CONTACTO */}
        <section className={`${classeBloco} lg:col-span-8 space-y-5`}>
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
            <FileText className="h-4 w-4 text-[#0A192F] dark:text-slate-300" />
            <h3 className="text-sm font-semibold text-black dark:text-white">
              Identificação e Contacto
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div data-onboarding-campo="campo-telefone" className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-black dark:text-slate-300 font-semibold">
                <Phone className="h-3.5 w-3.5 text-[#0A192F] dark:text-slate-400" />
                Telefone de Contacto / WhatsApp *
              </label>
              <Input
                name="telefone"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="Ex.: +244 923 456 789"
                required
                disabled={carregando}
                className="rounded-[5px] border-slate-300 text-black dark:border-slate-700 dark:text-white"
              />
            </div>

            <div data-onboarding-campo="campo-profissao" className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-black dark:text-slate-300 font-semibold">
                <Briefcase className="h-3.5 w-3.5 text-[#0A192F] dark:text-slate-400" />
                Profissão *
              </label>
              <Input
                name="profissao"
                value={profissao}
                onChange={(e) => setProfissao(e.target.value)}
                placeholder="Ex.: Economista / Engenheiro"
                required
                disabled={carregando}
                className="rounded-[5px] border-slate-300 text-black dark:border-slate-700 dark:text-white"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs uppercase tracking-wider text-black dark:text-slate-300 font-semibold block">
                NIF (Número de Identificação Fiscal — Opcional)
              </label>
              <Input
                name="nif"
                value={nif}
                onChange={(e) => setNif(e.target.value)}
                placeholder="Ex.: 541209384LA042"
                disabled={carregando}
                className="rounded-[5px] border-slate-300 text-black dark:border-slate-700 dark:text-white"
              />
            </div>
          </div>
        </section>

        {/* TILE 3 (12 colunas): MORADA E LOCAL DAS AULAS AO DOMICÍLIO */}
        <section className={`${classeBloco} lg:col-span-12 space-y-5`}>
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
            <MapPin className="h-4 w-4 text-[#0A192F] dark:text-slate-300" />
            <h3 className="text-sm font-semibold text-black dark:text-white">
              Morada e Local das Aulas ao Domicílio
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div data-onboarding-campo="campo-municipio" className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-black dark:text-slate-300 font-semibold block">
                Município de Residência *
              </label>
              <Input
                name="municipio"
                value={municipio}
                onChange={(e) => setMunicipio(e.target.value)}
                placeholder="Ex.: Luanda, Talatona, Belas..."
                required
                disabled={carregando}
                className="rounded-[5px] border-slate-300 text-black dark:border-slate-700 dark:text-white"
              />
            </div>

            <div data-onboarding-campo="campo-bairro" className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-black dark:text-slate-300 font-semibold block">
                Bairro *
              </label>
              <Input
                name="bairro"
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                placeholder="Ex.: Alvalade, Miramar, Benfica..."
                required
                disabled={carregando}
                className="rounded-[5px] border-slate-300 text-black dark:border-slate-700 dark:text-white"
              />
            </div>

            <div
              data-onboarding-campo="campo-endereco"
              className="space-y-1.5 md:col-span-2"
            >
              <label className="text-xs uppercase tracking-wider text-black dark:text-slate-300 font-semibold block">
                Endereço Detalhado / Pontos de Referência *
              </label>
              <Input
                name="endereco"
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                placeholder="Ex.: Rua Comandante Gika, Prédio 45, Apt 3B (junto ao Shopping)"
                required
                disabled={carregando}
                className="rounded-[5px] border-slate-300 text-black dark:border-slate-700 dark:text-white"
              />
            </div>
          </div>
        </section>
      </div>

      {/* RODAPÉ DE AÇÕES */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
        <Link
          href="/portal-encarregado/perfil"
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[5px] border border-slate-300 bg-white text-xs font-medium text-black transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-[#07182E] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar ao Perfil
        </Link>

        <button
          type="submit"
          disabled={carregando}
          className="inline-flex items-center justify-center gap-2 min-w-48 h-10 px-5 rounded-[5px] border border-[#FF2D75] bg-transparent text-xs font-semibold text-[#FF2D75] dark:text-white transition-all duration-500 ease-in-out hover:bg-[#FF2D75] hover:text-white disabled:opacity-60 cursor-pointer"
        >
          {carregando ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              A Guardar...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Guardar Alterações
            </>
          )}
        </button>
      </div>
    </form>
  );
}
