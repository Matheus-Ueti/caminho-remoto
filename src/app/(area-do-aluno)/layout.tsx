import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { ProtecaoDaAreaDoAluno } from '@/componentes/area-do-aluno/ProtecaoDaAreaDoAluno'
import { ProvedorDaFotoDePerfil } from '@/componentes/area-do-aluno/ProvedorDaFotoDePerfil'
import { Cabecalho } from '@/componentes/estrutura/Cabecalho'
import { Rodape } from '@/componentes/estrutura/Rodape'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

/**
 * Área do aluno: só abre com login. A proteção roda no navegador, porque em produção
 * o servidor do front não recebe o cookie de sessão da API. A foto de perfil é carregada
 * dentro da proteção, já com o login confirmado.
 */
export default function LayoutDaAreaDoAluno({ children }: { children: ReactNode }) {
  return (
    <>
      <Cabecalho />
      <ProtecaoDaAreaDoAluno>
        <ProvedorDaFotoDePerfil>{children}</ProvedorDaFotoDePerfil>
      </ProtecaoDaAreaDoAluno>
      <Rodape />
    </>
  )
}
