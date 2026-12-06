import { cookies } from 'next/headers'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { confirmarCompraDeDemonstracao } from '@/acoes/compras'
import { FORMULARIO_VAZIO } from '@/tipos/formulario'
import { limparMemoria, memoria } from '../ajudantes/memoria'
import { criarCookiesFalsos, destinoDoRedirecionamento } from '../ajudantes/next'

vi.mock('next/headers', () => ({ cookies: vi.fn() }))
vi.mock('next/navigation', async () => {
  const { redirecionar } = await import('../ajudantes/next')
  return { redirect: redirecionar }
})

function formulario(campos: Record<string, string>): FormData {
  const dados = new FormData()
  for (const [nome, valor] of Object.entries(campos)) dados.set(nome, valor)
  return dados
}

beforeEach(() => {
  limparMemoria()
  vi.mocked(cookies).mockResolvedValue(
    criarCookiesFalsos() as unknown as Awaited<ReturnType<typeof cookies>>,
  )
})

describe('confirmarCompraDeDemonstracao', () => {
  it('pede nome, e-mail e a forma de pagamento, sem registrar a venda', async () => {
    const estado = await confirmarCompraDeDemonstracao(
      'dados-para-iniciantes',
      FORMULARIO_VAZIO,
      formulario({ nome: '', email: '', pagamento: 'boleto' }),
    )
    expect(estado.erros).toEqual({
      nome: 'Digite seu nome.',
      email: 'Digite seu e-mail.',
      pagamento: 'Escolha a forma de pagamento.',
    })
    expect(memoria.vendas).toEqual([])
  })

  it('não lê nenhum dado de cartão: só nome, e-mail e a escolha', async () => {
    const estado = await confirmarCompraDeDemonstracao(
      'dados-para-iniciantes',
      FORMULARIO_VAZIO,
      formulario({ nome: 'A', email: 'ana@example.com', pagamento: 'cartao', numero: '4111' }),
    )
    expect(Object.keys(estado.valores)).toEqual(['nome', 'email', 'pagamento'])
  })

  it('registra a venda e leva à confirmação', async () => {
    const destino = await destinoDoRedirecionamento(() =>
      confirmarCompraDeDemonstracao(
        'dados-para-iniciantes',
        FORMULARIO_VAZIO,
        formulario({ nome: 'Ana Teste', email: 'ana@example.com', pagamento: 'pix' }),
      ),
    )
    expect(destino).toBe('/checkout/dados-para-iniciantes/confirmado')
    expect(memoria.vendas).toHaveLength(1)
  })

  it('curso que não existe volta para a lista de cursos', async () => {
    const destino = await destinoDoRedirecionamento(() =>
      confirmarCompraDeDemonstracao(
        'nao-existe',
        FORMULARIO_VAZIO,
        formulario({ nome: 'Ana Teste', email: 'ana@example.com', pagamento: 'pix' }),
      ),
    )
    expect(destino).toBe('/cursos')
  })
})
