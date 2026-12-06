export interface ArquivoDoCurriculo {
  nome: string
  formato: 'PDF' | 'Word'
  tamanhoEmKb: number
  /** AAAA-MM-DD */
  enviadoEm: string
}

export interface Experiencia {
  id: string
  cargo: string
  empresa: string
  modalidade: string
  periodo: string
  descricao: string
}

export interface Formacao {
  id: string
  titulo: string
  instituicao: string
  conclusao: string
}

export interface Idioma {
  idioma: string
  nivel: string
}

export interface Curriculo {
  arquivo?: ArquivoDoCurriculo
  resumo: string
  experiencias: Experiencia[]
  formacoes: Formacao[]
  habilidades: string[]
  idiomas: Idioma[]
  linkedin: string
}

/** Curso concluído na plataforma: entra sozinho na formação do currículo. */
export interface CursoDoCurriculo {
  titulo: string
  duracaoEmHoras: number
  codigoDoCertificado: string
}
