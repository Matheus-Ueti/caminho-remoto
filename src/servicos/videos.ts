// MOCK: devolve os vídeos de exemplo. Ainda não há integração com a API do YouTube.
import { videosDeExemplo } from '@/dados-mock/videos'
import type { VideoShort } from '@/tipos/video'

export async function buscarVideos(): Promise<VideoShort[]> {
  return videosDeExemplo
}

export async function buscarVideosDoCurso(cursoSlug: string): Promise<VideoShort[]> {
  return videosDeExemplo.filter((video) => video.cursoSlug === cursoSlug)
}

export async function buscarVideosDaVaga(vagaId: string): Promise<VideoShort[]> {
  return videosDeExemplo.filter((video) => video.vagaId === vagaId)
}

/** O player só carrega depois do clique, pelo youtube-nocookie.com, e já começa tocando. */
export function montarEnderecoDoPlayer(video: VideoShort): string {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.idDoYoutube)}?autoplay=1&playsinline=1&rel=0`
}
