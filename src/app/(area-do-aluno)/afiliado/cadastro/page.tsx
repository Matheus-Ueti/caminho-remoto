import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { ComoFuncionaOPrograma } from '@/componentes/afiliado/ComoFuncionaOPrograma'
import { FormularioDeCadastroDeAfiliado } from '@/componentes/afiliado/FormularioDeCadastroDeAfiliado'
import { AreaComMenuLateral } from '@/componentes/area-do-aluno/AreaComMenuLateral'
import { AvisoDeExemplo } from '@/componentes/ui/AvisoDeExemplo'
import { CabecalhoDePagina } from '@/componentes/ui/Titulos'
import { buscarAfiliadoDoNavegador } from '@/servicos/afiliados'
import estilos from './page.module.css'

export const metadata: Metadata = {
  title: 'Cadastro de afiliado',
}

export default async function PaginaDoCadastroDeAfiliado() {
  // Quem já é afiliado neste navegador vai direto para o painel.
  if (await buscarAfiliadoDoNavegador()) redirect('/afiliado/painel')

  return (
    <AreaComMenuLateral>
      <CabecalhoDePagina
        anotacao="comece a divulgar"
        titulo="Cadastro de afiliado"
        texto="Cadastre-se para gerar links dos cursos e acompanhar cliques, vendas e comissões."
      />
      <AvisoDeExemplo atraso={1}>
        <strong>Valores de exemplo, ainda em definição.</strong> Os ganhos dependem das vendas
        realizadas.
      </AvisoDeExemplo>
      <section
        aria-labelledby="titulo-cadastro"
        className={`papel-branco entrada atraso-2 ${estilos.formulario}`}
      >
        <h2 id="titulo-cadastro" className={estilos.titulo}>
          Seus dados
        </h2>
        <FormularioDeCadastroDeAfiliado />
      </section>
      <ComoFuncionaOPrograma />
    </AreaComMenuLateral>
  )
}
