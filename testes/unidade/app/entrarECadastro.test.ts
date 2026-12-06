import { NextRequest } from 'next/server'
import { describe, expect, it, vi } from 'vitest'

/** Carrega as rotas /entrar e /cadastro com a API no endereço dado. */
async function carregarRotas(enderecoDaApi: string) {
  vi.resetModules()
  vi.stubEnv('NEXT_PUBLIC_API_URL', enderecoDaApi)
  const entrar = await import('@/app/entrar/route')
  const cadastro = await import('@/app/cadastro/route')
  return { entrar: entrar.GET, cadastro: cadastro.GET }
}

describe('/entrar e /cadastro', () => {
  it('nesta máquina, levam direto à API', async () => {
    const { entrar, cadastro } = await carregarRotas('http://localhost:8080')
    const site = 'http://localhost:3000'

    expect(entrar(new NextRequest(`${site}/entrar`)).headers.get('location')).toBe(
      'http://localhost:8080/oauth2/authorization/keycloak',
    )
    expect(cadastro(new NextRequest(`${site}/cadastro`)).headers.get('location')).toBe(
      'http://localhost:8080/oauth2/authorization/keycloak?cadastro=true',
    )
  })

  it('no site publicado, completam o "/api" com o endereço do próprio site', async () => {
    const { entrar, cadastro } = await carregarRotas('/api')
    const site = 'https://caminho-remoto.vercel.app'

    const resposta = entrar(new NextRequest(`${site}/entrar`))
    expect(resposta.status).toBe(307)
    expect(resposta.headers.get('location')).toBe(`${site}/api/oauth2/authorization/keycloak`)
    expect(cadastro(new NextRequest(`${site}/cadastro`)).headers.get('location')).toBe(
      `${site}/api/oauth2/authorization/keycloak?cadastro=true`,
    )
  })
})
