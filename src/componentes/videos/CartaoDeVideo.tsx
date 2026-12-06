'use client'

import { useState } from 'react'
import { estiloDaMontagem } from '@/componentes/ui/estiloDaMontagem'
import { Fita } from '@/componentes/ui/Fita'
import { Icone } from '@/componentes/ui/Icone'
import { Selo } from '@/componentes/ui/Selo'
import { montarEnderecoDoPlayer } from '@/servicos/videos'
import type { VideoShort } from '@/tipos/video'
import estilos from './CartaoDeVideo.module.css'

const FUNDOS = ['#c8d8ea', '#eedcbd', '#c3cfb4']
const FITAS = [
  { tipo: 2, largura: 96, rotacao: -3 },
  { tipo: 1, largura: 106, rotacao: 3 },
  { tipo: 2, largura: 96, rotacao: -2 },
] as const
const ROTACOES_DO_SELO = [10, -8, 6]

interface Propriedades {
  video: VideoShort
  indice: number
  /** "retrato" nas listas; "paisagem" na lateral da página da vaga. */
  formato?: 'retrato' | 'paisagem'
  /**
   * Na faixa da página inicial, que tem a classe `montagem-ao-rolar`: os cartões pousam um depois
   * do outro e o selo "em breve" carimba quando o cartão termina de cair.
   */
  naFaixa?: boolean
  nivelDoTitulo?: 'h2' | 'h3'
  /** Texto embaixo do título, no lugar da área. */
  apoio?: string
}

/** Cartão de Short. O player só carrega depois do clique; vídeo "em breve" não toca. */
export function CartaoDeVideo({
  video,
  indice,
  formato = 'retrato',
  naFaixa,
  nivelDoTitulo: Titulo = 'h3',
  apoio,
}: Propriedades) {
  const [tocando, setTocando] = useState(false)
  const fita = FITAS[indice % FITAS.length] ?? FITAS[0]

  return (
    <div
      className={[estilos.cartao, naFaixa && estilos.naFaixa].filter(Boolean).join(' ')}
      style={naFaixa ? estiloDaMontagem(indice) : undefined}
    >
      <Fita {...fita} topo={6} />
      <div className={`papel-branco ${estilos.papel}`}>
        <div
          className={`${estilos.tela} ${estilos[formato]}`}
          style={{ background: FUNDOS[indice % FUNDOS.length] }}
        >
          {tocando ? (
            <iframe
              src={montarEnderecoDoPlayer(video)}
              title={video.titulo}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className={estilos.player}
            />
          ) : (
            <button
              type="button"
              className={estilos.play}
              disabled={video.emBreve}
              aria-label={video.emBreve ? 'Vídeo em breve' : `Assistir: ${video.titulo}`}
              onClick={() => setTocando(true)}
            >
              <Icone nome="play" tamanho={26} />
            </button>
          )}
          {video.emBreve && (
            <Selo
              cor="mostarda"
              tamanho={formato === 'retrato' ? 86 : 80}
              rotacao={ROTACOES_DO_SELO[indice % ROTACOES_DO_SELO.length]}
              animacao={naFaixa ? 'rolar' : undefined}
              className={estilos.emBreve}
            >
              <span className={estilos.textoEmBreve} aria-hidden="true">
                em
                <br />
                breve
              </span>
            </Selo>
          )}
        </div>
        {!apoio && <p className={estilos.area}>{video.area}</p>}
        <Titulo className={estilos.titulo} style={apoio ? { marginTop: 12 } : undefined}>
          {video.titulo}
        </Titulo>
        {apoio && <p className={estilos.apoio}>{apoio}</p>}
      </div>
    </div>
  )
}
