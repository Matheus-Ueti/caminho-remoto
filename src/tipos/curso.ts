export type NivelDoCurso = 'Primeiro emprego' | 'Júnior' | 'Pleno'

export interface Modulo {
  titulo: string
  quantidadeDeAulas: number
}

export interface Curso {
  slug: string
  titulo: string
  resumo: string
  descricao: string
  area: string
  nivel: NivelDoCurso
  duracaoEmHoras: number
  preco: number
  autor: string
  modulos: Modulo[]
  aprendizados: string[]
  /** O que o certificado do curso comprova. */
  competencias: string[]
}
