import Link from 'next/link'
import type { ReactNode } from 'react'
import { BordaRasgada } from '@/componentes/estrutura/BordaRasgada'
import { ColagemDoTopo } from '@/componentes/estrutura/ColagemDoTopo'
import { MarcaDoSite } from '@/componentes/estrutura/MarcaDoSite'
import { Icone, type NomeDoIcone } from '@/componentes/ui/Icone'
import { type CorDoSelo, Selo } from '@/componentes/ui/Selo'
import estilos from './TelaDeAviso.module.css'

interface Propriedades {
  selo: { cor: CorDoSelo; icone: NomeDoIcone }
  titulo: string
  texto: string
  /** Botões do pé do cartão. */
  children: ReactNode
}

/** Tela de aviso (página não encontrada, erro): mesmo visual do aviso do login. */
export function TelaDeAviso({ selo, titulo, texto, children }: Propriedades) {
  return (
    <div className={estilos.tela}>
      <ColagemDoTopo posicao="70% 40%" className={estilos.colagemNoCelular} />
      <BordaRasgada tipo="baixo" className={estilos.bordaDoCelular} />
      <div className={`${estilos.conteudo} limite-do-site`}>
        <Link href="/" className={estilos.voltar}>
          <Icone nome="seta-esquerda" tamanho={18} espessura={2.2} />
          Voltar para o site
        </Link>
        <div className={estilos.centro}>
          <main id="conteudo" className={`papel-branco entrada ${estilos.cartao}`}>
            <MarcaDoSite pequena />
            <Selo cor={selo.cor} tamanho={104} animacao="abrir" className={estilos.selo}>
              <Icone nome={selo.icone} tamanho={40} />
            </Selo>
            <h1 className={estilos.titulo}>{titulo}</h1>
            <p className={estilos.texto}>{texto}</p>
            <div className={estilos.acoes}>{children}</div>
          </main>
        </div>
      </div>
    </div>
  )
}
