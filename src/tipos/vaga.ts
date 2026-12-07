/** Vaga home office vinda da API (`GET /vagas` e `GET /vagas/{id}`), que a busca no Jooble. */
export interface Vaga {
  /** Nome da fonte na frente, ex.: "jooble-123". */
  id: string
  titulo: string
  /** "Empresa não informada" quando o Jooble não traz. */
  empresa: string
  local: string
  /** Muitas vezes vazio. */
  salario: string
  /** Já vem sem HTML. */
  resumo: string
  /** Anúncio original, onde a pessoa se candidata. */
  link: string
  /** Data informada pelo Jooble, em texto. */
  atualizadaEm: string
}

export type ContratoDaVaga = 'CLT' | 'PJ'

export type NivelDaVaga = 'Estágio' | 'Júnior' | 'Pleno'

/** Resposta da lista de vagas. "fora-do-ar" não é o mesmo que "nenhuma vaga". */
export type ResultadoDasVagas =
  | { situacao: 'encontradas'; vagas: Vaga[] }
  | { situacao: 'nenhum-resultado' }
  | { situacao: 'fora-do-ar' }

/** Resposta de uma vaga. "removida": saiu do catálogo, que é trocado a cada semana e meia (404 na API). */
export type ResultadoDaVaga =
  | { situacao: 'encontrada'; vaga: Vaga }
  | { situacao: 'removida' }
  | { situacao: 'fora-do-ar' }

/** Busca, filtros e página da lista de vagas. Ficam no endereço: `/vagas?busca=&pagina=&contrato=&nivel=&uf=&salario=`. */
export interface FiltrosDasVagas {
  busca: string
  contrato: ContratoDaVaga | 'todos'
  nivel: NivelDaVaga | 'todos'
  uf: string
  soComSalario: boolean
  pagina: number
}
