import { CartaoDeEstado } from '@/componentes/ui/CartaoDeEstado'
import { BotaoTentarDeNovo } from '@/componentes/vagas/BotaoTentarDeNovo'
import { CartaoDeVaga } from '@/componentes/vagas/CartaoDeVaga'
import { buscarPrimeirasVagas } from '@/servicos/vagas'
import secao from './Secao.module.css'
import estilos from './VagasRecentes.module.css'

const VAGAS_NO_INICIO = 6

/** As 6 primeiras vagas do catálogo. Carrega à parte, para o resto da página não esperar a API. */
export async function VagasRecentes() {
  const resultado = await buscarPrimeirasVagas(VAGAS_NO_INICIO)

  if (resultado.situacao === 'fora-do-ar') {
    return (
      <CartaoDeEstado
        alerta
        nivelDoTitulo="h3"
        selo={{ cor: 'cinza', icone: 'sem-sinal' }}
        titulo="Não conseguimos carregar as vagas agora"
        texto="O problema é do nosso lado. Tente de novo daqui a pouco."
      >
        <BotaoTentarDeNovo />
      </CartaoDeEstado>
    )
  }

  if (resultado.situacao === 'nenhum-resultado') {
    return (
      <CartaoDeEstado
        nivelDoTitulo="h3"
        imagem="icone-vaga"
        titulo="As vagas estão sendo atualizadas"
        texto="O catálogo de vagas é atualizado a cada 6 horas. Volte daqui a pouco."
      />
    )
  }

  return (
    <div className={secao.grade}>
      {resultado.vagas.map((vaga, indice) => (
        <CartaoDeVaga key={vaga.id} vaga={vaga} indice={indice} />
      ))}
    </div>
  )
}

/** Enquanto as vagas não chegam: cartões de papel com o brilho de carregamento. */
export function EsqueletoDasVagasRecentes() {
  return (
    <div className={secao.grade} aria-busy="true" role="status" aria-label="Carregando vagas">
      {['primeiro', 'segundo', 'terceiro'].map((chave) => (
        <div key={chave} className={`papel-branco ${estilos.cartaoCarregando}`}>
          <div className={`esqueleto ${estilos.linhaTitulo}`} />
          <div className={`esqueleto ${estilos.linhaEmpresa}`} />
          <div className={`esqueleto ${estilos.linhaEtiqueta}`} />
        </div>
      ))}
    </div>
  )
}
