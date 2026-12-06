// Login de verdade (não é mock): entrar, criar conta e sair acontecem no Keycloak, com a API fazendo a ponte.
// Os tokens do Keycloak nunca chegam ao navegador: a API guarda a sessão no cookie JSESSIONID.
import { ENDERECO_DA_API, TEMPO_MAXIMO_DE_ESPERA_DA_API_EM_MS } from '@/configuracao/api'
import type { Sessao, UsuarioLogado } from '@/tipos/usuario'

/** Tela de login do Keycloak. Depois do login, a API sempre manda a pessoa para /aluno. */
export const ENDERECO_PARA_ENTRAR = `${ENDERECO_DA_API}/oauth2/authorization/keycloak`

/** Tela de criar conta do Keycloak. */
export const ENDERECO_PARA_CRIAR_CONTA = `${ENDERECO_PARA_ENTRAR}?cadastro=true`

/** Encerra a sessão na API e no Keycloak e volta para a página inicial do front. */
export const ENDERECO_PARA_SAIR = `${ENDERECO_DA_API}/auth/sair`

const NAO_AUTORIZADO = 401

/**
 * Quem está logado. Precisa ser chamada do navegador: em produção, o servidor do front
 * não recebe o cookie de sessão da API.
 */
export async function buscarSessao(): Promise<Sessao> {
  try {
    const resposta = await fetch(`${ENDERECO_DA_API}/auth/eu`, {
      // Faz o navegador enviar o cookie de sessão da API.
      credentials: 'include',
      cache: 'no-store',
      signal: AbortSignal.timeout(TEMPO_MAXIMO_DE_ESPERA_DA_API_EM_MS),
    })
    if (resposta.status === NAO_AUTORIZADO) return { situacao: 'deslogado' }
    if (!resposta.ok) return { situacao: 'fora-do-ar' }
    const usuario: UsuarioLogado = await resposta.json()
    return { situacao: 'logado', usuario }
  } catch {
    return { situacao: 'fora-do-ar' }
  }
}
