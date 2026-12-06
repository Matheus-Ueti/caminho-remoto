// MOCK: currículo de exemplo. Salvar ainda não guarda nada.
// Depende de mudança na API: guardar currículo e arquivos.
import { curriculoDeExemplo } from '@/dados-mock/curriculo'
import { buscarResumoDoAluno } from '@/servicos/aluno'
import type { Curriculo, CursoDoCurriculo } from '@/tipos/curriculo'

export const TAMANHO_MAXIMO_DO_RESUMO = 500

export async function buscarCurriculo(): Promise<Curriculo> {
  return curriculoDeExemplo
}

// MOCK: finge que salvou. Nada é enviado nem guardado.
export async function salvarCurriculo(_curriculo: Curriculo): Promise<void> {}

/** Cursos concluídos com certificado entram sozinhos na formação do currículo. */
export async function buscarCursosDoCurriculo(): Promise<CursoDoCurriculo[]> {
  const { certificados } = await buscarResumoDoAluno()
  return certificados.map(({ certificado, curso }) => ({
    titulo: curso.titulo,
    duracaoEmHoras: curso.duracaoEmHoras,
    codigoDoCertificado: certificado.codigo,
  }))
}
