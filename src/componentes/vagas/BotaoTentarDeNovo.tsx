'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { Botao } from '@/componentes/ui/Botao'

/** Pede de novo os dados da página ao servidor (ex.: quando a API estava fora do ar). */
export function BotaoTentarDeNovo() {
  const router = useRouter()
  const [tentando, iniciar] = useTransition()
  return (
    <Botao tamanho="medio" disabled={tentando} onClick={() => iniciar(() => router.refresh())}>
      {tentando ? 'Tentando…' : 'Tentar de novo'}
    </Botao>
  )
}
