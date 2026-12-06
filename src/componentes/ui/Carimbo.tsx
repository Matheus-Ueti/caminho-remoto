import estilos from './Carimbo.module.css'

interface Propriedades {
  /** Por padrão, "Exemplo": todo dado de exemplo leva este carimbo. */
  texto?: string
  rotacao?: number
  /** Cai com o efeito de carimbo ao abrir a página. */
  animado?: boolean
  escuro?: boolean
}

/** Carimbo datilografado "EXEMPLO", em vermelho e levemente torto. */
export function Carimbo({ texto = 'Exemplo', rotacao = -5, animado, escuro }: Propriedades) {
  const classes = [estilos.carimbo, escuro && estilos.escuro, animado && 'carimbo-animado']
    .filter(Boolean)
    .join(' ')
  return (
    <span className={classes} style={{ transform: `rotate(${rotacao}deg)` }}>
      {texto}
    </span>
  )
}
