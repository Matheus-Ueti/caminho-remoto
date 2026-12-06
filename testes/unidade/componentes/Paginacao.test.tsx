// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Paginacao } from '@/componentes/vagas/Paginacao'
import { FILTROS_INICIAIS, paginar } from '@/servicos/filtrosDeVagas'
import type { FiltrosDasVagas } from '@/tipos/vaga'
import { criarVagas } from '../ajudantes/vaga'

afterEach(cleanup)

function mostrar(total: number, pagina: number, filtros: Partial<FiltrosDasVagas> = {}) {
  render(
    <Paginacao
      filtros={{ ...FILTROS_INICIAIS, ...filtros, pagina }}
      pagina={paginar(criarVagas(total), pagina)}
    />,
  )
}

describe('Paginacao', () => {
  it('mostra o intervalo e marca a página atual', () => {
    mostrar(24, 2)
    expect(screen.getByText('Mostrando 21 a 24 de 24')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Página 2' }).getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('link', { name: 'Página 1' }).getAttribute('aria-current')).toBeNull()
  })

  it('na primeira página, "Anterior" fica desligado; na última, "Próxima"', () => {
    mostrar(24, 1)
    expect(screen.queryByRole('link', { name: '← Anterior' })).toBeNull()
    expect(screen.getByText('← Anterior').getAttribute('aria-disabled')).toBe('true')
    expect(screen.getByRole('link', { name: 'Próxima →' }).getAttribute('href')).toBe(
      '/vagas?pagina=2',
    )
  })

  it('os links mantêm a busca e os filtros', () => {
    mostrar(60, 2, { busca: 'dados', contrato: 'CLT' })
    expect(screen.getByRole('link', { name: '← Anterior' }).getAttribute('href')).toBe(
      '/vagas?busca=dados&contrato=CLT',
    )
    expect(screen.getByRole('link', { name: 'Página 3' }).getAttribute('href')).toBe(
      '/vagas?busca=dados&contrato=CLT&pagina=3',
    )
  })

  it('com muitas páginas, mostra a primeira, a última e as vizinhas da atual', () => {
    mostrar(240, 6) // 12 páginas
    const numeros = screen
      .getAllByRole('link', { name: /^Página \d+$/ })
      .map((link) => link.textContent)
    expect(numeros).toEqual(['1', '5', '6', '7', '12'])
    expect(screen.getAllByText('…')).toHaveLength(2)
  })
})
