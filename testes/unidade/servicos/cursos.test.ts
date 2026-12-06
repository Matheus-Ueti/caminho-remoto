import { describe, expect, it } from 'vitest'
import { buscarCursoPorSlug, buscarCursos, contarAulas } from '@/servicos/cursos'

describe('cursos', () => {
  it('acha o curso pelo slug do endereço', async () => {
    const curso = await buscarCursoPorSlug('atendimento-ao-cliente-remoto')
    expect(curso?.titulo).toBe('Atendimento ao Cliente Remoto')
    expect(await buscarCursoPorSlug('nao-existe')).toBeUndefined()
  })

  it('cada curso tem slug único, para o endereço /cursos/[slug] não se repetir', async () => {
    const slugs = (await buscarCursos()).map((curso) => curso.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('soma as aulas de todos os módulos', async () => {
    const curso = await buscarCursoPorSlug('atendimento-ao-cliente-remoto')
    if (!curso) throw new Error('curso de exemplo sumiu')
    const esperado = curso.modulos.reduce((soma, modulo) => soma + modulo.quantidadeDeAulas, 0)
    expect(contarAulas(curso)).toBe(esperado)
    expect(contarAulas({ ...curso, modulos: [] })).toBe(0)
  })
})
