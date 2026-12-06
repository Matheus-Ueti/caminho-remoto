import { type CSSProperties, Fragment } from 'react'
import estilos from './EscritaAMao.module.css'

// Duas letras por quadro deixam a escrita no ritmo do stop-motion, nem corrida nem arrastada.
const LETRAS_POR_QUADRO = 2

interface Palavra {
  texto: string
  /** Onde a palavra começa e termina na frase, de 0 a 1. Cada espaço conta como uma letra de pausa. */
  de: number
  ate: number
}

function dividirEmPalavras(frase: string): Palavra[] {
  const textos = frase.split(' ').filter(Boolean)
  const total = textos.join(' ').length
  let posicao = 0
  return textos.map((texto) => {
    const de = posicao / total
    posicao += texto.length
    const ate = posicao / total
    posicao += 1
    return { texto, de, ate }
  })
}

interface Propriedades {
  texto: string
}

/**
 * Frase que se escreve sozinha, palavra por palavra e em quadros de stop-motion.
 * Quando a escrita acontece é a classe em volta que decide (`escrita-ao-abrir` ou `escrita-ao-rolar`).
 * O leitor de tela lê a frase inteira de uma vez: as palavras soltas ficam escondidas dele.
 */
export function EscritaAMao({ texto }: Propriedades) {
  return (
    <>
      <span className="so-leitor-de-tela">{texto}</span>
      <span aria-hidden="true">
        {dividirEmPalavras(texto).map((palavra, indice) => {
          const estilo = {
            '--escrita-de': palavra.de.toFixed(3),
            '--escrita-ate': palavra.ate.toFixed(3),
            '--quadros': Math.max(1, Math.round(palavra.texto.length / LETRAS_POR_QUADRO)),
          } as CSSProperties
          return (
            <Fragment key={palavra.de}>
              {indice > 0 && ' '}
              <span className={`palavra-escrita ${estilos.palavra}`} style={estilo}>
                {palavra.texto}
              </span>
            </Fragment>
          )
        })}
      </span>
    </>
  )
}
