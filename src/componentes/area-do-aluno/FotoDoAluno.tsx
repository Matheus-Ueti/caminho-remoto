'use client'

import Image from 'next/image'
import { useFotoDePerfil } from '@/componentes/area-do-aluno/ProvedorDaFotoDePerfil'
import estilos from './FotoDoAluno.module.css'

interface Propriedades {
  tamanho: number
  className?: string
  /** Sem descrição, a foto é só enfeite (ex.: no menu, ao lado do nome) e o leitor de tela a pula. */
  descrever?: boolean
}

/** A foto de perfil de quem está logado ou, enquanto não houver foto, o avatar vazio do design. */
export function FotoDoAluno({ tamanho, className = '', descrever = false }: Propriedades) {
  const { foto } = useFotoDePerfil()
  const endereco = foto.situacao === 'pronta' ? foto.endereco : undefined

  if (endereco) {
    return (
      <Image
        src={endereco}
        alt={descrever ? 'Sua foto de perfil' : ''}
        width={tamanho}
        height={tamanho}
        // A foto vem do banco, já reduzida no envio: não passa pelo otimizador de imagens do Next.
        unoptimized
        className={`${estilos.foto} ${className}`}
      />
    )
  }
  return (
    <Image
      src="/assets/avatar-vazio.webp"
      alt={descrever ? 'Você ainda não tem foto de perfil' : ''}
      width={tamanho}
      height={tamanho}
      className={className}
    />
  )
}
