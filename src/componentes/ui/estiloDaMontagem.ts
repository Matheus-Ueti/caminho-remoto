import type { CSSProperties } from 'react'

// Cartões lado a lado não pousam juntos nem caem com a mesma inclinação, como papéis presos à mão.
const ATRASOS = ['0%', '6%', '12%']
const GIROS = ['-1.5deg', '1.2deg', '-0.9deg']

/**
 * Estilo de um cartão com a classe `montagem-ao-rolar` (veja `estilos/globais.css`).
 * `coluna` é a posição do cartão na fileira: 0, 1 ou 2.
 */
export function estiloDaMontagem(coluna: number): CSSProperties {
  return {
    '--atraso-da-montagem': ATRASOS[coluna % ATRASOS.length],
    '--giro-da-queda': GIROS[coluna % GIROS.length],
  } as CSSProperties
}
