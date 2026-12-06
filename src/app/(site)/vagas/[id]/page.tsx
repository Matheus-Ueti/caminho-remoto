import type { Metadata } from 'next'
import Link from 'next/link'
import { cache } from 'react'
import { CartaoDeEstado } from '@/componentes/ui/CartaoDeEstado'
import { Icone } from '@/componentes/ui/Icone'
import { BotaoTentarDeNovo } from '@/componentes/vagas/BotaoTentarDeNovo'
import { DetalheDaVaga } from '@/componentes/vagas/DetalheDaVaga'
import { VagaRemovida } from '@/componentes/vagas/VagaRemovida'
import { buscarVagaPorId } from '@/servicos/vagas'
import estilos from './page.module.css'

interface Propriedades {
  params: Promise<{ id: string }>
}

// O título da aba e a página pedem a mesma vaga: `cache` faz uma chamada só à API.
const buscarVaga = cache(buscarVagaPorId)

export async function generateMetadata({ params }: Propriedades): Promise<Metadata> {
  const resultado = await buscarVaga((await params).id)
  if (resultado.situacao === 'encontrada') {
    return {
      title: resultado.vaga.titulo,
      description: `${resultado.vaga.empresa} · ${resultado.vaga.local}`,
    }
  }
  return { title: resultado.situacao === 'removida' ? 'Vaga não disponível' : 'Vaga' }
}

export default async function PaginaDaVaga({ params }: Propriedades) {
  const resultado = await buscarVaga((await params).id)

  return (
    <div className={`${estilos.pagina} limite-do-site`}>
      <Link href="/vagas" className={estilos.voltar}>
        <Icone nome="seta-esquerda" tamanho={18} espessura={2.2} />
        Voltar para as vagas
      </Link>

      {resultado.situacao === 'encontrada' && <DetalheDaVaga vaga={resultado.vaga} />}

      {resultado.situacao === 'removida' && <VagaRemovida />}

      {resultado.situacao === 'fora-do-ar' && (
        <CartaoDeEstado
          alerta
          nivelDoTitulo="h1"
          selo={{ cor: 'cinza', icone: 'sem-sinal' }}
          titulo="Não conseguimos carregar esta vaga agora"
          texto="O problema é do nosso lado. Tente de novo daqui a pouco."
          className={estilos.foraDoAr}
        >
          <BotaoTentarDeNovo />
        </CartaoDeEstado>
      )}
    </div>
  )
}
