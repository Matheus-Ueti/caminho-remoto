import type { CSSProperties } from 'react'
import estilos from './ColagemDoTopo.module.css'

// As seis camadas têm o mesmo tamanho e precisam da mesma posição para encaixar.
const CAMADAS_ANIMADAS = [
  'colagem-nuvem-a',
  'colagem-nuvem-b',
  'colagem-raios',
  'colagem-brilhos',
  'colagem-capelo',
]

interface Propriedades {
  /** `background-position` das camadas: "72% 35%" no início, "70% 40%" no login, "74% 30%" no aluno. */
  posicao: string
  /** Classe extra nas camadas, para mudar a altura no celular. */
  className?: string
  /** Página inicial: as peças chegam em stop-motion ao abrir e ganham profundidade ao rolar. */
  animada?: boolean
}

/** Colagem de papel do topo: caminho até a casa, nuvens, sol e o capelo boiando em stop-motion. */
export function ColagemDoTopo({ posicao, className, animada }: Propriedades) {
  const estilo = { '--posicao-da-colagem': posicao } as CSSProperties
  return (
    <>
      <div className={[estilos.fundo, className].filter(Boolean).join(' ')} style={estilo} />
      {CAMADAS_ANIMADAS.map((camada) => (
        <div
          key={camada}
          aria-hidden="true"
          className={[estilos.camada, camada, animada && 'colagem-animada', className]
            .filter(Boolean)
            .join(' ')}
          style={estilo}
        />
      ))}
    </>
  )
}
