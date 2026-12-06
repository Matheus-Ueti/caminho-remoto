import type { ReactNode } from 'react'
import { Cabecalho } from '@/componentes/estrutura/Cabecalho'
import { Rodape } from '@/componentes/estrutura/Rodape'

/** Páginas públicas: cabeçalho, conteúdo e rodapé de papel kraft. */
export default function LayoutDoSite({ children }: { children: ReactNode }) {
  return (
    <>
      <Cabecalho />
      <main id="conteudo">{children}</main>
      <Rodape />
    </>
  )
}
