import type { ReactNode } from 'react'
import { Carimbo } from '@/componentes/ui/Carimbo'
import { Fita } from '@/componentes/ui/Fita'
import estilos from './AvisoDeExemplo.module.css'

interface Propriedades {
  children: ReactNode
  /** Texto do carimbo. Por padrão, "Exemplo". */
  carimbo?: string
  /** Entra caindo com os outros cartões do topo da página. */
  atraso?: 1 | 2 | 3
}

/** Faixa de papel areia com o carimbo "Exemplo": avisa que os dados da tela são de exemplo. */
export function AvisoDeExemplo({ children, carimbo, atraso }: Propriedades) {
  const classes = ['papel-areia', 'entrada', atraso && `atraso-${atraso}`, estilos.aviso]
    .filter(Boolean)
    .join(' ')
  return (
    <div className={estilos.envoltorio}>
      <Fita tipo={2} largura={96} rotacao={-8} topo={2} esquerda={28} />
      <div className={classes}>
        <Carimbo texto={carimbo} rotacao={-4} />
        <p className={estilos.texto}>{children}</p>
      </div>
    </div>
  )
}
