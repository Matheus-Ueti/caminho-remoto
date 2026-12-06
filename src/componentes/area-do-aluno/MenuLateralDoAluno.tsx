'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCarregamento } from '@/componentes/area-do-aluno/useCarregamento'
import { useSessao } from '@/componentes/sessao/ProvedorDaSessao'
import { Icone, type NomeDoIcone } from '@/componentes/ui/Icone'
import { buscarPontos, calcularSituacaoDoNivel } from '@/servicos/pontos'
import estilos from './MenuLateralDoAluno.module.css'

interface ItemDoMenu {
  rotulo: string
  endereco: string
  icone: NomeDoIcone
  estaAtivo: (caminho: string) => boolean
}

const ITENS: ItemDoMenu[] = [
  { rotulo: 'Meus cursos', endereco: '/aluno', icone: 'livro', estaAtivo: (c) => c === '/aluno' },
  {
    rotulo: 'Pontos e certificados',
    endereco: '/pontos',
    icone: 'medalha',
    estaAtivo: (c) => c === '/pontos',
  },
  { rotulo: 'Meu perfil', endereco: '/perfil', icone: 'pessoa', estaAtivo: (c) => c === '/perfil' },
  {
    rotulo: 'Currículo',
    endereco: '/curriculo',
    icone: 'arquivo',
    estaAtivo: (c) => c === '/curriculo',
  },
  {
    rotulo: 'Afiliados',
    endereco: '/afiliado/painel',
    icone: 'link',
    estaAtivo: (c) => c.startsWith('/afiliado/'),
  },
]

/** Menu lateral da área do aluno: quem está logado, os pontos e as telas da área. */
export function MenuLateralDoAluno() {
  const caminho = usePathname()
  const { sessao } = useSessao()
  const pontos = useCarregamento(buscarPontos)
  const nome = sessao.situacao === 'logado' ? sessao.usuario.nome : ''

  return (
    <aside className={estilos.lateral}>
      <div className={`papel-branco entrada ${estilos.cartao}`}>
        <div className={estilos.perfil}>
          {/* DECISÃO EM ABERTO: onde guardar a foto. Até lá, todo mundo aparece sem foto. */}
          <Image
            src="/assets/avatar-vazio.webp"
            alt=""
            width={58}
            height={58}
            className={estilos.avatar}
          />
          <div>
            <p className={estilos.nome}>{nome}</p>
            {pontos.situacao === 'pronto' && (
              <p className={estilos.pontos}>
                {pontos.dados.total} pontos · Nível{' '}
                {calcularSituacaoDoNivel(pontos.dados).atual.numero}{' '}
                <span className={estilos.exemplo}>(exemplo)</span>
              </p>
            )}
          </div>
        </div>
        <nav aria-label="Área do aluno" className={estilos.navegacao}>
          {ITENS.map((item) => (
            <Link
              key={item.endereco}
              href={item.endereco}
              className={estilos.item}
              aria-current={item.estaAtivo(caminho) ? 'page' : undefined}
            >
              <Icone nome={item.icone} />
              {item.rotulo}
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  )
}
