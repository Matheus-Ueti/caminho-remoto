import type { ReactNode } from 'react'
import { MenuLateralDoAluno } from '@/componentes/area-do-aluno/MenuLateralDoAluno'
import estilos from './AreaComMenuLateral.module.css'

interface Propriedades {
  children: ReactNode
  depoisDoBanner?: boolean
}

/** Linha da área do aluno: menu lateral à esquerda e o conteúdo da tela à direita. */
export function AreaComMenuLateral({ children, depoisDoBanner }: Propriedades) {
  return (
    <div
      className={[estilos.area, depoisDoBanner && estilos.depoisDoBanner, 'limite-do-site']
        .filter(Boolean)
        .join(' ')}
    >
      <MenuLateralDoAluno />
      <main id="conteudo" className={estilos.conteudo}>
        {children}
      </main>
    </div>
  )
}
