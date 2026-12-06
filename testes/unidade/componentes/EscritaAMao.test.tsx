// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { EscritaAMao } from '@/componentes/ui/EscritaAMao'

afterEach(cleanup)

describe('EscritaAMao', () => {
  it('o leitor de tela recebe a frase inteira, e as palavras soltas ficam escondidas dele', () => {
    const { container } = render(<EscritaAMao texto="vagas home office" />)
    expect(container.querySelector('.so-leitor-de-tela')?.textContent).toBe('vagas home office')
    const palavras = container.querySelectorAll('[aria-hidden="true"] .palavra-escrita')
    expect(Array.from(palavras, (palavra) => palavra.textContent)).toEqual([
      'vagas',
      'home',
      'office',
    ])
  })

  it('cada palavra sabe onde começa e termina na frase, de 0 a 1', () => {
    const { container } = render(<EscritaAMao texto="vagas home office" />)
    const palavras = Array.from(container.querySelectorAll<HTMLElement>('.palavra-escrita'))
    const posicao = (palavra: HTMLElement, nome: string) => palavra.style.getPropertyValue(nome)

    expect(posicao(palavras[0] as HTMLElement, '--escrita-de')).toBe('0.000')
    expect(posicao(palavras.at(-1) as HTMLElement, '--escrita-ate')).toBe('1.000')
    // "vagas" tem 5 letras: termina em 5 de 17 (com os espaços). Duas letras por quadro: 3 quadros.
    expect(posicao(palavras[0] as HTMLElement, '--escrita-ate')).toBe((5 / 17).toFixed(3))
    expect(posicao(palavras[0] as HTMLElement, '--quadros')).toBe('3')
  })

  it('ignora espaços repetidos', () => {
    const { container } = render(<EscritaAMao texto="  com   certificado " />)
    expect(container.querySelectorAll('.palavra-escrita')).toHaveLength(2)
  })
})
