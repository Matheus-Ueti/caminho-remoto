// MOCK: devolve os cursos de exemplo. Quando a API tiver cursos, só o corpo destas funções muda.
import { cursosDeExemplo } from '@/dados-mock/cursos'
import type { Curso } from '@/tipos/curso'
import type { Vaga } from '@/tipos/vaga'

export async function buscarCursos(): Promise<Curso[]> {
  return cursosDeExemplo
}

export async function buscarCursoPorSlug(slug: string): Promise<Curso | undefined> {
  return cursosDeExemplo.find((curso) => curso.slug === slug)
}

/** Total de aulas do curso: a soma das aulas de cada módulo. */
export function contarAulas(curso: Curso): number {
  return curso.modulos.reduce((soma, modulo) => soma + modulo.quantidadeDeAulas, 0)
}

/**
 * DECISÃO EM ABERTO: regra para ligar vaga e curso (a vaga do Jooble não traz competências).
 * Enquanto a regra não existe, a página da vaga mostra um curso de exemplo, com o selo "Exemplo".
 */
export async function buscarCursoSugeridoParaVaga(_vaga: Vaga): Promise<Curso | undefined> {
  return cursosDeExemplo[0]
}
