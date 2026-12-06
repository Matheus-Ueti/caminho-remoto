import Link from 'next/link'
import { Fragment } from 'react'
import { BordaRasgada } from '@/componentes/estrutura/BordaRasgada'
import { NOME_DO_SITE } from '@/configuracao/site'
import estilos from './Rodape.module.css'

// DECISÃO EM ABERTO: "Sobre", "Perguntas frequentes" e "Contato" ficam fora até existir conteúdo (opção do design).
const LINKS = [
  { rotulo: 'Vagas', endereco: '/vagas' },
  { rotulo: 'Cursos', endereco: '/cursos' },
  { rotulo: 'Vídeos', endereco: '/videos' },
  { rotulo: 'Afiliados', endereco: '/afiliado' },
]

export function Rodape() {
  return (
    <footer className={estilos.rodape}>
      <BordaRasgada tipo="kraft" />
      <nav aria-label="Rodapé" className={estilos.navegacao}>
        {LINKS.map((link, indice) => (
          <Fragment key={link.endereco}>
            {indice > 0 && <span aria-hidden="true">•</span>}
            <Link href={link.endereco} className={estilos.link}>
              {link.rotulo}
            </Link>
          </Fragment>
        ))}
      </nav>
      <div className={estilos.marca}>
        <span aria-hidden="true" className={estilos.traco} />
        <span className={estilos.oval}>{NOME_DO_SITE}</span>
        <span aria-hidden="true" className={estilos.traco} />
      </div>
      <p className={estilos.aviso}>As candidaturas acontecem no site original de cada vaga.</p>
    </footer>
  )
}
