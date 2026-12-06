/** Resposta de `GET {API}/auth/eu`. */
export interface UsuarioLogado {
  /** Identificador da pessoa no Keycloak (texto). */
  id: string
  /** Se a pessoa não informou o nome, vem o e-mail. */
  nome: string
  email: string
}

/** Quem está usando o site. "fora-do-ar": a API não respondeu, então não dá para saber. */
export type Sessao =
  | { situacao: 'logado'; usuario: UsuarioLogado }
  | { situacao: 'deslogado' }
  | { situacao: 'fora-do-ar' }
