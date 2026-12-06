import Link from 'next/link'
import { BotaoLink } from '@/componentes/ui/Botao'
import { CartaoDeEstado } from '@/componentes/ui/CartaoDeEstado'
import { Icone } from '@/componentes/ui/Icone'
import { BotaoTentarDeNovo } from '@/componentes/vagas/BotaoTentarDeNovo'
import { BotaoDosFiltros } from '@/componentes/vagas/FiltrosNoCelular'
import { FolhaDeVagas } from '@/componentes/vagas/FolhaDeVagas'
import { Paginacao } from '@/componentes/vagas/Paginacao'
import { SugestoesDeBusca } from '@/componentes/vagas/SugestoesDeBusca'
import {
  contarFiltrosAtivos,
  enderecoSemFiltros,
  filtrarVagas,
  listarFiltrosAtivos,
  paginar,
} from '@/servicos/filtrosDeVagas'
import { buscarVagas } from '@/servicos/vagas'
import type { FiltrosDasVagas } from '@/tipos/vaga'
import { contar } from '@/utilitarios/formatacao'
import chips from './Chips.module.css'
import estilos from './ResultadoDaBusca.module.css'

interface Propriedades {
  filtros: FiltrosDasVagas
}

function textoDaContagem(total: number, busca: string): string {
  const vagas = contar(total, 'vaga', 'vagas')
  return busca ? `${vagas} com “${busca}” no título` : `${vagas} home office`
}

function LinhaDaContagem({ texto, filtros }: { texto: string; filtros: FiltrosDasVagas }) {
  return (
    <div className={estilos.linhaDaContagem}>
      <h2 aria-live="polite" className={estilos.contagem}>
        {texto}
      </h2>
      <BotaoDosFiltros quantidade={contarFiltrosAtivos(filtros)} />
    </div>
  )
}

function FiltrosAtivos({ filtros }: Propriedades) {
  const ativos = listarFiltrosAtivos(filtros)
  if (ativos.length === 0) return null
  return (
    <div className={`${chips.lista} ${estilos.filtrosAtivos}`}>
      {ativos.map((filtro) => (
        <Link
          key={filtro.rotulo}
          href={filtro.enderecoSemEle}
          scroll={false}
          aria-label={`Remover filtro ${filtro.rotulo}`}
          className={`${chips.chip} ${chips.filtro}`}
        >
          {filtro.rotulo}
          <Icone nome="fechar" tamanho={14} espessura={3} />
        </Link>
      ))}
    </div>
  )
}

/** Busca na API, aplica os filtros, pagina e mostra o estado certo: lista, vazio ou fora do ar. */
export async function ResultadoDaBusca({ filtros }: Propriedades) {
  const resultado = await buscarVagas(filtros.busca || undefined)

  if (resultado.situacao === 'fora-do-ar') {
    return (
      <>
        <LinhaDaContagem texto="Vagas" filtros={filtros} />
        <CartaoDeEstado
          alerta
          nivelDoTitulo="h3"
          selo={{ cor: 'cinza', icone: 'sem-sinal' }}
          titulo="Não conseguimos carregar as vagas agora"
          texto="O problema é do nosso lado, não da sua busca. Tente de novo daqui a pouco."
        >
          <BotaoTentarDeNovo />
        </CartaoDeEstado>
      </>
    )
  }

  const vagas = resultado.situacao === 'encontradas' ? resultado.vagas : []
  const filtradas = filtrarVagas(vagas, filtros)
  const pagina = paginar(filtradas, filtros.pagina)
  const contagem = (
    <LinhaDaContagem texto={textoDaContagem(filtradas.length, filtros.busca)} filtros={filtros} />
  )

  // A API não achou nada com esse texto no título.
  if (resultado.situacao === 'nenhum-resultado' && filtros.busca) {
    return (
      <>
        {contagem}
        <FiltrosAtivos filtros={filtros} />
        <CartaoDeEstado
          nivelDoTitulo="h3"
          imagem="icone-vaga"
          titulo="Nenhuma vaga com esse texto no título"
          texto="Tente outra palavra, mais curta ou mais comum. Por exemplo:"
        >
          <SugestoesDeBusca filtros={filtros} estilo="contornado" comRotulo={false} />
        </CartaoDeEstado>
      </>
    )
  }

  // O catálogo está vazio (ex.: a API ainda está buscando as vagas no Jooble).
  if (resultado.situacao === 'nenhum-resultado') {
    return (
      <>
        {contagem}
        <CartaoDeEstado
          nivelDoTitulo="h3"
          imagem="icone-vaga"
          titulo="As vagas estão sendo atualizadas"
          texto="O catálogo de vagas é atualizado a cada 6 horas. Volte daqui a pouco."
        />
      </>
    )
  }

  // Havia vagas, mas os filtros tiraram todas.
  if (filtradas.length === 0) {
    return (
      <>
        {contagem}
        <FiltrosAtivos filtros={filtros} />
        <CartaoDeEstado
          nivelDoTitulo="h3"
          imagem="icone-vaga"
          titulo="Nenhuma vaga com esses filtros"
          texto="Tire algum filtro para ver mais vagas."
        >
          <BotaoLink href={enderecoSemFiltros(filtros)} tamanho="medio">
            Limpar filtros
          </BotaoLink>
        </CartaoDeEstado>
      </>
    )
  }

  return (
    <>
      {contagem}
      <FiltrosAtivos filtros={filtros} />
      <FolhaDeVagas vagas={pagina.vagas} entrada linhasAnimadas />
      <Paginacao filtros={filtros} pagina={pagina} />
    </>
  )
}

/** Enquanto a API responde: a mesma linha da contagem e uma folha com o brilho de carregamento. */
export function CarregandoVagas({ filtros }: Propriedades) {
  const larguras = [
    ['62%', '40%'],
    ['54%', '34%'],
    ['70%', '44%'],
    ['48%', '30%'],
    ['58%', '38%'],
  ]
  return (
    <>
      <LinhaDaContagem texto="Carregando vagas…" filtros={filtros} />
      <div className="papel-branco" aria-busy="true" role="status" aria-label="Carregando vagas">
        <div className={estilos.carregando}>
          {larguras.map(([titulo, empresa]) => (
            <div key={titulo} className={estilos.linhaCarregando}>
              <div className={`esqueleto ${estilos.tituloCarregando}`} style={{ width: titulo }} />
              <div
                className={`esqueleto ${estilos.empresaCarregando}`}
                style={{ width: empresa }}
              />
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
