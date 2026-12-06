'use client'

import { type ReactNode, useEffect } from 'react'
import { useSessao } from '@/componentes/sessao/ProvedorDaSessao'
import { Botao } from '@/componentes/ui/Botao'
import { CarregandoPagina } from '@/componentes/ui/CarregandoPagina'
import { CartaoDeEstado } from '@/componentes/ui/CartaoDeEstado'
import { ENDERECO_PARA_ENTRAR } from '@/servicos/autenticacao'
import estilos from './ProtecaoDaAreaDoAluno.module.css'

/**
 * Só mostra a área do aluno para quem está logado.
 * Sem login (401 no /auth/eu), leva para "Entrar". Depois do login, a API sempre manda para /aluno.
 */
export function ProtecaoDaAreaDoAluno({ children }: { children: ReactNode }) {
  const { sessao, tentarDeNovo } = useSessao()

  useEffect(() => {
    // `replace` para a página protegida não ficar no histórico do "voltar".
    if (sessao.situacao === 'deslogado') window.location.replace(ENDERECO_PARA_ENTRAR)
  }, [sessao.situacao])

  if (sessao.situacao === 'logado') return children

  if (sessao.situacao === 'fora-do-ar') {
    return (
      <main id="conteudo" className={`${estilos.area} limite-do-site`}>
        <CartaoDeEstado
          alerta
          nivelDoTitulo="h1"
          selo={{ cor: 'cinza', icone: 'sem-sinal' }}
          titulo="Não conseguimos confirmar seu login agora"
          texto="O problema é do nosso lado. Tente de novo daqui a pouco."
          className={estilos.cartao}
        >
          <Botao tamanho="medio" onClick={tentarDeNovo}>
            Tentar de novo
          </Botao>
        </CartaoDeEstado>
      </main>
    )
  }

  return (
    <main id="conteudo">
      <CarregandoPagina
        texto={
          sessao.situacao === 'deslogado' ? 'Levando você para o login' : 'Conferindo seu login'
        }
      />
    </main>
  )
}
