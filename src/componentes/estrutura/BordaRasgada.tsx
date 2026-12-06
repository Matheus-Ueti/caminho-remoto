import estilos from './BordaRasgada.module.css'

interface Propriedades {
  /** "cima" e "baixo": papel creme sobre a colagem. "kraft": topo do rodapé. */
  tipo: 'cima' | 'baixo' | 'kraft'
  className?: string
}

/** Borda de papel rasgado entre seções. A seção em volta precisa de `position: relative`. */
export function BordaRasgada({ tipo, className }: Propriedades) {
  return (
    <div
      aria-hidden="true"
      className={[estilos.borda, estilos[tipo], className].filter(Boolean).join(' ')}
    />
  )
}
