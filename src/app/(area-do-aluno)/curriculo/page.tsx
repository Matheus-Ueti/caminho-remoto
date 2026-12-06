import type { Metadata } from 'next'
import { ConteudoDoCurriculo } from '@/componentes/curriculo/ConteudoDoCurriculo'

export const metadata: Metadata = {
  title: 'Currículo',
}

export default function PaginaDoCurriculo() {
  return <ConteudoDoCurriculo />
}
