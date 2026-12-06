'use client'

import { createContext, type ReactNode, use, useCallback, useEffect, useState } from 'react'
import {
  buscarFotoDePerfil,
  ErroDaFoto,
  enviarFotoDePerfil,
  removerFotoDePerfil,
} from '@/servicos/fotoDePerfil'
import { reduzirFoto } from '@/utilitarios/foto'

/** "pronta" sem `endereco`: a pessoa ainda não tem foto. */
export type EstadoDaFoto =
  | { situacao: 'carregando' }
  | { situacao: 'pronta'; endereco?: string }
  | { situacao: 'erro' }

interface ValorDaFoto {
  foto: EstadoDaFoto
  /** Reduz, envia e mostra a nova foto. Se der errado, lança um ErroDaFoto com a mensagem para a pessoa. */
  trocarFoto: (arquivo: File) => Promise<void>
  /** Apaga a foto do banco. Se der errado, lança um ErroDaFoto. */
  removerFoto: () => Promise<void>
}

const ContextoDaFoto = createContext<ValorDaFoto | undefined>(undefined)

export function temFoto(foto: EstadoDaFoto): boolean {
  return foto.situacao === 'pronta' && Boolean(foto.endereco)
}

/**
 * Carrega a foto de perfil uma vez por visita à área do aluno e a divide entre o menu lateral,
 * a tela do perfil e o "Complete seu perfil". Quando a foto muda, todos mostram a nova.
 */
export function ProvedorDaFotoDePerfil({ children }: { children: ReactNode }) {
  const [foto, setFoto] = useState<EstadoDaFoto>({ situacao: 'carregando' })

  useEffect(() => {
    let ativo = true
    buscarFotoDePerfil()
      .then((arquivo) => {
        if (ativo)
          setFoto({ situacao: 'pronta', endereco: arquivo && URL.createObjectURL(arquivo) })
      })
      .catch(() => {
        if (ativo) setFoto({ situacao: 'erro' })
      })
    return () => {
      ativo = false
    }
  }, [])

  // O endereço "blob:" da foto ocupa memória até ser liberado: libera o antigo quando a foto muda.
  const endereco = foto.situacao === 'pronta' ? foto.endereco : undefined
  useEffect(() => {
    return () => {
      if (endereco) URL.revokeObjectURL(endereco)
    }
  }, [endereco])

  const trocarFoto = useCallback(async (arquivo: File) => {
    let reduzida: Blob
    try {
      reduzida = await reduzirFoto(arquivo)
    } catch {
      throw new ErroDaFoto('Não conseguimos abrir essa foto. Tente outra.')
    }
    await enviarFotoDePerfil(reduzida)
    setFoto({ situacao: 'pronta', endereco: URL.createObjectURL(reduzida) })
  }, [])

  const removerFoto = useCallback(async () => {
    await removerFotoDePerfil()
    setFoto({ situacao: 'pronta' })
  }, [])

  return <ContextoDaFoto value={{ foto, trocarFoto, removerFoto }}>{children}</ContextoDaFoto>
}

export function useFotoDePerfil(): ValorDaFoto {
  const valor = use(ContextoDaFoto)
  if (!valor) throw new Error('useFotoDePerfil precisa estar dentro do ProvedorDaFotoDePerfil.')
  return valor
}
