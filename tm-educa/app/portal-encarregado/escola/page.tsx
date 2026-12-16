export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import {
  Building2,
  Award,
  CheckSquare,
  Megaphone,
  CreditCard,
  MessageSquare,
} from "lucide-react";
import { obterUtilizadorAutenticado } from "@/modulos/autenticacao/consultas";
import { obterDadosEscolaresEncarregado } from "@/modulos/escolas/consultas";
import { MensagemDiretaPaiEscola } from "@/componentes/escolas/MensagemDiretaPaiEscola";
import { formatarKz } from "@/regras/calculo-preco";

export const metadata = {
  title: "Vida Escolar | Portal dos Pais TM-Educa",
};

export default async function PaginaEscolaEncarregado() {
  const utilizador = await obterUtilizadorAutenticado();
  if (!utilizador || !utilizador.perfilEncarregado) {
    redirect("/entrar?callbackUrl=/portal-encarregado/escola");
  }

  const dados = await obterDadosEscolaresEncarregado(
    utilizador.perfilEncarregado.id,
    utilizador.id,
  );

  if (dados.matriculas.length === 0) {
    return (
      <div className="container mx-auto max-w-4xl py-6">
        <div className="rounded-[10px] border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
          <Building2 className="mx-auto h-8 w-8 text-[#FF2D75]" />
          <h1 className="mt-3 text-lg font-bold text-black dark:text-white">
            A escola do seu filho ainda não está ligada à TM-Educa
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Assim que a direção escolar matricular o seu filho na plataforma com o seu e-mail ({utilizador.email}), as notas, faltas, comunicados e propinas aparecerão automaticamente aqui.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="tm-stagger container mx-auto max-w-7xl space-y-5 px-0 py-0 lg:px-8 lg:py-6">
      <div>
        <h1 className="text-xl font-bold text-black dark:text-white">
          Vida Escolar & Comunicação
        </h1>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
          Notas, faltas, comunicados oficiais, propinas e mensagens diretas com a escola.
        </p>
      </div>

      {/* Matrículas */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {dados.matriculas.map((m) => (
          <div
            key={m.id}
            className="rounded-[10px] border border-white/10 border-l-[3px] border-l-[#FF2D75] bg-gradient-to-br from-[#0A192F] via-[#0B1E38] to-[#071426] p-5 text-white"
          >
            <p className="text-[10.5px] font-bold uppercase tracking-widest text-[#FF6E9C]">
              {m.escola.nome} · {m.numeroEstudante}
            </p>
            <p className="mt-1 text-lg font-bold">{m.aluno.nomeCompleto}</p>
            <p className="mt-0.5 text-xs text-slate-300">
              Turma {m.turma.nome} · {m.turma.anoEscolar} · Turno {m.turma.turno}
            </p>
          </div>
        ))}
      </div>

      {/* Bento Grid: Notas + Assiduidade */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-[10px] border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7 dark:border-slate-800 dark:bg-[#07182E]">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-black dark:text-white">
            <Award className="h-4 w-4 text-[#FF2D75]" />
            Boletim de Notas ({dados.notas.length})
          </h2>
          {dados.notas.length === 0 ? (
            <p className="text-xs text-slate-500">Ainda sem notas lançadas.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {dados.notas.map((n) => (
                <div key={n.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <p className="font-semibold text-black dark:text-white">
                      {n.disciplina} · {n.aluno.nomeCompleto}
                    </p>
                    <p className="text-slate-500">
                      {n.trimestre}
                      {n.observacao ? ` · ${n.observacao}` : ""}
                    </p>
                  </div>
                  <span
                    className={`rounded-[6px] px-2.5 py-1 text-sm font-bold tabular-nums ${
                      n.nota < 10
                        ? "bg-[#FF2D75] text-white"
                        : "bg-[#0A192F] text-white"
                    }`}
                  >
                    {n.nota.toFixed(1)} val
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-[10px] border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-[#07182E]">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-black dark:text-white">
            <CheckSquare className="h-4 w-4 text-[#FF2D75]" />
            Assiduidade Recente
          </h2>
          {dados.presencas.length === 0 ? (
            <p className="text-xs text-slate-500">Sem registos de chamada ainda.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {dados.presencas.slice(0, 8).map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <p className="font-semibold text-black dark:text-white">
                      {p.aluno.nomeCompleto}
                    </p>
                    <p className="text-slate-500">
                      {new Intl.DateTimeFormat("pt-PT", { dateStyle: "short" }).format(
                        new Date(p.data),
                      )}
                    </p>
                  </div>
                  <span
                    className={`rounded-[5px] px-2 py-0.5 font-semibold ${
                      p.estado === "Falta"
                        ? "bg-[#FF2D75] text-white"
                        : "border border-slate-200 text-black dark:border-slate-700 dark:text-white"
                    }`}
                  >
                    {p.estado}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Comunicados + Mensagens + Propinas */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-[10px] border border-slate-200 bg-white p-5 shadow-sm lg:col-span-6 dark:border-slate-800 dark:bg-[#07182E]">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-black dark:text-white">
            <Megaphone className="h-4 w-4 text-[#FF2D75]" />
            Comunicados da Escola
          </h2>
          {dados.comunicados.length === 0 ? (
            <p className="text-xs text-slate-500">Sem comunicados publicados.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {dados.comunicados.map((c) => (
                <div key={c.id} className="py-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-black dark:text-white">{c.titulo}</p>
                    <span className="text-[10.5px] font-semibold text-[#FF2D75]">
                      {c.tipo}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600 dark:text-slate-400">{c.mensagem}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4 rounded-[10px] border border-slate-200 bg-white p-5 shadow-sm lg:col-span-6 dark:border-slate-800 dark:bg-[#07182E]">
          <h2 className="flex items-center gap-2 text-sm font-bold text-black dark:text-white">
            <MessageSquare className="h-4 w-4 text-[#FF2D75]" />
            Mensagens com a Escola
          </h2>
          <MensagemDiretaPaiEscola matriculas={dados.matriculas} />
          <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2 dark:divide-slate-800 dark:border-slate-800">
            {dados.mensagens.slice(0, 6).map((msg) => (
              <div key={msg.id} className="py-2.5 text-xs">
                <p className="font-semibold text-black dark:text-white">
                  {msg.remetente.nomeCompleto}
                </p>
                <p className="mt-0.5 text-slate-600 dark:text-slate-400">{msg.conteudo}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {dados.propinas.length > 0 && (
        <section className="rounded-[10px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#07182E]">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-black dark:text-white">
            <CreditCard className="h-4 w-4 text-[#FF2D75]" />
            Propinas Escolares
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {dados.propinas.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-2.5 text-xs">
                <div>
                  <p className="font-semibold text-black dark:text-white">
                    {p.escola.nome} · {p.mesReferencia} ({p.aluno.nomeCompleto})
                  </p>
                  <p className="font-mono text-[11px] text-slate-500">{p.numeroFatura}</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="font-bold tabular-nums text-black dark:text-white">
                    {formatarKz(p.valorKz)}
                  </span>
                  <span
                    className={`rounded-[5px] px-2 py-0.5 text-[11px] font-semibold ${
                      p.estado === "Pago"
                        ? "bg-[#0A192F] text-white"
                        : "bg-[#FF2D75] text-white"
                    }`}
                  >
                    {p.estado}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
