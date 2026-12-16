"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  UserCheck,
  GraduationCap,
  Star,
  BookOpen,
  Award,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Mail,
  Phone,
  MapPin,
  Pencil,
  Inbox,
  Calendar,
  Globe,
  Camera,
  ArrowLeft,
} from "lucide-react";
import { Cartao, CartaoConteudo } from "@/componentes/ui/cartao";
import { Badge } from "@/componentes/ui/badge";
import { Botao } from "@/componentes/ui/botao";
import { FormularioPerfilDocente } from "./formulario-perfil-docente";

export interface DadosPerfilCompletoProfessor {
  id: string;
  fotoUrl?: string | null;
  biografia?: string | null;
  formacaoAcademica?: string | null;
  anosExperiencia: number;
  estado: string;
  avaliacaoMedia: number;
  totalAulasDadas: number;
  utilizador: {
    nomeCompleto: string;
    email: string;
    telefone?: string | null;
  };
  disponibilidades: Array<{
    diaSemana: string;
    horaInicio: string;
    horaFim: string;
    activo: boolean;
  }>;
  zonasAtendimento: Array<{
    id: string;
    municipio: string;
    bairro?: string | null;
  }>;
  disciplinasLecionadas: Array<{
    id: string;
    disciplinaId?: string;
    disciplina: {
      nome: string;
      descricao?: string | null;
    };
  }>;
}

interface PropsVisualizadorPerfilProfessor {
  perfil: DadosPerfilCompletoProfessor;
  disciplinasDisponiveis?: Array<{ id: string; nome: string }>;
  abrirEdicaoInicial?: boolean;
}

