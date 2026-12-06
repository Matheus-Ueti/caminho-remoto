export type OrigemDaDivulgacao = 'youtube_shorts' | 'instagram' | 'whatsapp' | 'outro'

/** "paga" ainda não é usado. */
export type StatusDaComissao = 'pendente' | 'aprovada' | 'paga'

export interface Afiliado {
  id: string
  nome: string
  email: string
}

export interface LinkDeAfiliado {
  /** O link curto fica `/s/[codigo]`. */
  codigo: string
  afiliadoId: string
  cursoSlug: string
  origem: OrigemDaDivulgacao
  idDoVideo?: string
}

export interface Clique {
  codigoDoLink: string
  criadoEm: string
}

/** Venda simulada: ainda não existe pagamento de verdade. */
export interface Venda {
  id: string
  cursoSlug: string
  valor: number
  /** Vazio quando a venda não veio de afiliado. */
  codigoDoLink?: string
  criadaEm: string
}

export interface Comissao {
  vendaId: string
  afiliadoId: string
  valor: number
  status: StatusDaComissao
}

export interface ResultadoDoLink {
  link: LinkDeAfiliado
  tituloDoCurso: string
  linkCurto: string
  cliques: number
  vendas: number
}

export interface ComissaoDetalhada {
  comissao: Comissao
  tituloDoCurso: string
  criadaEm: string
}

export interface ResumoDoAfiliado {
  afiliado: Afiliado
  cliques: number
  vendas: number
  comissaoPendente: number
  comissaoAprovada: number
  links: ResultadoDoLink[]
  comissoes: ComissaoDetalhada[]
}

/** Modelo de texto do kit para Shorts. */
export interface ModeloDoKit {
  tipo: 'Título' | 'Descrição' | 'Comentário fixado' | 'Hashtags'
  texto: string
}
