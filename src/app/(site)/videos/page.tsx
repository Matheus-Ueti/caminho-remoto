import type { Metadata } from 'next'
import { Carimbo } from '@/componentes/ui/Carimbo'
import { CartaoDeEstado } from '@/componentes/ui/CartaoDeEstado'
import { CabecalhoDePagina } from '@/componentes/ui/Titulos'
import { CartaoDeVideo } from '@/componentes/videos/CartaoDeVideo'
import { buscarVideos } from '@/servicos/videos'
import estilos from './page.module.css'

export const metadata: Metadata = {
  title: 'Vídeos curtos',
  description: 'Vídeos curtos sobre o que estudar e como é trabalhar de casa.',
}

export default async function PaginaDosVideos() {
  const videos = await buscarVideos()

  return (
    <div className={`${estilos.pagina} limite-do-site`}>
      <CabecalhoDePagina
        anotacao="dicas rápidas, direto dos Shorts"
        titulo="Vídeos curtos"
        texto="Vídeos curtos sobre o que estudar e como é trabalhar de casa."
      >
        {/* MOCK: os vídeos ainda são de exemplo. */}
        <Carimbo rotacao={-4} />
      </CabecalhoDePagina>
      {videos.length > 0 ? (
        <div className={estilos.grade}>
          {videos.map((video, indice) => (
            <CartaoDeVideo key={video.idDoYoutube} video={video} indice={indice} />
          ))}
        </div>
      ) : (
        <CartaoDeEstado
          imagem="icone-estudo"
          titulo="Os vídeos estão a caminho"
          texto="Ainda não há vídeos por aqui. Volte em breve."
        />
      )}
    </div>
  )
}
