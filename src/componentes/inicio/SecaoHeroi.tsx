import Link from 'next/link'
import { Fragment } from 'react'
import { BordaRasgada } from '@/componentes/estrutura/BordaRasgada'
import { ColagemDoTopo } from '@/componentes/estrutura/ColagemDoTopo'
import { EscritaAMao } from '@/componentes/ui/EscritaAMao'
import { Anotacao } from '@/componentes/ui/Titulos'
import { FormularioDeBusca } from '@/componentes/vagas/FormularioDeBusca'
import { DESCRICAO_DO_SITE } from '@/configuracao/site'
import { FILTROS_INICIAIS, montarEnderecoDasVagas } from '@/servicos/filtrosDeVagas'
import estilos from './SecaoHeroi.module.css'

const SUGESTOES = ['atendimento', 'administrativo', 'dados']

/**
 * Topo da página inicial: colagem animada e a busca de vagas num cartão de papel.
 * Ao abrir, as peças da colagem chegam, o cartão cai e a anotação se escreve, nessa ordem.
 */
export function SecaoHeroi() {
  return (
    <section aria-labelledby="titulo-heroi" className={estilos.heroi}>
      <ColagemDoTopo posicao="72% 35%" className={estilos.colagemNoCelular} animada />
      <BordaRasgada tipo="cima" />
      <BordaRasgada tipo="baixo" className={estilos.bordaNoCelular} />
      <div className={`${estilos.conteudo} limite-do-site`}>
        <div className={`papel-branco entrada ${estilos.cartao}`}>
          <div className={`${estilos.anotacao} escrita-ao-abrir`}>
            <Anotacao grande reta>
              <EscritaAMao texto="vagas home office + cursos com certificado" />
            </Anotacao>
          </div>
          <h1 id="titulo-heroi" className={estilos.titulo}>
            Ache a vaga.
            <br />
            Aprenda o que ela pede.
          </h1>
          <p className={estilos.texto}>{DESCRICAO_DO_SITE}</p>
          <FormularioDeBusca
            id="busca-heroi"
            placeholder="Que vaga você procura? Ex.: atendimento"
            botao="seta"
          />
          <p className={estilos.sugestoes}>
            Experimente:{' '}
            {SUGESTOES.map((sugestao, indice) => (
              <Fragment key={sugestao}>
                {indice > 0 && ' · '}
                <Link href={montarEnderecoDasVagas({ ...FILTROS_INICIAIS, busca: sugestao })}>
                  {sugestao}
                </Link>
              </Fragment>
            ))}
          </p>
        </div>
      </div>
    </section>
  )
}
