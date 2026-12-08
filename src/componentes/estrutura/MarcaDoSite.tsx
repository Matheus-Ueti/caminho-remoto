import { Logo } from '@/componentes/ui/Logo'
import { NOME_DO_SITE } from '@/configuracao/site'
import estilos from './MarcaDoSite.module.css'

interface Propriedades {
  pequena?: boolean
}

/** Logo + nome do site. Não é link: a página inicial tem o ícone de início no cabeçalho. */
export function MarcaDoSite({ pequena = false }: Propriedades) {
  const classes = [estilos.marca, pequena && estilos.pequena].filter(Boolean).join(' ')
  return (
    <span className={classes}>
      <Logo tamanho={pequena ? 26 : 32} />
      {NOME_DO_SITE}
    </span>
  )
}
