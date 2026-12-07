import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Anotacao } from '@/componentes/ui/Titulos'
import {
  LateralDosFiltros,
  ProvedorDosFiltrosNoCelular,
} from '@/componentes/vagas/FiltrosNoCelular'
import { FormularioDeBusca } from '@/componentes/vagas/FormularioDeBusca'
import { PainelDeFiltros } from '@/componentes/vagas/PainelDeFiltros'
import { CarregandoVagas, ResultadoDaBusca } from '@/componentes/vagas/ResultadoDaBusca'
import { SugestoesDeBusca } from '@/componentes/vagas/SugestoesDeBusca'
import { FREQUENCIA_DAS_VAGAS } from '@/configuracao/site'
import { lerFiltros, montarEnderecoDasVagas } from '@/servicos/filtrosDeVagas'
import estilos from './page.module.css'

export const metadata: Metadata = {
  title: 'Vagas home office',
  description: `Vagas de trabalho remoto do Brasil todo, atualizadas ${FREQUENCIA_DAS_VAGAS}.`,
}

interface Propriedades {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PaginaDasVagas({ searchParams }: Propriedades) {
  const filtros = lerFiltros(await searchParams)

  return (
    <>
      <section aria-labelledby="titulo-vagas" className={`${estilos.topo} limite-do-site`}>
        <Anotacao>atualizadas {FREQUENCIA_DAS_VAGAS}</Anotacao>
        <h1 id="titulo-vagas" className={estilos.titulo}>
          Vagas home office
        </h1>
        <FormularioDeBusca
          id="busca-vagas"
          placeholder="Busque pelo título. Ex.: atendimento"
          filtros={filtros}
          className={estilos.busca}
        />
        <SugestoesDeBusca filtros={filtros} className={estilos.sugestoes} />
      </section>

      <ProvedorDosFiltrosNoCelular>
        <div className={`${estilos.colunas} limite-do-site`}>
          <LateralDosFiltros>
            <PainelDeFiltros filtros={filtros} />
          </LateralDosFiltros>
          <div className={estilos.resultados}>
            {/* A chave muda com o endereço, para o esqueleto aparecer a cada nova busca ou filtro. */}
            <Suspense
              key={montarEnderecoDasVagas(filtros)}
              fallback={<CarregandoVagas filtros={filtros} />}
            >
              <ResultadoDaBusca filtros={filtros} />
            </Suspense>
            <p className={estilos.nota}>A candidatura acontece no site original de cada vaga.</p>
          </div>
        </div>
      </ProvedorDosFiltrosNoCelular>
    </>
  )
}
