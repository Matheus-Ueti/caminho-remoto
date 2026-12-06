'use client'

import { usePathname } from 'next/navigation'
import { createContext, type ReactNode, use, useCallback, useEffect, useState } from 'react'
import { buscarSessao } from '@/servicos/autenticacao'
import type { Sessao } from '@/tipos/usuario'

/** "carregando": ainda sem resposta da API. Nessa hora o site não mostra nem "Entrar" nem o nome. */
export type EstadoDaSessao = { situacao: 'carregando' } | Sessao

interface ValorDaSessao {
  sessao: EstadoDaSessao
  tentarDeNovo: () => void
}

const ContextoDaSessao = createContext<ValorDaSessao | undefined>(undefined)

/** Pergunta à API quem está logado ao abrir o site e a cada troca de página. */
export function ProvedorDaSessao({ children }: { children: ReactNode }) {
  const caminho = usePathname()
  const [sessao, setSessao] = useState<EstadoDaSessao>({ situacao: 'carregando' })
  const [tentativa, setTentativa] = useState(0)

  // biome-ignore lint/correctness/useExhaustiveDependencies: a sessão é conferida de novo a cada troca de página e a cada nova tentativa.
  useEffect(() => {
    let ativo = true
    buscarSessao().then((resultado) => {
      if (ativo) setSessao(resultado)
    })
    return () => {
      ativo = false
    }
  }, [caminho, tentativa])

  const tentarDeNovo = useCallback(() => {
    setSessao({ situacao: 'carregando' })
    setTentativa((anterior) => anterior + 1)
  }, [])

  return <ContextoDaSessao value={{ sessao, tentarDeNovo }}>{children}</ContextoDaSessao>
}

export function useSessao(): ValorDaSessao {
  const valor = use(ContextoDaSessao)
  if (!valor) throw new Error('useSessao precisa estar dentro do ProvedorDaSessao.')
  return valor
}
