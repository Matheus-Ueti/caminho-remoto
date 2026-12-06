/** Endereço da API (Java + Spring Boot), repositório caminho-remoto-api. */
export const ENDERECO_DA_API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080'

/** Sem resposta nesse tempo, a API é tratada como fora do ar, em vez de deixar a página presa. */
export const TEMPO_MAXIMO_DE_ESPERA_DA_API_EM_MS = 8000

/** Conta de login no Keycloak, onde a pessoa troca e-mail e senha ("Abrir conta de login" no perfil). */
export const ENDERECO_DA_CONTA_DE_LOGIN =
  process.env.NEXT_PUBLIC_CONTA_DE_LOGIN_URL ??
  'http://localhost:8180/realms/caminho-remoto/account'
