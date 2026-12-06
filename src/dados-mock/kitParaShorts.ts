// MOCK: modelos de texto de exemplo para quem divulga os cursos em Shorts.
import type { ModeloDoKit } from '@/tipos/afiliado'

export const modelosDoKitParaShorts: ModeloDoKit[] = [
  { tipo: 'Título', texto: 'O que estudar para trabalhar de casa em [área]' },
  { tipo: 'Título', texto: '3 coisas que vagas remotas de [área] costumam pedir' },
  {
    tipo: 'Descrição',
    texto:
      'Neste vídeo eu mostro o que costuma aparecer nas vagas home office de [área] e um curso para estudar esses temas. Link: [seu link curto]',
  },
  {
    tipo: 'Comentário fixado',
    texto: 'O curso que comentei no vídeo está aqui: [seu link curto]',
  },
  {
    tipo: 'Hashtags',
    texto: '#homeoffice #trabalhoremoto #vagasremotas #qualificacao #shorts',
  },
]
