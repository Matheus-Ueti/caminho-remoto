// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import type { AnchorHTMLAttributes } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

// Marca o que foi feito com o <Link> do Next, para diferenciar de um <a> comum.
vi.mock('next/link', () => ({
  default: (propriedades: AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a data-link-do-next="sim" {...propriedades} />
  ),
}))

afterEach(cleanup)

/** Carrega o BotaoLink com a API no endereço dado, como no site publicado ("/api") ou nesta máquina. */
async function carregarBotaoLink(enderecoDaApi: string) {
  vi.resetModules()
  vi.stubEnv('NEXT_PUBLIC_API_URL', enderecoDaApi)
  const { BotaoLink } = await import('@/componentes/ui/Botao')
  return BotaoLink
}

function feitoComOLinkDoNext(nome: string): boolean {
  return screen.getByRole('link', { name: nome }).getAttribute('data-link-do-next') === 'sim'
}

describe('BotaoLink', () => {
  it('no site publicado, os endereços da API ("/api/...") viram um <a> comum, sem carregar antes do clique', async () => {
    const BotaoLink = await carregarBotaoLink('/api')
    render(
      <>
        <BotaoLink href="/api/auth/sair">Sair</BotaoLink>
        <BotaoLink href="/api/oauth2/authorization/keycloak?cadastro=true">Criar conta</BotaoLink>
      </>,
    )
    expect(feitoComOLinkDoNext('Sair')).toBe(false)
    expect(feitoComOLinkDoNext('Criar conta')).toBe(false)
  })

  it('as páginas do site continuam com o <Link> do Next', async () => {
    const BotaoLink = await carregarBotaoLink('/api')
    render(<BotaoLink href="/vagas">Ver vagas</BotaoLink>)
    expect(feitoComOLinkDoNext('Ver vagas')).toBe(true)
  })

  it('nesta máquina, a API em outro endereço também vira <a> comum', async () => {
    const BotaoLink = await carregarBotaoLink('http://localhost:8080')
    render(<BotaoLink href="http://localhost:8080/auth/sair">Sair</BotaoLink>)
    expect(feitoComOLinkDoNext('Sair')).toBe(false)
  })
})
