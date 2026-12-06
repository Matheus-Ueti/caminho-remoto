import type { ReactNode } from 'react'
import { Icone, type NomeDoIcone } from '@/componentes/ui/Icone'
import estilos from './Etiqueta.module.css'

/**
 * A cor diz o significado: azul "Home office", bege contrato, sálvia nível ou concluído,
 * amarela pendente ou em andamento. Coral, lilás e verde marcam a origem de um link de afiliado.
 */
export type CorDaEtiqueta =
  | 'azul'
  | 'bege'
  | 'salvia'
  | 'amarela'
  | 'coral'
  | 'lilas'
  | 'verde'
  | 'cinza'

interface Propriedades {
  cor: CorDaEtiqueta
  icone?: NomeDoIcone
  className?: string
  children: ReactNode
}

export function Etiqueta({ cor, icone, className, children }: Propriedades) {
  return (
    <span className={[estilos.etiqueta, estilos[cor], className].filter(Boolean).join(' ')}>
      {icone && <Icone nome={icone} tamanho={14} espessura={3} />}
      {children}
    </span>
  )
}
