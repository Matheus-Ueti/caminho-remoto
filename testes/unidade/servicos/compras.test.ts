import { cookies } from 'next/headers'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { gerarLink } from '@/servicos/afiliados'
import { registrarCompraDeDemonstracao } from '@/servicos/compras'
import { limparMemoria, memoria } from '../ajudantes/memoria'
import { criarCookiesFalsos } from '../ajudantes/next'

vi.mock('next/headers', () => ({ cookies: vi.fn() }))

function usarCookies(iniciais: Record<string, string> = {}) {
  vi.mocked(cookies).mockResolvedValue(
    criarCookiesFalsos(iniciais) as unknown as Awaited<ReturnType<typeof cookies>>,
  )
}

beforeEach(() => {
  limparMemoria()
  usarCookies()
})

describe('registrarCompraDeDemonstracao', () => {
  it('registra a venda com o preço do curso, sem link de afiliado', async () => {
    expect(await registrarCompraDeDemonstracao('dados-para-iniciantes')).toBe(true)
    expect(memoria.vendas).toHaveLength(1)
    expect(memoria.vendas[0]).toMatchObject({
      cursoSlug: 'dados-para-iniciantes',
      valor: 297,
      codigoDoLink: undefined,
    })
    expect(memoria.comissoes).toEqual([])
  })

  it('usa o link guardado no cookie e gera a comissão do afiliado', async () => {
    const link = gerarLink('a1', 'dados-para-iniciantes', 'youtube_shorts')
    usarCookies({ link_de_afiliado: link.codigo })

    await registrarCompraDeDemonstracao('dados-para-iniciantes')

    expect(memoria.vendas[0]?.codigoDoLink).toBe(link.codigo)
    expect(memoria.comissoes).toHaveLength(1)
    expect(memoria.comissoes[0]?.valor).toBeCloseTo(89.1)
  })

  it('recusa um curso que não existe, sem registrar nada', async () => {
    expect(await registrarCompraDeDemonstracao('curso-que-nao-existe')).toBe(false)
    expect(memoria.vendas).toEqual([])
  })
})
