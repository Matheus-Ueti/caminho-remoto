import estilos from './BarraDeProgresso.module.css'

interface Propriedades {
  valor: number
  maximo?: number
  /** Mostarda: em andamento. Oliva: concluído. Azul: perfil. Escura: pontos. */
  cor: 'mostarda' | 'oliva' | 'azul' | 'escura'
  rotulo: string
  altura?: number
  className?: string
}

export function BarraDeProgresso({
  valor,
  maximo = 100,
  cor,
  rotulo,
  altura = 12,
  className,
}: Propriedades) {
  const porcentagem = Math.min(100, Math.max(0, (valor / maximo) * 100))
  return (
    <div
      role="progressbar"
      aria-label={rotulo}
      aria-valuenow={valor}
      aria-valuemin={0}
      aria-valuemax={maximo}
      className={[estilos.trilho, className].filter(Boolean).join(' ')}
      style={{ height: altura }}
    >
      <div
        className={`${estilos.preenchimento} ${estilos[cor]}`}
        style={{ width: `${porcentagem}%` }}
      />
    </div>
  )
}
