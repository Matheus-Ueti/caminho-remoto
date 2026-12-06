import Image from 'next/image'
import type { ReactNode } from 'react'
import { Icone, type NomeDoIcone } from '@/componentes/ui/Icone'
import { type CorDoSelo, Selo } from '@/componentes/ui/Selo'
import estilos from './CartaoDeEstado.module.css'

interface Propriedades {
  titulo: string
  texto: string
  /** Ícone de papel recortado (ex.: "icone-vaga") ou um selo redondo com ícone de traço. */
  imagem?: 'icone-vaga' | 'icone-estudo' | 'icone-certificado' | 'icone-arquivo'
  selo?: { cor: CorDoSelo; icone: NomeDoIcone }
  /** "alert" para erros: o leitor de tela avisa assim que o cartão aparece. */
  alerta?: boolean
  nivelDoTitulo?: 'h1' | 'h2' | 'h3'
  className?: string
  children?: ReactNode
}

/** Cartão de papel para estados vazios e de erro: nenhuma vaga, API fora do ar etc. */
export function CartaoDeEstado({
  titulo,
  texto,
  imagem,
  selo,
  alerta,
  nivelDoTitulo: Titulo = 'h2',
  className,
  children,
}: Propriedades) {
  return (
    <div
      role={alerta ? 'alert' : undefined}
      className={['papel-branco', estilos.cartao, className].filter(Boolean).join(' ')}
    >
      {imagem && (
        <Image
          src={`/assets/${imagem}.webp`}
          alt=""
          width={120}
          height={120}
          className={estilos.imagem}
        />
      )}
      {selo && (
        <Selo cor={selo.cor} tamanho={104} animacao="abrir" className={estilos.selo}>
          <Icone nome={selo.icone} tamanho={40} />
        </Selo>
      )}
      <Titulo className={estilos.titulo}>{titulo}</Titulo>
      <p className={estilos.texto}>{texto}</p>
      {children && <div className={estilos.acoes}>{children}</div>}
    </div>
  )
}
