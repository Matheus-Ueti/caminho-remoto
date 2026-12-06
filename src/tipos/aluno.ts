import type { Curso } from '@/tipos/curso'

export interface Matricula {
  cursoSlug: string
  /** De 0 a 100. */
  progressoEmPorcentagem: number
}

export interface Certificado {
  codigo: string
  cursoSlug: string
  /** AAAA-MM-DD */
  emitidoEm: string
}

export interface Aluno {
  nome: string
  email: string
  matriculas: Matricula[]
  certificados: Certificado[]
}

export interface MatriculaComCurso {
  curso: Curso
  progressoEmPorcentagem: number
}

export interface CertificadoComCurso {
  certificado: Certificado
  curso: Curso
  nomeDoAluno: string
}

/** O que a área do aluno mostra de uma vez: cursos, certificados e competências. */
export interface ResumoDoAluno {
  matriculas: MatriculaComCurso[]
  certificados: CertificadoComCurso[]
  /** Competências dos cursos com certificado, sem repetição. */
  competenciasComprovadas: string[]
}
