import type { Metadata, Viewport } from 'next'
import { Caveat, Courier_Prime, Figtree } from 'next/font/google'
import type { ReactNode } from 'react'
import { ProvedorDaSessao } from '@/componentes/sessao/ProvedorDaSessao'
import { DESCRICAO_DO_SITE, ENDERECO_DO_SITE, NOME_DO_SITE } from '@/configuracao/site'
import '@/estilos/globais.css'

// Figtree para o texto, Courier Prime para os rótulos datilografados e Caveat para as anotações à mão.
const figtree = Figtree({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--fonte-texto',
  display: 'swap',
})

const courierPrime = Courier_Prime({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--fonte-datilografada',
  display: 'swap',
})

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--fonte-manuscrita',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(ENDERECO_DO_SITE),
  title: {
    default: `${NOME_DO_SITE}: vagas home office e cursos`,
    template: `%s · ${NOME_DO_SITE}`,
  },
  description: DESCRICAO_DO_SITE,
}

export const viewport: Viewport = {
  themeColor: '#f2eee6',
}

export default function LayoutRaiz({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${figtree.variable} ${courierPrime.variable} ${caveat.variable}`}
    >
      <body>
        <a href="#conteudo" className="pular-para-conteudo">
          Pular para o conteúdo
        </a>
        <ProvedorDaSessao>{children}</ProvedorDaSessao>
      </body>
    </html>
  )
}
