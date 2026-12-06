export interface NivelDePontos {
  numero: number
  nome: string
  pontosMinimos: number
}

export type IconeDaConquista = 'casa' | 'estrela' | 'arquivo' | 'pessoa' | 'medalha' | 'relogio'

export interface Conquista {
  titulo: string
  icone: IconeDaConquista
  conquistada: boolean
  /** Data (conquistada) ou o que falta (bloqueada). */
  detalhe: string
  cor: 'azul' | 'mostarda' | 'salvia'
}

export interface RegraDePontos {
  acao: string
  pontos: number
}

export interface RegistroDePontos {
  /** AAAA-MM-DD */
  data: string
  descricao: string
  pontos: number
}

export interface Pontos {
  total: number
  /** Pontos que cada certificado dá. */
  pontosPorCertificado: number
  niveis: NivelDePontos[]
  conquistas: Conquista[]
  regras: RegraDePontos[]
  historico: RegistroDePontos[]
}

/** O que a tela precisa saber do nível: em qual a pessoa está e quanto falta para o próximo. */
export interface SituacaoDoNivel {
  atual: NivelDePontos
  proximo?: NivelDePontos
  faltam: number
}
