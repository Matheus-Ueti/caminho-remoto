import Link from 'next/link'
import { Logo } from '@/componentes/ui/Logo'
import { NOME_DO_SITE } from '@/configuracao/site'
import estilos from './MarcaDoSite.module.css'

interface Propriedades {
  /** Com `link`, leva para a página inicial. */
  link?: boolean
  pequena?: boolean
}

/** Logo + nome do site. */
export function MarcaDoSite({ link = false, pequena = false }: Propriedades) {
  const classes = [estilos.marca, pequena && estilos.pequena].filter(Boolean).join(' ')
  const conteudo = (
    <>
      <Logo tamanho={pequena ? 26 : 32} />
      {NOME_DO_SITE}
    </>
  )
  return link ? (
    <Link href="/" className={classes}>
      {conteudo}
    </Link>
  ) : (
    <span className={classes}>{conteudo}</span>
  )
}
