import Link from 'next/link'
import { FolhaDeVagas } from '@/componentes/vagas/FolhaDeVagas'
import { buscarPrimeirasVagas } from '@/servicos/vagas'
import estilos from './DetalheDaVaga.module.css'

interface Propriedades {
  titulo: string
  quantidade: number
  excetoId?: string
}

/** Lista curta de vagas recentes, numa folha de caderno. Some se a API não responder. */
export async function OutrasVagas({ titulo, quantidade, excetoId }: Propriedades) {
  const resultado = await buscarPrimeirasVagas(quantidade, excetoId)
  if (resultado.situacao !== 'encontradas') return null

  return (
    <section aria-labelledby="titulo-outras-vagas">
      <div className={estilos.cabecaDaLista}>
        <h2 id="titulo-outras-vagas" className={estilos.subtitulo}>
          {titulo}
        </h2>
        <Link href="/vagas" className={estilos.verTodas}>
          Ver todas →
        </Link>
      </div>
      <FolhaDeVagas vagas={resultado.vagas} formato="curta" />
    </section>
  )
}
