import Image from 'next/image'
import type { ReactNode } from 'react'
import estilos from './Selo.module.css'

export type CorDoSelo = 'mostarda' | 'azul' | 'salvia' | 'cinza'

interface Propriedades {
  cor: CorDoSelo
  /** Tamanho na tela, em px (o design usa de 40 a 108). */
  tamanho: number
  rotacao?: number
  /** "abrir": carimba ao abrir a página. "rolar": carimba ao entrar na tela. */
  animacao?: 'abrir' | 'atrasada' | 'rolar'
  className?: string
  children?: ReactNode
}

const CLASSES_DA_ANIMACAO = {
  abrir: 'carimbo-animado',
  atrasada: 'carimbo-atrasado',
  rolar: 'carimbo-ao-rolar',
}

/** Adesivo redondo de papel com um ícone ou um texto por cima. O cinza indica algo bloqueado. */
export function Selo({ cor, tamanho, rotacao, animacao, className, children }: Propriedades) {
  const classes = [estilos.selo, animacao && CLASSES_DA_ANIMACAO[animacao], className]
    .filter(Boolean)
    .join(' ')
  return (
    <div
      className={classes}
      style={{
        width: tamanho,
        height: tamanho,
        transform: rotacao ? `rotate(${rotacao}deg)` : undefined,
      }}
    >
      <Image
        src={`/assets/selo-${cor}.webp`}
        alt=""
        width={tamanho}
        height={tamanho}
        className={estilos.imagem}
      />
      {children && <span className={estilos.conteudo}>{children}</span>}
    </div>
  )
}
