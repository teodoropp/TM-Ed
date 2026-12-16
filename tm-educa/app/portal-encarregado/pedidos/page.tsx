export const dynamic = "force-dynamic";

import Link from "next/link";
import { redirect } from "next/navigation";
import { obterUtilizadorAutenticado } from "@/modulos/autenticacao/consultas";
import { obterMeusPedidos } from "@/modulos/pedidos/consultas";
import { Botao } from "@/componentes/ui/botao";
import { CabecalhoPaginaPais } from "@/componentes/encarregados/CabecalhoPaginaPais";
import { EstadoVazioPais } from "@/componentes/encarregados/EstadoVazioPais";
import { ListaPedidosEncarregado } from "@/componentes/pedidos/lista-pedidos-encarregado";
import { CabecalhoMovel } from "@/componentes/mobile/primitivas";
import { PlusCircle, ClipboardList, Plus } from "lucide-react";

export const metadata = {
  title: "Pedidos de Apoio | Portal dos Pais",
};

export default async function PaginaMeusPedidos() {
  const utilizador = await obterUtilizadorAutenticado();
  if (!utilizador || utilizador.funcao !== "ENCARREGADO") {
    redirect("/entrar?callbackUrl=/portal-encarregado/pedidos");
  }

  const pedidos = await obterMeusPedidos();

  return (
    <div className="container mx-auto max-w-7xl space-y-5 px-0 py-0 lg:px-8 lg:py-8">
      {/* TELEMÓVEL */}
      <div className="lg:hidden">
        <CabecalhoMovel
          titulo="Pedidos de apoio"
          descricao="Estado de cada solicitação e o explicador atribuído."
          acao={
            <Link
              href="/portal-encarregado/pedidos/novo"
              aria-label="Novo pedido"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FF2D75] text-white"
            >
              <Plus className="h-[18px] w-[18px]" />
            </Link>
          }
        />
      </div>

      <div className="hidden lg:block">
      <CabecalhoPaginaPais
        titulo="Pedidos de Apoio"
        descricao="Estado de cada solicitação e o explicador atribuído a cada acompanhamento."
        icone={ClipboardList}
        acoes={
          <Link href="/portal-encarregado/pedidos/novo">
            <Botao className="h-9 gap-2 rounded-[5px] bg-[#FF2D75] font-normal text-white hover:bg-[#E11D48]">
              <PlusCircle className="h-4 w-4" />
              Novo Pedido
            </Botao>
          </Link>
        }
      />
      </div>

      {pedidos.length === 0 ? (
        <EstadoVazioPais
          icone={ClipboardList}
          titulo="Nenhum pedido registado"
          descricao="Ainda não solicitou apoio para os seus filhos. Submeta uma solicitação e receba uma proposta em menos de 24 horas úteis."
          acao={{
            rotulo: "Solicitar Acompanhamento",
            href: "/portal-encarregado/pedidos/novo",
          }}
        />
      ) : (
        <ListaPedidosEncarregado
          pedidos={pedidos.map((ped) => ({
            id: ped.id,
            estado: ped.estado,
            disciplina: ped.disciplina.nome,
            disciplinasAdicionais: ped.disciplinasAdicionais ?? null,
            anoEscolar: ped.anoEscolar.nome,
            aluno: ped.aluno.nomeCompleto,
            modalidade: ped.modalidade,
            municipio: ped.municipio ?? null,
            horarioPreferencial: ped.horarioPreferencial,
            duracaoMinutos: ped.duracaoMinutos,
            frequenciaSemanal: ped.frequenciaSemanal,
            estimativaMensalKz: ped.estimativaMensalKz,
            explicador: ped.professorAtribuido?.utilizador.nomeCompleto ?? null,
          }))}
        />
      )}
    </div>
  );
}
