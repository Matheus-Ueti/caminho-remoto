// Regras do programa de afiliados num lugar só, para mudar sem mexer no resto do código.
import type { OrigemDaDivulgacao } from '@/tipos/afiliado'

// DECISÃO EM ABERTO: percentuais, prazo de atribuição e regras de saque. Todos os valores são de exemplo.
export const PERCENTUAL_DO_AFILIADO = 30

// DECISÃO EM ABERTO: a taxa da plataforma só aparece no texto e não entra em nenhum cálculo.
export const PERCENTUAL_DA_PLATAFORMA = 10

export const DIAS_DE_ATRIBUICAO = 30

export const TAMANHO_DO_CODIGO_DO_LINK = 6

export const COOKIE_DO_AFILIADO = 'afiliado_id'
export const DIAS_DO_COOKIE_DO_AFILIADO = 365

export const COOKIE_DE_ATRIBUICAO = 'link_de_afiliado'

export const NOMES_DAS_ORIGENS: Record<OrigemDaDivulgacao, string> = {
  youtube_shorts: 'YouTube Shorts',
  instagram: 'Instagram',
  whatsapp: 'WhatsApp',
  outro: 'Outro',
}

export const ORIGENS: OrigemDaDivulgacao[] = ['youtube_shorts', 'instagram', 'whatsapp', 'outro']
