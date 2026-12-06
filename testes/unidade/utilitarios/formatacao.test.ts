import { describe, expect, it } from 'vitest'
import {
  contar,
  formatarDataCurta,
  formatarDataLonga,
  formatarPreco,
} from '@/utilitarios/formatacao'

describe('formatarPreco', () => {
  it('formata em reais', () => {
    // O Intl põe um espaço que não quebra entre "R$" e o número; \s aceita os dois.
    expect(formatarPreco(197)).toMatch(/^R\$\s197,00$/)
    expect(formatarPreco(89.1)).toMatch(/^R\$\s89,10$/)
    expect(formatarPreco(1234.5)).toMatch(/^R\$\s1\.234,50$/)
  })
})

describe('formatarDataCurta', () => {
  it('formata uma data sem hora pelo dia escrito', () => {
    expect(formatarDataCurta('2026-10-21')).toBe('21/10/2026')
  })

  it('aceita a data do Jooble, com hora e sem fuso', () => {
    expect(formatarDataCurta('2026-11-20T00:00:00.0000000')).toBe('20/11/2026')
  })

  it('mostra um momento com fuso no dia de Brasília', () => {
    // 01h30 em UTC do dia 22 ainda é 22h30 do dia 21 em Brasília.
    expect(formatarDataCurta('2026-10-22T01:30:00Z')).toBe('21/10/2026')
    expect(formatarDataCurta('2026-10-21T23:00:00-03:00')).toBe('21/10/2026')
  })

  it('devolve o próprio texto quando ele não é uma data', () => {
    expect(formatarDataCurta('ontem')).toBe('ontem')
  })
})

describe('formatarDataLonga', () => {
  it('escreve o mês por extenso', () => {
    expect(formatarDataLonga('2026-10-21')).toBe('21 de outubro de 2026')
  })
})

describe('contar', () => {
  it('usa o singular só para 1', () => {
    expect(contar(1, 'vaga', 'vagas')).toBe('1 vaga')
    expect(contar(0, 'vaga', 'vagas')).toBe('0 vagas')
    expect(contar(24, 'vaga', 'vagas')).toBe('24 vagas')
  })
})
