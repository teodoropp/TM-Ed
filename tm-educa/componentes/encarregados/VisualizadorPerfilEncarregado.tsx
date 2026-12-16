"use client";

import React from "react";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  Pencil,
  Briefcase,
  FileText,
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Users,
} from "lucide-react";
import { Cartao, CartaoConteudo } from "@/componentes/ui/cartao";
import { Badge } from "@/componentes/ui/badge";
import { SeletorFotoPerfilEncarregado } from "@/componentes/encarregados/SeletorFotoPerfilEncarregado";

export interface DadosPerfilVisualizacaoEncarregado {
  id: string;
  fotoUrl?: string | null;
  nif?: string | null;
  profissao?: string | null;
  municipio?: string | null;
  bairro?: string | null;
  endereco?: string | null;
  utilizador: {
    nomeCompleto: string;
    email: string;
    telefone?: string | null;
  };
  alunos: Array<{
    id: string;
    nomeCompleto: string;
    anoEscolar: string;
    escola?: string | null;
    sistemaEnsino?: string | null;
  }>;
  perfilCompleto: boolean;
}

interface VisualizadorPerfilEncarregadoProps {
  perfil: DadosPerfilVisualizacaoEncarregado;
}

export function VisualizadorPerfilEncarregado({
  perfil,
}: VisualizadorPerfilEncarregadoProps) {
  const iniciaisNome = React.useMemo(() => {
    const partes = (perfil.utilizador.nomeCompleto || "Encarregado")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (partes.length >= 2) {
      return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
    }
    return (partes[0] || "E").slice(0, 2).toUpperCase();
  }, [perfil.utilizador.nomeCompleto]);

  const telefoneVisivel =
    perfil.utilizador.telefone &&
    perfil.utilizador.telefone.trim() !== "+244 923 000 000"
      ? perfil.utilizador.telefone
      : null;

  return (
    <div className="space-y-6 portal-tipografia">
      {/* BENTO GRID DO PERFIL DO ENCARREGADO */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {/* TILE 1: HERO DO ENCARREGADO (3 colunas em LG) */}
        <Cartao className="col-span-1 md:col-span-3 lg:col-span-3 rounded-[5px] border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07182E] shadow-xs">
          <CartaoConteudo className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                {/* Avatar com opção direta de colocar ou alterar foto de perfil */}
                <SeletorFotoPerfilEncarregado
                  fotoInicial={perfil.fotoUrl}
                  iniciais={iniciaisNome}
                  nomeCompleto={perfil.utilizador.nomeCompleto}
                  tamanho="lg"
                  modo="direto"
                />

                {/* Nome e Contactos */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-semibold text-black dark:text-white">
                      {perfil.utilizador.nomeCompleto}
                    </h2>
                    <Badge className="bg-slate-100 dark:bg-[#0A192F] text-[#0A192F] dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-normal rounded-[4px] text-xs">
                      <ShieldCheck className="h-3.5 w-3.5 mr-1 text-[#FF2D75]" />
                      Encarregado de Educação
                    </Badge>
                  </div>

                  <p className="text-xs text-neutral-800 dark:text-slate-400 font-normal">
                    {perfil.profissao || "Profissão ainda não indicada"}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-neutral-800 dark:text-slate-400 font-normal">
                    <span className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-[#0A192F] dark:text-slate-400" />
                      {perfil.utilizador.email}
                    </span>

                    {telefoneVisivel && (
                      <>
                        <span className="text-slate-300 dark:text-slate-700">
                          •
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-[#0A192F] dark:text-slate-400" />
                          {telefoneVisivel}
                        </span>
                      </>
                    )}

                    {perfil.municipio && (
                      <>
                        <span className="text-slate-300 dark:text-slate-700">
                          •
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#0A192F] dark:text-slate-400" />
                          {perfil.municipio}
                          {perfil.bairro ? `, ${perfil.bairro}` : ""}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Botão Editar Perfil -> abre a página dedicada de edição */}
              <Link
                href="/portal-encarregado/perfil/editar"
                className="inline-flex items-center justify-center rounded-[5px] h-9 px-4 text-xs font-medium gap-1.5 border border-[#FF2D75] bg-transparent text-[#FF2D75] dark:text-white transition-all duration-500 ease-in-out hover:bg-[#FF2D75] hover:text-white shrink-0"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar Perfil
              </Link>
            </div>
          </CartaoConteudo>
        </Cartao>

        {/* TILE 2: RESUMO DA CONTA (1 coluna em LG) */}
        <Cartao className="col-span-1 rounded-[5px] border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07182E] shadow-xs flex flex-col justify-between">
          <CartaoConteudo className="p-6 space-y-4">
            <span className="text-xs uppercase tracking-wider text-neutral-700 dark:text-slate-400 font-semibold block">
              Resumo Familiar
            </span>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800">
                <span className="text-xl font-semibold text-black dark:text-white block">
                  {perfil.alunos.length}
                </span>
                <span className="text-[11px] text-neutral-700 dark:text-slate-400 font-normal block mt-0.5">
                  Educando{perfil.alunos.length === 1 ? "" : "s"}
                </span>
              </div>

              <div className="p-3 rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800">
                <span className="text-sm font-semibold text-black dark:text-white block pt-1">
                  {perfil.perfilCompleto ? "Completo" : "Pendente"}
                </span>
                <span className="text-[11px] text-neutral-700 dark:text-slate-400 font-normal block mt-1">
                  Estado
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-black dark:text-slate-300 font-normal">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#FF2D75]" />
              <span>
                {perfil.perfilCompleto
                  ? "Conta verificada e pronta"
                  : "Conclua os dados obrigatórios"}
              </span>
            </div>
          </CartaoConteudo>
        </Cartao>

        {/* TILE 3: IDENTIFICAÇÃO & DADOS PROFISSIONAIS (2 colunas) */}
        <Cartao className="col-span-1 md:col-span-2 rounded-[5px] border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07182E] shadow-xs">
          <CartaoConteudo className="p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <FileText className="h-5 w-5 text-[#0A192F] dark:text-slate-300 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-black dark:text-white">
                  Identificação & Contacto
                </h3>
                <span className="text-xs text-neutral-700 dark:text-slate-400 font-normal">
                  Dados pessoais para contratos e comunicação direta
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800">
                <span className="text-neutral-700 dark:text-slate-400 block font-normal">
                  Telefone / WhatsApp
                </span>
                <p className="text-sm font-medium text-black dark:text-slate-100 mt-0.5">
                  {telefoneVisivel || "Não definido"}
                </p>
              </div>

              <div className="p-3 rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800">
                <span className="text-neutral-700 dark:text-slate-400 block font-normal flex items-center gap-1">
                  <Briefcase className="h-3 w-3" />
                  Profissão
                </span>
                <p className="text-sm font-medium text-black dark:text-slate-100 mt-0.5">
                  {perfil.profissao || "Não definida"}
                </p>
              </div>

              <div className="p-3 rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800 sm:col-span-2">
                <span className="text-neutral-700 dark:text-slate-400 block font-normal">
                  NIF (Número de Identificação Fiscal)
                </span>
                <p className="text-sm font-medium text-black dark:text-slate-100 mt-0.5">
                  {perfil.nif || "Não informado (opcional)"}
                </p>
              </div>
            </div>
          </CartaoConteudo>
        </Cartao>

        {/* TILE 4: MORADA & LOCAL DAS AULAS AO DOMICÍLIO (2 colunas) */}
        <Cartao className="col-span-1 md:col-span-2 rounded-[5px] border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07182E] shadow-xs">
          <CartaoConteudo className="p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <MapPin className="h-5 w-5 text-[#0A192F] dark:text-slate-300 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-black dark:text-white">
                  Morada & Local das Aulas
                </h3>
                <span className="text-xs text-neutral-700 dark:text-slate-400 font-normal">
                  Referência para acompanhamento ao domicílio e faturação
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800">
                <span className="text-neutral-700 dark:text-slate-400 block font-normal">
                  Município
                </span>
                <p className="text-sm font-medium text-black dark:text-slate-100 mt-0.5">
                  {perfil.municipio || "Não definido"}
                </p>
              </div>

              <div className="p-3 rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800">
                <span className="text-neutral-700 dark:text-slate-400 block font-normal">
                  Bairro
                </span>
                <p className="text-sm font-medium text-black dark:text-slate-100 mt-0.5">
                  {perfil.bairro || "Não definido"}
                </p>
              </div>

              <div className="p-3 rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800 sm:col-span-2">
                <span className="text-neutral-700 dark:text-slate-400 block font-normal">
                  Endereço Detalhado / Pontos de Referência
                </span>
                <p className="text-sm font-medium text-black dark:text-slate-100 mt-0.5">
                  {perfil.endereco || "Não definido"}
                </p>
              </div>
            </div>
          </CartaoConteudo>
        </Cartao>

        {/* TILE 5: EDUCANDOS REGISTADOS (4 colunas em LG) */}
        <Cartao className="col-span-1 md:col-span-3 lg:col-span-4 rounded-[5px] border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07182E] shadow-xs">
          <CartaoConteudo className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 mb-4">
              <div className="flex items-center gap-2.5">
                <Users className="h-5 w-5 text-[#0A192F] dark:text-slate-300 shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-black dark:text-white">
                    Os Meus Educandos
                  </h3>
                  <span className="text-xs text-neutral-700 dark:text-slate-400 font-normal">
                    Filhos e educandos associados ao seu perfil familiar
                  </span>
                </div>
              </div>

              <Link
                href="/portal-encarregado/alunos"
                className="text-xs text-[#FF2D75] hover:underline flex items-center gap-1 font-medium"
              >
                <span>Gerir Educandos</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {perfil.alunos.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {perfil.alunos.map((aluno) => (
                  <div
                    key={aluno.id}
                    className="p-3.5 rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800 flex items-start gap-3"
                  >
                    <GraduationCap className="h-4 w-4 text-[#FF2D75] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-black dark:text-white truncate">
                        {aluno.nomeCompleto}
                      </p>
                      <p className="text-[11px] text-neutral-700 dark:text-slate-400 mt-0.5">
                        {aluno.anoEscolar}
                        {aluno.escola ? ` • ${aluno.escola}` : ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-neutral-700 dark:text-slate-400 italic">
                Ainda não registou nenhum educando. Assim que o perfil estiver
                completo, poderá adicionar os seus filhos em &quot;Os Meus
                Filhos&quot;.
              </p>
            )}
          </CartaoConteudo>
        </Cartao>
      </div>
    </div>
  );
}
