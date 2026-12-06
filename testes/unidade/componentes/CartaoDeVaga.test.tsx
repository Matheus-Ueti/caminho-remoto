// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { CartaoDeVaga } from '@/componentes/vagas/CartaoDeVaga'
import { criarVaga } from '../ajudantes/vaga'

afterEach(cleanup)

describe('CartaoDeVaga', () => {
  it('leva à página da vaga, com o id codificado no endereço', () => {
    render(<CartaoDeVaga vaga={criarVaga({ id: 'jooble-12/3', titulo: 'Atendente' })} indice={0} />)
    expect(screen.getByRole('link').getAttribute('href')).toBe('/vagas/jooble-12%2F3')
  })

  it('mostra título, empresa, local, etiquetas e salário', () => {
    render(
      <CartaoDeVaga
        vaga={criarVaga({
          titulo: 'Suporte Técnico PJ',
          empresa: 'Conecta',
          local: 'Recife, PE',
          salario: 'R$ 2.500/mês',
        })}
        indice={1}
      />,
    )
    expect(screen.getByRole('heading', { name: 'Suporte Técnico PJ' })).toBeTruthy()
    expect(screen.getByText('Conecta · Recife, PE')).toBeTruthy()
    expect(screen.getByText('Home office')).toBeTruthy()
    expect(screen.getByText('PJ')).toBeTruthy()
    expect(screen.getByText('R$ 2.500/mês')).toBeTruthy()
  })

  it('avisa quando o salário não foi informado, sem inventar valor', () => {
    render(<CartaoDeVaga vaga={criarVaga({ salario: '' })} indice={2} />)
    expect(screen.getByText('Salário não informado')).toBeTruthy()
  })
})
