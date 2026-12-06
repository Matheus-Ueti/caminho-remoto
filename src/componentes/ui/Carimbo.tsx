import estilos from './Carimbo.module.css'

interface Propriedades {
  /** Por padrão, "Exemplo": todo dado de exemplo leva este carimbo. */
  texto?: string
  rotacao?: number
  /** "abrir": carimba ao abrir a página. "rolar": carimba ao entrar na tela. */
  animacao?: 'abrir' | 'rolar'
  escuro?: boolean
}

const CLASSES_DA_ANIMACAO = {
  abrir: 'carimbo-animado',
  rolar: 'carimbo-ao-rolar',
}

/** Carimbo datilografado "EXEMPLO", em vermelho e levemente torto. */
export function Carimbo({ texto = 'Exemplo', rotacao = -5, animacao, escuro }: Propriedades) {
  const classes = [
    estilos.carimbo,
    escuro && estilos.escuro,
    animacao && CLASSES_DA_ANIMACAO[animacao],
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <span className={classes} style={{ transform: `rotate(${rotacao}deg)` }}>
      {texto}
    </span>
  )
}
