'use client'

import { useState } from 'react'
import { Botao } from '@/componentes/ui/Botao'
import estilos from './BotaoCompartilhar.module.css'

interface Propriedades {
  titulo: string
}

/**
 * Compartilha o endereço da vaga. No celular, abre o menu de compartilhar do aparelho (WhatsApp etc.);
 * onde não existe, copia o link.
 */
export function BotaoCompartilhar({ titulo }: Propriedades) {
  const [aviso, setAviso] = useState('')

  async function compartilhar() {
    const endereco = window.location.href
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: titulo, url: endereco })
      } catch {
        // A pessoa fechou o menu de compartilhar: não é um erro.
      }
      return
    }
    try {
      await navigator.clipboard.writeText(endereco)
      setAviso('Link da vaga copiado!')
    } catch {
      setAviso('Não deu para copiar. Copie o endereço na barra do navegador.')
    }
  }

  return (
    <span className={estilos.envoltorio}>
      <Botao variante="secundario" tamanho="grande" icone="compartilhar" onClick={compartilhar}>
        Compartilhar
      </Botao>
      <span role="status" className={estilos.aviso}>
        {aviso}
      </span>
    </span>
  )
}
