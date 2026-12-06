// @vitest-environment jsdom
// O provedor da sessão pergunta à API quem está logado, e a proteção da área do aluno decide o que mostrar.
import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ProvedorDaSessao, useSessao } from '@/componentes/sessao/ProvedorDaSessao'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

afterEach(cleanup)

function MostrarSessao() {
  const { sessao, tentarDeNovo } = useSessao()
  return (
    <>
      <p>
        {sessao.situacao}
        {sessao.situacao === 'logado' && `: ${sessao.usuario.nome}`}
      </p>
      <button type="button" onClick={tentarDeNovo}>
        Tentar de novo
      </button>
    </>
  )
}

function simularAuthEu(...respostas: Array<() => Response>) {
  const fetchFalso = vi.fn(async () => {
    const proxima = respostas.shift()
    if (!proxima) throw new Error('chamada a mais')
    return proxima()
  })
  vi.stubGlobal('fetch', fetchFalso)
  return fetchFalso
}

const usuario = { id: 'abc', nome: 'Ana Teste', email: 'ana@example.com' }

describe('ProvedorDaSessao', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  it('começa "carregando" e passa para o que a API responder', async () => {
    simularAuthEu(() => new Response(JSON.stringify(usuario), { status: 200 }))
    render(
      <ProvedorDaSessao>
        <MostrarSessao />
      </ProvedorDaSessao>,
    )
    expect(screen.getByText('carregando')).toBeTruthy()
    expect(await screen.findByText('logado: Ana Teste')).toBeTruthy()
  })

  it('"Tentar de novo" pergunta outra vez à API', async () => {
    const fetchFalso = simularAuthEu(
      () => new Response(null, { status: 500 }),
      () => new Response(null, { status: 401 }),
    )
    render(
      <ProvedorDaSessao>
        <MostrarSessao />
      </ProvedorDaSessao>,
    )
    expect(await screen.findByText('fora-do-ar')).toBeTruthy()

    await act(async () => {
      screen.getByRole('button', { name: 'Tentar de novo' }).click()
    })
    expect(await screen.findByText('deslogado')).toBeTruthy()
    expect(fetchFalso).toHaveBeenCalledTimes(2)
  })

  it('useSessao fora do provedor avisa o erro de uso', () => {
    expect(() => render(<MostrarSessao />)).toThrow(
      'useSessao precisa estar dentro do ProvedorDaSessao.',
    )
  })
})
