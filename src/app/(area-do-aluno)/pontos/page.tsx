import type { Metadata } from 'next'
import { ConteudoDosPontos } from '@/componentes/pontos/ConteudoDosPontos'

export const metadata: Metadata = {
  title: 'Pontos e certificados',
}

export default function PaginaDosPontos() {
  return <ConteudoDosPontos />
}
