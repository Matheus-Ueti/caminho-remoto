import { describe, expect, it } from 'vitest'
import { enderecoSemProtocolo, inicial, normalizar, primeiroNome } from '@/utilitarios/texto'

describe('normalizar', () => {
  it('tira acentos, passa para minúsculas e corta espaços das pontas', () => {
    expect(normalizar('  Estágio Júnior ')).toBe('estagio junior')
    expect(normalizar('Comunicação')).toBe('comunicacao')
  })
})

describe('primeiroNome', () => {
  it('pega a primeira palavra do nome', () => {
    expect(primeiroNome('Maria Exemplo da Silva')).toBe('Maria')
    expect(primeiroNome('  Ana   Teste ')).toBe('Ana')
  })

  it('usa a parte antes do @ quando o nome é um e-mail', () => {
    expect(primeiroNome('ana.teste@example.com')).toBe('ana.teste')
  })
})

describe('inicial', () => {
  it('devolve a primeira letra do primeiro nome, em maiúscula', () => {
    expect(inicial('ana teste')).toBe('A')
    expect(inicial('joao@example.com')).toBe('J')
  })
})

describe('enderecoSemProtocolo', () => {
  it('tira http:// e https:// do começo', () => {
    expect(enderecoSemProtocolo('https://caminhoremoto.com.br/s/k7p2xa')).toBe(
      'caminhoremoto.com.br/s/k7p2xa',
    )
    expect(enderecoSemProtocolo('http://localhost:3000/s/abc')).toBe('localhost:3000/s/abc')
  })
})