export function VisualizadorPerfilProfessor({
  perfil,
  disciplinasDisponiveis = [],
  abrirEdicaoInicial = false,
}: PropsVisualizadorPerfilProfessor) {
  const [modoEdicao, setModoEdicao] = useState(abrirEdicaoInicial);

  const iniciaisNome = (() => {
    const partes = (perfil.utilizador.nomeCompleto || "Professor")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (partes.length >= 2) {
      return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
    }
    return (partes[0] || "P").slice(0, 2).toUpperCase();
  })();

  const perfilInicialForm = {
    fotoUrl: perfil.fotoUrl,
    telefone: perfil.utilizador.telefone,
    formacaoAcademica: perfil.formacaoAcademica,
    anosExperiencia: perfil.anosExperiencia,
    biografia: perfil.biografia,
    zonasAtendimento: perfil.zonasAtendimento.map((z) => ({
      municipio: z.municipio,
    })),
    disciplinasIds: perfil.disciplinasLecionadas
      .map((d) => d.disciplinaId)
      .filter((id): id is string => Boolean(id)),
  };

  const diasAtivos = perfil.disponibilidades?.filter((d) => d.activo) || [];
  const zonas = perfil.zonasAtendimento?.map((z) => z.municipio) || [];
  const cobreTodaLuanda =
    zonas.some((z) => z.toLowerCase().includes("toda")) ||
    zonas.length >= 6 ||
    zonas.length === 0;

  if (modoEdicao) {
    return (
      <div className="space-y-6 portal-tipografia">
        <div className="flex items-center justify-between bg-white dark:bg-[#07182E] p-4 rounded-[5px] border border-slate-300 dark:border-slate-800 shadow-xs">
          <div className="flex items-center gap-3">
            <Pencil className="w-5 h-5 text-[#0A192F] dark:text-slate-200 shrink-0" />
            <div>
              <h2 className="text-base font-semibold text-black dark:text-white">
                Editar Perfil Profissional
              </h2>
              <p className="text-xs text-neutral-800 dark:text-slate-400 font-normal">
                Atualize a sua fotografia, contacto telefónico, habilitações e zonas de atendimento em Luanda.
              </p>
            </div>
          </div>

          <Botao
            variante="contorno"
            tamanho="sm"
            onClick={() => setModoEdicao(false)}
            className="rounded-[5px] text-xs h-9 px-4 font-normal gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar ao Perfil
          </Botao>
        </div>

        <FormularioPerfilDocente
          nomeCompleto={perfil.utilizador.nomeCompleto}
          perfilInicial={perfilInicialForm}
          disciplinasDisponiveis={disciplinasDisponiveis}
          aoConcluir={() => setModoEdicao(false)}
          aoCancelar={() => setModoEdicao(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 portal-tipografia">
      {/* BENTO GRID DE INFORMAÇÕES DO PROFESSOR */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {/* TILE 1: HERO DO PROFESSOR COM FOTOGRAFIA (Spans 3 cols on LG) */}
        <Cartao className="col-span-1 md:col-span-3 lg:col-span-3 rounded-[5px] border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07182E] shadow-xs">
          <CartaoConteudo className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                {/* Fotografia Redonda do Professor (ou iniciais do 1.º e 2.º nome em fundo rosa) */}
                <div className="relative shrink-0">
                  {perfil.fotoUrl ? (
                    <img
                      src={perfil.fotoUrl}
                      alt={perfil.utilizador.nomeCompleto}
                      className="h-20 w-20 rounded-full object-cover border border-slate-300 dark:border-slate-700"
                    />
                  ) : (
                    <div className="h-20 w-20 rounded-full bg-[#FF2D75] flex items-center justify-center text-white text-2xl font-semibold tracking-wide">
                      {iniciaisNome}
                    </div>
                  )}
                </div>

                {/* Nome e Contactos */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-semibold text-black dark:text-white">
                      {perfil.utilizador.nomeCompleto}
                    </h2>
                    <Badge className="bg-slate-100 dark:bg-[#0A192F] text-[#0A192F] dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-normal rounded-[4px] text-xs">
                      <ShieldCheck className="h-3.5 w-3.5 mr-1 text-[#FF2D75]" />
                      {perfil.estado === "Activo" || perfil.estado === "Verificado"
                        ? "Professor Credenciado"
                        : perfil.estado}
                    </Badge>
                  </div>

                  <p className="text-xs text-neutral-800 dark:text-slate-400 font-normal">
                    {perfil.formacaoAcademica || "Docente e Explicador Particular da Rede TM-Educa"}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-neutral-800 dark:text-slate-400 font-normal">
                    <span className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-[#0A192F] dark:text-slate-400" />
                      {perfil.utilizador.email}
                    </span>
                    {perfil.utilizador.telefone && (
                      <>
                        <span className="text-slate-300 dark:text-slate-700">•</span>
                        <span className="flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-[#0A192F] dark:text-slate-400" />
                          {perfil.utilizador.telefone}
                        </span>
                      </>
                    )}
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#0A192F] dark:text-slate-400" />
                      Luanda, Angola
                    </span>
                  </div>
                </div>
              </div>

              {/* Botão de Edição de Perfil com fundo transparente e transição rosa suave */}
              <button
                type="button"
                onClick={() => setModoEdicao(true)}
                className="inline-flex items-center justify-center rounded-[5px] h-9 px-4 text-xs font-medium gap-1.5 border border-[#FF2D75] bg-transparent text-[#FF2D75] dark:text-white transition-all duration-500 ease-in-out hover:bg-[#FF2D75] hover:text-white shrink-0 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar Perfil
              </button>
            </div>
          </CartaoConteudo>
        </Cartao>

        {/* TILE 2: AVALIAÇÃO & REPUTAÇÃO (1 col) */}
        <Cartao className="col-span-1 rounded-[5px] border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07182E] shadow-xs flex flex-col justify-between">
          <CartaoConteudo className="p-6 space-y-4">
            <span className="text-xs uppercase tracking-wider text-neutral-700 dark:text-slate-400 font-semibold block">
              Reputação & Desempenho
            </span>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800">
                <span className="text-xl font-semibold text-black dark:text-white flex items-center justify-center gap-1">
                  <Star className="h-4 w-4 text-[#FF2D75]" />
                  {perfil.avaliacaoMedia.toFixed(1)}
                </span>
                <span className="text-[11px] text-neutral-700 dark:text-slate-400 font-normal block mt-0.5">
                  Classificação
                </span>
              </div>

              <div className="p-3 rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800">
                <span className="text-xl font-semibold text-black dark:text-white block">
                  {perfil.totalAulasDadas}
                </span>
                <span className="text-[11px] text-neutral-700 dark:text-slate-400 font-normal block mt-0.5">
                  Aulas Dadas
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-black dark:text-slate-300 font-normal">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#FF2D75]" />
              <span>100% de assiduidade confirmada</span>
            </div>
          </CartaoConteudo>
        </Cartao>

        {/* TILE 3: FORMAÇÃO ACADÉMICA & ANOS DE EXPERIÊNCIA (Spans 2 cols) */}
        <Cartao className="col-span-1 md:col-span-2 rounded-[5px] border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07182E] shadow-xs">
          <CartaoConteudo className="p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="h-5 w-5 text-[#0A192F] dark:text-slate-300 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-black dark:text-white">
                  Formação Académica & Experiência
                </h3>
                <span className="text-xs text-neutral-700 dark:text-slate-400 font-normal">
                  Habilitações literárias e percurso pedagógico
                </span>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800">
                <span className="text-neutral-700 dark:text-slate-400 block font-normal">Habilitação Literária</span>
                <p className="text-sm font-medium text-black dark:text-slate-100 mt-0.5">
                  {perfil.formacaoAcademica || "Ainda não indicada. Clique em 'Editar Perfil' para adicionar."}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1 p-3 rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800">
                  <span className="text-neutral-700 dark:text-slate-400 block font-normal">Anos de Experiência</span>
                  <p className="text-sm font-medium text-black dark:text-slate-100 mt-0.5 flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-[#0A192F] dark:text-slate-300" />
                    {perfil.anosExperiencia} {perfil.anosExperiencia === 1 ? "ano de docência" : "anos de docência"}
                  </p>
                </div>

                <div className="flex-1 p-3 rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800">
                  <span className="text-neutral-700 dark:text-slate-400 block font-normal">Ciclos Preparados</span>
                  <p className="text-xs font-medium text-black dark:text-slate-100 mt-0.5">
                    Ensino Primário, I e II Ciclo
                  </p>
                </div>
              </div>
            </div>
          </CartaoConteudo>
        </Cartao>

        {/* TILE 4: DISCIPLINAS HABILITADAS (Spans 2 cols) */}
        <Cartao className="col-span-1 md:col-span-2 rounded-[5px] border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07182E] shadow-xs">
          <CartaoConteudo className="p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-5 w-5 text-[#0A192F] dark:text-slate-300 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-black dark:text-white">
                  Disciplinas Habilitadas
                </h3>
                <span className="text-xs text-neutral-700 dark:text-slate-400 font-normal">
                  Matérias curriculares aptas para lecionar
                </span>
              </div>
            </div>

            {perfil.disciplinasLecionadas && perfil.disciplinasLecionadas.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {perfil.disciplinasLecionadas.map((item) => (
                  <Badge
                    key={item.id}
                    className="bg-slate-100 dark:bg-[#0A192F] text-black dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-normal text-xs py-1.5 px-3 rounded-[5px]"
                  >
                    <BookOpen className="h-3.5 w-3.5 mr-1.5 text-[#0A192F] dark:text-slate-400" />
                    {item.disciplina.nome}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-neutral-700 dark:text-slate-400 font-normal italic">
                Nenhuma disciplina selecionada ainda.
              </p>
            )}
          </CartaoConteudo>
        </Cartao>

        {/* TILE 5: COBERTURA GEOGRÁFICA EM LUANDA & MODALIDADES (Spans 2 cols) */}
        <Cartao className="col-span-1 md:col-span-2 rounded-[5px] border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07182E] shadow-xs">
          <CartaoConteudo className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-5 w-5 text-[#0A192F] dark:text-slate-300 shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-black dark:text-white">
                    Zonas de Atendimento Presencial & Online
                  </h3>
                  <span className="text-xs text-neutral-700 dark:text-slate-400 font-normal">
                    Âmbito territorial na Província de Luanda
                  </span>
                </div>
              </div>

              <Badge className="bg-slate-100 dark:bg-[#0A192F] text-black dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-[10px] rounded-[4px] font-normal">
                Toda a Província
              </Badge>
            </div>

            <div className="p-3.5 rounded-[5px] bg-slate-50 dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800 text-xs text-black dark:text-slate-200 font-normal space-y-1">
              <div className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#0A192F] dark:text-slate-300" />
                <span className="font-medium text-black dark:text-white">
                  {cobreTodaLuanda
                    ? "Disponível em toda a Província de Luanda"
                    : "Zonas selecionadas em Luanda"}
                </span>
              </div>
              <p className="text-[11px] text-neutral-700 dark:text-slate-400">
                Atendimento presencial ao domicílio em todos os bairros e municípios de Luanda (sem restrições), além de sessões Online.
              </p>
            </div>

            {zonas.length > 0 && (
              <div className="flex flex-wrap gap-1.5 text-xs">
                {zonas.map((m, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] bg-slate-100 dark:bg-[#0A192F] text-black dark:text-slate-300 text-[11px] font-normal border border-slate-300 dark:border-slate-800"
                  >
                    <MapPin className="h-3 w-3 text-[#0A192F] dark:text-slate-400" />
                    {m}
                  </span>
                ))}
              </div>
            )}
          </CartaoConteudo>
        </Cartao>

        {/* TILE 6: BIOGRAFIA E APRESENTAÇÃO PEDAGÓGICA (Spans 2 cols) */}
        <Cartao className="col-span-1 md:col-span-2 rounded-[5px] border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07182E] shadow-xs">
          <CartaoConteudo className="p-6 space-y-3">
            <span className="text-xs uppercase tracking-wider text-neutral-700 dark:text-slate-400 font-semibold block">
              Biografia & Metodologia Pedagógica
            </span>
            <p className="text-xs text-black dark:text-slate-300 leading-relaxed font-normal">
              {perfil.biografia ||
                "Ainda não adicionou uma biografia de apresentação. Clique em 'Editar Perfil' para partilhar o seu método pedagógico com os pais e encarregados de educação."}
            </p>
          </CartaoConteudo>
        </Cartao>

        {/* TILE 7: DISPONIBILIDADE E AGENDA SEMANAL (Spans 4 cols on LG) */}
        <Cartao className="col-span-1 md:col-span-3 lg:col-span-4 rounded-[5px] border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07182E] shadow-xs">
          <CartaoConteudo className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 mb-4">
              <div className="flex items-center gap-2.5">
                <Clock className="h-5 w-5 text-[#0A192F] dark:text-slate-300 shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-black dark:text-white">
                    Grelha Semanal de Disponibilidade
                  </h3>
                  <span className="text-xs text-neutral-700 dark:text-slate-400 font-normal">
                    Janelas horárias ativas para atribuição de novos alunos
                  </span>
                </div>
              </div>

              <Link
                href="/portal-professor/disponibilidade"
                className="text-xs text-[#FF2D75] hover:underline flex items-center gap-1 font-medium"
              >
                <Calendar className="h-3.5 w-3.5" />
                Gerir Disponibilidade Completa →
              </Link>
            </div>

            {diasAtivos.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                {["Segunda", "Terca", "Quarta", "Quinta", "Sexta", "Sabado", "Domingo"].map((dia) => {
                  const disp = perfil.disponibilidades?.find((d) => d.diaSemana === dia && d.activo);
                  const nomesDias: Record<string, string> = {
                    Segunda: "Seg",
                    Terca: "Ter",
                    Quarta: "Qua",
                    Quinta: "Qui",
                    Sexta: "Sex",
                    Sabado: "Sáb",
                    Domingo: "Dom",
                  };
                  return (
                    <div
                      key={dia}
                      className={`p-2.5 rounded-[5px] border text-center transition-all ${
                        disp
                          ? "bg-slate-50 dark:bg-[#0A192F] border-slate-300 dark:border-slate-700"
                          : "bg-slate-50/40 dark:bg-slate-900/30 border-dashed border-slate-200 dark:border-slate-800 opacity-60"
                      }`}
                    >
                      <span className="text-xs font-medium text-black dark:text-slate-200 block">
                        {nomesDias[dia]}
                      </span>
                      {disp ? (
                        <span className="text-[11px] text-[#FF2D75] block mt-1 font-medium">
                          {disp.horaInicio} - {disp.horaFim}
                        </span>
                      ) : (
                        <span className="text-[11px] text-neutral-600 dark:text-slate-500 block mt-1 font-normal">
                          Folga
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-neutral-700 dark:text-slate-400 font-normal italic">
                Ainda não definiu horários na sua grelha semanal.
              </p>
            )}
          </CartaoConteudo>
        </Cartao>
      </div>
    </div>
  );
}
