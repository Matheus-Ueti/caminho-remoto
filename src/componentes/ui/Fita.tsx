import Image from 'next/image'
import type { CSSProperties } from 'react'

// Tamanho real das imagens das fitas (desenhadas em 2x).
const TAMANHOS = { 1: { largura: 260, altura: 80 }, 2: { largura: 220, altura: 80 } }

interface Propriedades {
  tipo?: 1 | 2
  /** Largura na tela, em px. */
  largura?: number
  rotacao?: number
  topo?: number
  /** Distância da esquerda (px ou %). Sem esquerda nem direita, a fita fica no meio. */
  esquerda?: number | string
  direita?: number | string
  /** Cola depois que o cartão já caiu, em vez de colar ao rolar. */
  atrasada?: boolean
}

/** Fita adesiva segurando o cartão pelo alto. O cartão em volta precisa de `position: relative`. */
export function Fita({
  tipo = 1,
  largura = tipo === 1 ? 118 : 100,
  rotacao = 0,
  topo = 4,
  esquerda,
  direita,
  atrasada,
}: Propriedades) {
  const centralizada = esquerda === undefined && direita === undefined
  const altura = Math.round((largura * TAMANHOS[tipo].altura) / TAMANHOS[tipo].largura)
  const estilo: CSSProperties = {
    top: topo,
    left: centralizada ? '50%' : esquerda,
    right: direita,
    width: largura,
    transform: `${centralizada ? 'translateX(-50%) ' : ''}rotate(${rotacao}deg)`,
  }

  return (
    <Image
      src={`/assets/fita-${tipo}.webp`}
      alt=""
      width={largura}
      height={altura}
      className={atrasada ? 'fita fita-atrasada' : 'fita'}
      style={estilo}
    />
  )
}
