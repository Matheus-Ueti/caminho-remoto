import { describe, expect, it } from 'vitest'
import { estiloDaMontagem } from '@/componentes/ui/estiloDaMontagem'

describe('estiloDaMontagem', () => {
  it('cada coluna da fileira pousa com mais atraso e outra inclinação', () => {
    expect(estiloDaMontagem(0)).toMatchObject({
      '--atraso-da-montagem': '0%',
      '--giro-da-queda': '-1.5deg',
    })
    expect(estiloDaMontagem(1)).toMatchObject({ '--atraso-da-montagem': '6%' })
    expect(estiloDaMontagem(2)).toMatchObject({ '--atraso-da-montagem': '12%' })
  })
})
