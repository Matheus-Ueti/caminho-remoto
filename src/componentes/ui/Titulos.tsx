import Link from 'next/link'
import type { ReactNode } from 'react'
import { EscritaAMao } from '@/componentes/ui/EscritaAMao'
import { Icone } from '@/componentes/ui/Icone'
import estilos from './Titulos.module.css'

interface PropriedadesDaAnotacao {
  children: ReactNode
  /** 26 px em vez de 24 px (topo da página inicial, login e área do aluno). */
  grande?: boolean
  /** Sem a inclinação de -2°. */
  reta?: boolean
  /** Azul sobre o papel azul; vermelha no resto. */
  cor?: 'vermelha' | 'azul'
}

/** Anotação à mão (Caveat, vermelha, girada -2°) que fica acima dos títulos. */
export function Anotacao({ children, grande, reta, cor = 'vermelha' }: PropriedadesDaAnotacao) {
  const classes = [
    estilos.anotacao,
    grande && estilos.anotacaoGrande,
    reta && estilos.anotacaoReta,
    cor === 'azul' && estilos.anotacaoAzul,
  ]
    .filter(Boolean)
    .join(' ')
  return <p className={classes}>{children}</p>
}

interface PropriedadesDaSecao {
  id: string
  anotacao: string
  titulo: string
  /** Algo ao lado do título, como o carimbo "Exemplo". */
  junto?: ReactNode
  descricao?: string
  acao?: { texto: string; endereco: string }
}

/**
 * Cabeça de uma seção: anotação, título e, à direita, um texto curto ou um link "Ver todos".
 * Enquanto a anotação e o título entram na tela, a anotação se escreve e um carimbo
 * ao lado do título bate logo depois.
 */
export function TituloDeSecao({
  id,
  anotacao,
  titulo,
  junto,
  descricao,
  acao,
}: PropriedadesDaSecao) {
  return (
    <div className={estilos.cabecaDaSecao}>
      <div className="escrita-ao-rolar">
        <Anotacao>
          <EscritaAMao texto={anotacao} />
        </Anotacao>
        <h2 id={id} className={estilos.tituloDaSecao}>
          {titulo}
          {junto}
        </h2>
      </div>
      {descricao && <p className={estilos.descricaoDaSecao}>{descricao}</p>}
      {acao && (
        <Link href={acao.endereco} className={estilos.acaoDaSecao}>
          {acao.texto}
          <Icone nome="seta-direita" tamanho={18} espessura={2.2} className={estilos.setaDaAcao} />
        </Link>
      )}
    </div>
  )
}

interface PropriedadesDaPagina {
  anotacao: string
  titulo: string
  texto?: string
  /** Fica à direita no computador e embaixo no celular (barra de progresso, botões). */
  children?: ReactNode
}

/** Cabeça das páginas internas: anotação, título (h1) e texto de apoio. */
export function CabecalhoDePagina({ anotacao, titulo, texto, children }: PropriedadesDaPagina) {
  return (
    <div className={estilos.cabecaDaPagina}>
      <div>
        <Anotacao>{anotacao}</Anotacao>
        <h1 className={estilos.tituloDaPagina}>{titulo}</h1>
        {texto && <p className={estilos.textoDaPagina}>{texto}</p>}
      </div>
      {children && <div className={estilos.complementoDaPagina}>{children}</div>}
    </div>
  )
}
