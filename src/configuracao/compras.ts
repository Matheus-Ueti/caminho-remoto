// DECISÃO EM ABERTO: meio de pagamento. Na compra de demonstração, a forma é só uma escolha:
// nenhum dado de cartão é pedido, porque alguém poderia digitar dados reais.
export type FormaDePagamento = 'pix' | 'cartao'

export const FORMAS_DE_PAGAMENTO: Record<FormaDePagamento, string> = {
  pix: 'Pix',
  cartao: 'Cartão',
}

export function ehFormaDePagamento(valor: string): valor is FormaDePagamento {
  return valor in FORMAS_DE_PAGAMENTO
}
