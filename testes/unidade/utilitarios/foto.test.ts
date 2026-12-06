import { describe, expect, it } from 'vitest'
import {
  calcularTamanhoReduzido,
  conferirArquivoDeFoto,
  TAMANHO_MAXIMO_DA_FOTO_EM_BYTES,
} from '@/utilitarios/foto'

describe('conferirArquivoDeFoto', () => {
  it('aceita JPG e PNG de até 5 MB', () => {
    expect(conferirArquivoDeFoto({ type: 'image/jpeg', size: 3_000_000 })).toBeUndefined()
    expect(
      conferirArquivoDeFoto({ type: 'image/png', size: TAMANHO_MAXIMO_DA_FOTO_EM_BYTES }),
    ).toBeUndefined()
  })

  it('recusa outros formatos, com a mensagem do que fazer', () => {
    expect(conferirArquivoDeFoto({ type: 'image/gif', size: 1000 })).toBe(
      'Use uma foto JPG ou PNG.',
    )
    expect(conferirArquivoDeFoto({ type: 'application/pdf', size: 1000 })).toBe(
      'Use uma foto JPG ou PNG.',
    )
  })

  it('recusa foto com mais de 5 MB', () => {
    expect(
      conferirArquivoDeFoto({ type: 'image/jpeg', size: TAMANHO_MAXIMO_DA_FOTO_EM_BYTES + 1 }),
    ).toBe('A foto pode ter até 5 MB. Escolha uma menor.')
  })
})

describe('calcularTamanhoReduzido', () => {
  it('reduz o lado maior para 640 px sem distorcer a foto', () => {
    expect(calcularTamanhoReduzido(4000, 3000)).toEqual({ largura: 640, altura: 480 })
    expect(calcularTamanhoReduzido(3000, 4000)).toEqual({ largura: 480, altura: 640 })
  })

  it('não aumenta uma foto que já é pequena', () => {
    expect(calcularTamanhoReduzido(300, 200)).toEqual({ largura: 300, altura: 200 })
  })

  it('uma foto muito comprida não fica com lado zero', () => {
    expect(calcularTamanhoReduzido(10000, 5)).toEqual({ largura: 640, altura: 1 })
  })
})
