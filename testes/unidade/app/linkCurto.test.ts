// Rota /s/[codigo]: o link curto que os afiliados divulgam. O endereço e os parâmetros UTM não podem quebrar.
import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it } from 'vitest'
import { GET } from '@/app/s/[codigo]/route'
import { gerarLink } from '@/servicos/afiliados'
import { limparMemoria, memoria } from '../ajudantes/memoria'

function abrir(codigo: string) {
  return GET(new NextRequest(`http://localhost:3000/s/${codigo}`), {
    params: Promise.resolve({ codigo }),
  })
}

beforeEach(() => {
  limparMemoria()
})

describe('GET /s/[codigo]', () => {
  it('conta o clique, guarda o link por 30 dias e leva ao curso com os parâmetros UTM', async () => {
    const link = gerarLink('a1', 'dados-para-iniciantes', 'youtube_shorts', 'a1B2c3')
    const resposta = await abrir(link.codigo)

    expect(resposta.status).toBe(307)
    const destino = new URL(resposta.headers.get('location') ?? '')
    expect(destino.pathname).toBe('/cursos/dados-para-iniciantes')
    expect(Object.fromEntries(destino.searchParams)).toEqual({
      utm_source: 'youtube_shorts',
      utm_medium: 'afiliado',
      utm_campaign: link.codigo,
      utm_content: 'a1B2c3',
    })

    expect(memoria.cliques).toHaveLength(1)
    const cookie = resposta.cookies.get('link_de_afiliado')
    expect(cookie).toMatchObject({
      value: link.codigo,
      maxAge: 30 * 24 * 60 * 60,
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
    })
  })

  it('código que não existe leva ao início, sem gravar nada', async () => {
    const resposta = await abrir('naoexiste')
    expect(new URL(resposta.headers.get('location') ?? '').pathname).toBe('/')
    expect(resposta.cookies.get('link_de_afiliado')).toBeUndefined()
    expect(memoria.cliques).toEqual([])
  })
})
