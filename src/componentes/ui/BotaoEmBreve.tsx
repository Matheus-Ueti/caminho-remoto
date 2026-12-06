'use client'

import { useState } from 'react'
import { Botao, type TamanhoDoBotao, type VarianteDoBotao } from '@/componentes/ui/Botao'
import type { NomeDoIcone } from '@/componentes/ui/Icone'
import estilos from './BotaoEmBreve.module.css'

interface Propriedades {
  children: string
  /** Por que ainda não funciona, em linguagem simples. Aparece depois do clique. */
  motivo?: string
  variante?: VarianteDoBotao
  tamanho?: TamanhoDoBotao
  icone?: NomeDoIcone
}

/**
 * Botão de uma função desenhada que ainda não existe (enviar foto, baixar PDF...).
 * Em vez de fingir que funcionou, avisa que ainda não está disponível.
 */
export function BotaoEmBreve({
  children,
  motivo = 'Esta função ainda não está disponível.',
  variante = 'secundario',
  tamanho,
  icone,
}: Propriedades) {
  const [avisando, setAvisando] = useState(false)
  return (
    <span className={estilos.envoltorio}>
      <Botao variante={variante} tamanho={tamanho} icone={icone} onClick={() => setAvisando(true)}>
        {children}
      </Botao>
      <span role="status" className={estilos.aviso}>
        {avisando ? motivo : ''}
      </span>
    </span>
  )
}
