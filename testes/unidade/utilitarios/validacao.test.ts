import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  conferirCep,
  conferirData,
  conferirEmail,
  conferirNome,
  conferirObrigatorio,
  conferirTelefone,
  lerTexto,
  temErro,
} from '@/utilitarios/validacao'

describe('conferirNome', () => {
  it('pede pelo menos duas letras', () => {
    expect(conferirNome('')).toBe('Digite seu nome.')
    expect(conferirNome(' A ')).toBe('Digite seu nome.')
    expect(conferirNome('Ana')).toBeUndefined()
  })
})

describe('conferirEmail', () => {
  it('pede o e-mail quando está vazio', () => {
    expect(conferirEmail('  ')).toBe('Digite seu e-mail.')
  })

  it('recusa um formato inválido e diz como deve ser', () => {
    expect(conferirEmail('ana@')).toBe('Digite um e-mail válido, como nome@email.com.')
    expect(conferirEmail('ana email.com')).toBe('Digite um e-mail válido, como nome@email.com.')
  })

  it('aceita um e-mail comum, mesmo com espaços nas pontas', () => {
    expect(conferirEmail(' ana@email.com ')).toBeUndefined()
  })
})

describe('conferirTelefone', () => {
  it('aceita fixo e celular com DDD, com ou sem máscara', () => {
    expect(conferirTelefone('(11) 91234-5678')).toBeUndefined()
    expect(conferirTelefone('1132345678')).toBeUndefined()
  })

  it('recusa telefone sem DDD', () => {
    expect(conferirTelefone('91234-5678')).toBe('Digite o telefone com DDD. Ex.: (11) 91234-5678')
  })
})

describe('conferirCep', () => {
  it('pede os 8 números', () => {
    expect(conferirCep('01234-567')).toBeUndefined()
    expect(conferirCep('0123')).toBe('Digite os 8 números do CEP. Ex.: 01234-567')
  })
})

describe('conferirData', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('aceita vazio, porque o campo é opcional', () => {
    expect(conferirData('')).toBeUndefined()
  })

  it('pede o formato dd/mm/aaaa', () => {
    expect(conferirData('1990-03-15')).toBe('Digite a data no formato dd/mm/aaaa.')
  })

  it('recusa um dia que não existe', () => {
    expect(conferirData('31/02/2000')).toBe('Essa data não existe.')
  })

  it('recusa data de nascimento no futuro', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-06T12:00:00-03:00'))
    expect(conferirData('07/12/2026')).toBe('A data de nascimento não pode ser no futuro.')
    expect(conferirData('15/03/1990')).toBeUndefined()
  })
})

describe('conferirObrigatorio', () => {
  it('devolve a mensagem só quando o valor está vazio', () => {
    expect(conferirObrigatorio(' ', 'Escolha uma opção.')).toBe('Escolha uma opção.')
    expect(conferirObrigatorio('pix', 'Escolha uma opção.')).toBeUndefined()
  })
})

describe('lerTexto', () => {
  it('lê o campo sem espaços nas pontas e devolve vazio quando ele não existe', () => {
    const formulario = new FormData()
    formulario.set('nome', '  Ana  ')
    expect(lerTexto(formulario, 'nome')).toBe('Ana')
    expect(lerTexto(formulario, 'email')).toBe('')
  })
})

describe('temErro', () => {
  it('diz se algum campo tem mensagem de erro', () => {
    expect(temErro({ nome: undefined, email: undefined })).toBe(false)
    expect(temErro({ nome: undefined, email: 'Digite seu e-mail.' })).toBe(true)
  })
})
