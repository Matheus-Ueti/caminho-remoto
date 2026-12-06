import { describe, expect, it, vi } from 'vitest'
import {
  buscarSessao,
  ENDERECO_PARA_CRIAR_CONTA,
  ENDERECO_PARA_ENTRAR,
  ENDERECO_PARA_SAIR,
} from '@/servicos/autenticacao'

function simularAuthEu(resposta: Response | Error) {
  const fetchFalso = vi.fn(async () => {
    if (resposta instanceof Error) throw resposta
    return resposta
  })
  vi.stubGlobal('fetch', fetchFalso)
  return fetchFalso
}

describe('endereços do login', () => {
  // Combinados com a API (CLAUDE.md, "Integração"): não podem mudar sem mudar a API junto.
  it('entrar, criar conta e sair passam pela API', () => {
    expect(ENDERECO_PARA_ENTRAR).toBe('http://localhost:8080/oauth2/authorization/keycloak')
    expect(ENDERECO_PARA_CRIAR_CONTA).toBe(
      'http://localhost:8080/oauth2/authorization/keycloak?cadastro=true',
    )
    expect(ENDERECO_PARA_SAIR).toBe('http://localhost:8080/auth/sair')
  })
})

describe('buscarSessao', () => {
  it('pergunta ao /auth/eu enviando o cookie de sessão', async () => {
    const fetchFalso = simularAuthEu(new Response(null, { status: 401 }))
    await buscarSessao()
    expect(fetchFalso).toHaveBeenCalledWith(
      'http://localhost:8080/auth/eu',
      expect.objectContaining({ credentials: 'include', cache: 'no-store' }),
    )
  })

  it('200 é logado, com o usuário da resposta', async () => {
    const usuario = { id: 'abc', nome: 'Ana Teste', email: 'ana@example.com' }
    simularAuthEu(new Response(JSON.stringify(usuario), { status: 200 }))
    expect(await buscarSessao()).toEqual({ situacao: 'logado', usuario })
  })

  it('401 é deslogado', async () => {
    simularAuthEu(new Response(null, { status: 401 }))
    expect(await buscarSessao()).toEqual({ situacao: 'deslogado' })
  })

  it('outro erro ou nenhuma resposta é "fora do ar", não "deslogado"', async () => {
    simularAuthEu(new Response(null, { status: 500 }))
    expect(await buscarSessao()).toEqual({ situacao: 'fora-do-ar' })

    simularAuthEu(new TypeError('fetch failed'))
    expect(await buscarSessao()).toEqual({ situacao: 'fora-do-ar' })
  })
})
