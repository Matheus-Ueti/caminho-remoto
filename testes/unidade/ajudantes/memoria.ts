import { memoria } from '@/dados-mock/memoriaDoServidor'

/**
 * Esvazia a memória do servidor (afiliados, links, cliques, vendas e comissões) entre os testes.
 * O site só lê essa memória pelos serviços; o teste mexe direto nela apenas para começar do zero.
 */
export function limparMemoria(): void {
  for (const lista of Object.values(memoria)) lista.length = 0
}

export { memoria }
