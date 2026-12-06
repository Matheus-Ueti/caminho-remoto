import Link from 'next/link'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Icone, type NomeDoIcone } from '@/componentes/ui/Icone'
import { ENDERECO_DA_API } from '@/configuracao/api'
import estilos from './Botao.module.css'

export type VarianteDoBotao =
  | 'principal'
  | 'secundario'
  | 'perigoso'
  | 'tracejado'
  | 'claro'
  | 'texto'
  | 'textoPerigoso'

export type TamanhoDoBotao = 'pequeno' | 'medio' | 'grande'

interface Aparencia {
  variante?: VarianteDoBotao
  tamanho?: TamanhoDoBotao
  icone?: NomeDoIcone
  /** Ícone depois do texto, como a seta de "Continuar". */
  iconeDepois?: NomeDoIcone
  larguraTotal?: boolean
  className?: string
  children: ReactNode
}

function montarClasses({
  variante = 'principal',
  tamanho = 'pequeno',
  larguraTotal,
  className,
}: Aparencia) {
  return [
    estilos.botao,
    estilos[variante],
    estilos[tamanho],
    larguraTotal && estilos.larguraTotal,
    className,
  ]
    .filter(Boolean)
    .join(' ')
}

function Conteudo({ icone, iconeDepois, children }: Aparencia) {
  return (
    <>
      {icone && <Icone nome={icone} tamanho={18} espessura={2.2} />}
      {children}
      {iconeDepois && <Icone nome={iconeDepois} tamanho={18} espessura={2.2} />}
    </>
  )
}

type PropriedadesDoBotao = Aparencia & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>

export function Botao({
  variante,
  tamanho,
  icone,
  iconeDepois,
  larguraTotal,
  className,
  children,
  type = 'button',
  ...resto
}: PropriedadesDoBotao) {
  const aparencia = { variante, tamanho, icone, iconeDepois, larguraTotal, className, children }
  return (
    <button type={type} className={montarClasses(aparencia)} {...resto}>
      <Conteudo {...aparencia} />
    </button>
  )
}

interface PropriedadesDoBotaoLink extends Aparencia {
  href: string
  /** Abre em outra aba (ex.: o site original da vaga). */
  novaAba?: boolean
  'aria-label'?: string
}

/**
 * Link com cara de botão. Endereços de fora (Keycloak, sites de vagas) e os da API viram um <a> comum.
 * No site publicado, a API fica em "/api", dentro do próprio site. Com o <Link> do Next, o link seria
 * carregado antes do clique (e um GET em /api/auth/sair encerra a sessão) e aberto sem recarregar a
 * página, quando o login precisa sair do site e ir até o Keycloak.
 */
export function BotaoLink({
  href,
  novaAba,
  'aria-label': rotulo,
  ...aparencia
}: PropriedadesDoBotaoLink) {
  const classes = montarClasses(aparencia)
  const externo = /^https?:\/\//.test(href) || href.startsWith(`${ENDERECO_DA_API}/`)

  if (externo || novaAba) {
    return (
      <a
        href={href}
        className={classes}
        aria-label={rotulo}
        {...(novaAba ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        <Conteudo {...aparencia} />
      </a>
    )
  }

  return (
    <Link href={href} className={classes} aria-label={rotulo}>
      <Conteudo {...aparencia} />
    </Link>
  )
}
