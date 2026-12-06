/**
 * Endereço da API (Java + Spring Boot, repositório caminho-remoto-api) visto pelo navegador:
 * entrar, criar conta, sair e "quem está logado".
 * No site publicado é "/api": o próprio site repassa esses pedidos à API (veja next.config.ts),
 * para o cookie de sessão ser do mesmo site que o front. Sem isso, o navegador não o envia.
 */
export const ENDERECO_DA_API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080'

/**
 * Endereço da API usado pelo servidor do site (vagas) e como destino do repasse de "/api".
 * Sem a variável API_URL, é o mesmo do navegador: nesta máquina, os dois falam direto com a API.
 */
export const ENDERECO_DA_API_NO_SERVIDOR = process.env.API_URL ?? ENDERECO_DA_API

/** Sem resposta nesse tempo, a API é tratada como fora do ar, em vez de deixar a página presa. */
export const TEMPO_MAXIMO_DE_ESPERA_DA_API_EM_MS = 8000

/** Conta de login no Keycloak, onde a pessoa troca e-mail e senha ("Abrir conta de login" no perfil). */
export const ENDERECO_DA_CONTA_DE_LOGIN =
  process.env.NEXT_PUBLIC_CONTA_DE_LOGIN_URL ??
  'http://localhost:8180/realms/caminho-remoto/account'
