import type { Metadata } from 'next'
import { InicioDoAluno } from '@/componentes/aluno/InicioDoAluno'

// O endereço não pode mudar: a API manda a pessoa para /aluno depois do login.
export const metadata: Metadata = {
  title: 'Área do aluno',
}

export default function PaginaDoAluno() {
  return <InicioDoAluno />
}
