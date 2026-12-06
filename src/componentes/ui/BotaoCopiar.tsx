'use client'

import { useEffect, useState } from 'react'
import { Botao, type TamanhoDoBotao, type VarianteDoBotao } from '@/componentes/ui/Botao'
import { Icone } from '@/componentes/ui/Icone'
import estilos from './BotaoCopiar.module.css'

const TEMPO_DO_AVISO_EM_MS = 2500

type Situacao = 'parado' | 'copiado' | 'falhou'

interface Propriedades {
  texto: string
  /** O que aparece no botão. Sem rótulo, vira um botão redondo só com o ícone. */
  rotulo?: string
  /** Nome para o leitor de tela no botão só com ícone (ex.: "Copiar link curto"). */
  descricao?: string
  variante?: VarianteDoBotao
  tamanho?: TamanhoDoBotao
}

/** Copia um texto (link curto, modelo de texto) e avisa que copiou. */
export function BotaoCopiar({
  texto,
  rotulo,
  descricao,
  variante = 'secundario',
  tamanho,
}: Propriedades) {
  const [situacao, setSituacao] = useState<Situacao>('parado')

  useEffect(() => {
    if (situacao === 'parado') return
    const temporizador = window.setTimeout(() => setSituacao('parado'), TEMPO_DO_AVISO_EM_MS)
    return () => window.clearTimeout(temporizador)
  }, [situacao])

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto)
      setSituacao('copiado')
    } catch {
      setSituacao('falhou')
    }
  }

  const aviso =
    situacao === 'copiado'
      ? 'Copiado!'
      : situacao === 'falhou'
        ? 'Não deu para copiar. Selecione o texto e copie.'
        : ''

  return (
    <span className={estilos.envoltorio}>
      {rotulo ? (
        <Botao
          variante={variante}
          tamanho={tamanho}
          icone={situacao === 'copiado' ? 'check' : 'copiar'}
          onClick={copiar}
        >
          {situacao === 'copiado' ? 'Copiado!' : rotulo}
        </Botao>
      ) : (
        <button
          type="button"
          className={estilos.redondo}
          aria-label={descricao ?? 'Copiar'}
          onClick={copiar}
        >
          <Icone nome={situacao === 'copiado' ? 'check' : 'copiar'} tamanho={16} espessura={2.2} />
        </button>
      )}
      <span
        role="status"
        className={rotulo && situacao !== 'falhou' ? 'so-leitor-de-tela' : estilos.aviso}
      >
        {aviso}
      </span>
    </span>
  )
}
