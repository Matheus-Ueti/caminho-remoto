// @vitest-environment jsdom
// O caso "deslogado" (ida para o login) é testado no navegador, em testes/navegador/login.spec.ts.
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ProtecaoDaAreaDoAluno } from '@/componentes/area-do-aluno/ProtecaoDaAreaDoAluno'
import { type EstadoDaSessao, useSessao } from '@/componentes/sessao/ProvedorDaSessao'

vi.mock('@/componentes/sessao/ProvedorDaSessao', () => ({ useSessao: vi.fn() }))

afterEach(cleanup)

function comSessao(sessao: EstadoDaSessao, tentarDeNovo = vi.fn()) {
  vi.mocked(useSessao).mockReturnValue({ sessao, tentarDeNovo })
  render(
    <ProtecaoDaAreaDoAluno>
      <p>Conteúdo da área do aluno</p>
    </ProtecaoDaAreaDoAluno>,
  )
  return tentarDeNovo
}

describe('ProtecaoDaAreaDoAluno', () => {
  it('mostra a página para quem está logado', () => {
    comSessao({ situacao: 'logado', usuario: { id: '1', nome: 'Ana', email: 'ana@example.com' } })
    expect(screen.getByText('Conteúdo da área do aluno')).toBeTruthy()
  })

  it('enquanto confere o login, não mostra a página', () => {
    comSessao({ situacao: 'carregando' })
    expect(screen.queryByText('Conteúdo da área do aluno')).toBeNull()
    // O esqueleto de papel avisa o leitor de tela pelo rótulo do role="status".
    expect(screen.getByRole('status', { name: 'Conferindo seu login' })).toBeTruthy()
  })

  it('com a API fora do ar, explica e deixa tentar de novo', () => {
    const tentarDeNovo = comSessao({ situacao: 'fora-do-ar' })
    expect(screen.queryByText('Conteúdo da área do aluno')).toBeNull()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Não conseguimos confirmar seu login agora' }),
    ).toBeTruthy()
    screen.getByRole('button', { name: 'Tentar de novo' }).click()
    expect(tentarDeNovo).toHaveBeenCalledOnce()
  })
})
