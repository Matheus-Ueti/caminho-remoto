import type { Metadata } from 'next'
import { ConteudoDoPerfil } from '@/componentes/perfil/ConteudoDoPerfil'

export const metadata: Metadata = {
  title: 'Meu perfil',
}

export default function PaginaDoPerfil() {
  return <ConteudoDoPerfil />
}
