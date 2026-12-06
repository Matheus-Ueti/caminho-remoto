import estilos from './CarregandoPagina.module.css'

interface Propriedades {
  /** Texto para o leitor de tela. */
  texto?: string
}

/** Esqueleto de papel enquanto a página carrega. */
export function CarregandoPagina({ texto = 'Carregando a página' }: Propriedades) {
  return (
    <div className={`${estilos.area} limite-do-site`}>
      <div
        className={`papel-branco ${estilos.cartao}`}
        aria-busy="true"
        aria-label={texto}
        role="status"
      >
        <div className={`esqueleto ${estilos.titulo}`} />
        <div className={`esqueleto ${estilos.linha}`} />
        <div className={`esqueleto ${estilos.linhaCurta}`} />
        <div className={`esqueleto ${estilos.linha}`} />
      </div>
    </div>
  )
}
