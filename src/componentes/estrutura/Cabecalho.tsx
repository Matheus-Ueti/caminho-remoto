'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useState } from 'react'
import { MarcaDoSite } from '@/componentes/estrutura/MarcaDoSite'
import { useSessao } from '@/componentes/sessao/ProvedorDaSessao'
import { BotaoLink } from '@/componentes/ui/Botao'
import { Icone } from '@/componentes/ui/Icone'
import {
  ENDERECO_PARA_CRIAR_CONTA,
  ENDERECO_PARA_ENTRAR,
  ENDERECO_PARA_SAIR,
} from '@/servicos/autenticacao'
import { inicial, primeiroNome } from '@/utilitarios/texto'
import estilos from './Cabecalho.module.css'

// A página inicial tem um ícone próprio (a casinha), pedido do dono em 07/12/2026: o nome do site deixou de ser link.
const INICIO = '/'

const LINKS_PRINCIPAIS = [
  { rotulo: 'Vagas', endereco: '/vagas' },
  { rotulo: 'Cursos', endereco: '/cursos' },
  { rotulo: 'Vídeos', endereco: '/videos' },
  { rotulo: 'Afiliados', endereco: '/afiliado' },
]

function estaEm(caminho: string, endereco: string): boolean {
  return caminho === endereco || caminho.startsWith(`${endereco}/`)
}

export function Cabecalho() {
  const caminho = usePathname()
  const { sessao } = useSessao()
  const [menuAberto, setMenuAberto] = useState(false)
  const idDoMenu = useId()

  // biome-ignore lint/correctness/useExhaustiveDependencies: o menu do celular fecha sempre que a página muda.
  useEffect(() => {
    setMenuAberto(false)
  }, [caminho])

  useEffect(() => {
    if (!menuAberto) return
    const fecharComEsc = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') setMenuAberto(false)
    }
    window.addEventListener('keydown', fecharComEsc)
    return () => window.removeEventListener('keydown', fecharComEsc)
  }, [menuAberto])

  const logado = sessao.situacao === 'logado' ? sessao.usuario : undefined
  // Enquanto a API não responde, não mostra nem "Entrar" nem o nome, para não mostrar a informação errada.
  const sessaoConhecida = sessao.situacao !== 'carregando'
  const noInicio = caminho === INICIO

  return (
    <header className={`${estilos.cabecalho} limite-do-site`}>
      <MarcaDoSite />

      <nav aria-label="Principal" className={`${estilos.navegacao} ${estilos.soNoComputador}`}>
        <Link
          href={INICIO}
          className={estilos.inicio}
          aria-label="Início"
          title="Início"
          aria-current={noInicio ? 'page' : undefined}
        >
          <Icone nome="casa" espessura={2.2} />
        </Link>
        {LINKS_PRINCIPAIS.map((link) => (
          <Link
            key={link.endereco}
            href={link.endereco}
            className={estilos.linkDoMenu}
            aria-current={estaEm(caminho, link.endereco) ? 'page' : undefined}
          >
            {link.rotulo}
          </Link>
        ))}
      </nav>

      <div className={estilos.acoes}>
        {logado && (
          <>
            <Link href="/aluno" className={estilos.usuario}>
              <span aria-hidden="true" className={estilos.avatar}>
                {inicial(logado.nome)}
              </span>
              Olá, {primeiroNome(logado.nome)}
            </Link>
            <BotaoLink
              href={ENDERECO_PARA_SAIR}
              variante="secundario"
              className={estilos.soNoComputador}
            >
              Sair
            </BotaoLink>
          </>
        )}
        {sessaoConhecida && !logado && (
          <>
            <a href={ENDERECO_PARA_ENTRAR} className={estilos.entrar}>
              Entrar
            </a>
            <BotaoLink href={ENDERECO_PARA_CRIAR_CONTA} className={estilos.soNoComputador}>
              Criar conta
            </BotaoLink>
          </>
        )}
        <button
          type="button"
          className={estilos.botaoDoMenu}
          aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuAberto}
          aria-controls={idDoMenu}
          onClick={() => setMenuAberto((aberto) => !aberto)}
        >
          <Icone nome={menuAberto ? 'fechar' : 'menu'} espessura={2.2} />
        </button>
      </div>

      {menuAberto && (
        <nav id={idDoMenu} aria-label="Menu" className={`${estilos.menuDoCelular} papel-branco`}>
          <ul className={estilos.listaDoCelular}>
            <li>
              <Link
                href={INICIO}
                className={estilos.itemDoCelular}
                aria-current={noInicio ? 'page' : undefined}
              >
                <Icone nome="casa" />
                Início
              </Link>
            </li>
            {LINKS_PRINCIPAIS.map((link) => (
              <li key={link.endereco}>
                <Link
                  href={link.endereco}
                  className={estilos.itemDoCelular}
                  aria-current={estaEm(caminho, link.endereco) ? 'page' : undefined}
                >
                  {link.rotulo}
                </Link>
              </li>
            ))}
          </ul>
          {sessaoConhecida && (
            <>
              <div className={estilos.separador} />
              <ul className={estilos.listaDoCelular}>
                {logado ? (
                  <>
                    <li>
                      <Link href="/aluno" className={estilos.itemDoCelular}>
                        Área do aluno
                      </Link>
                    </li>
                    <li>
                      <a href={ENDERECO_PARA_SAIR} className={estilos.itemDoCelular}>
                        Sair
                      </a>
                    </li>
                  </>
                ) : (
                  <li>
                    <a href={ENDERECO_PARA_CRIAR_CONTA} className={estilos.itemDoCelular}>
                      Criar conta grátis
                    </a>
                  </li>
                )}
              </ul>
            </>
          )}
        </nav>
      )}
    </header>
  )
}
