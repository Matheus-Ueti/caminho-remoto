// MOCK: vídeos de exemplo, ainda não gravados (emBreve). Só `servicos/videos.ts` lê este arquivo.
// Quando houver um Short de verdade, troque o id e apague o `emBreve`.
import type { VideoShort } from '@/tipos/video'

export const videosDeExemplo: VideoShort[] = [
  {
    idDoYoutube: 'EXEMPLO0001',
    titulo: 'Como funciona um atendimento remoto?',
    area: 'Atendimento',
    cursoSlug: 'atendimento-ao-cliente-remoto',
    emBreve: true,
  },
  {
    idDoYoutube: 'EXEMPLO0002',
    titulo: 'Como organizar uma rotina de trabalho em casa?',
    area: 'Administrativo',
    cursoSlug: 'assistente-administrativo-digital',
    emBreve: true,
  },
  {
    idDoYoutube: 'EXEMPLO0003',
    titulo: 'Por onde começar a estudar análise de dados?',
    area: 'Dados',
    cursoSlug: 'dados-para-iniciantes',
    emBreve: true,
  },
]
