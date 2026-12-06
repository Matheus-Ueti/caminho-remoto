export type Escolaridade =
  | 'fundamental'
  | 'medio-cursando'
  | 'medio-completo'
  | 'tecnico'
  | 'superior-cursando'
  | 'superior-completo'

export interface DadosPessoais {
  nomeCompleto: string
  apelido: string
  /** dd/mm/aaaa */
  nascimento: string
  telefone: string
  escolaridade: Escolaridade | ''
}

export interface Endereco {
  cep: string
  rua: string
  numero: string
  complemento: string
  bairro: string
  cidade: string
  estado: string
}

export interface Perfil {
  dados: DadosPessoais
  endereco: Endereco
  /** Endereço da foto, quando houver. */
  foto?: string
}

export interface ItemDoPerfil {
  rotulo: string
  feito: boolean
  /** Onde completar o item, quando ele falta. */
  endereco?: string
}

export interface PerfilCompleto {
  porcentagem: number
  itens: ItemDoPerfil[]
}
