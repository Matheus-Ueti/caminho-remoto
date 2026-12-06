// MOCK: compra de demonstração, sem pagamento. A venda fica na memória do servidor do front.
// DECISÃO EM ABERTO: meio de pagamento.
// DECISÃO EM ABERTO: a compra ainda não cria matrícula e os dados digitados não são guardados (seção 7 do contexto).
import { cookies } from 'next/headers'
import { COOKIE_DE_ATRIBUICAO } from '@/configuracao/afiliados'
import { memoria } from '@/dados-mock/memoriaDoServidor'
import { registrarComissaoDaVenda } from '@/servicos/afiliados'
import { buscarCursoPorSlug } from '@/servicos/cursos'

/**
 * Registra a venda com o preço do curso e, se houver, o link de afiliado guardado no cookie.
 * O último link clicado leva a venda. Devolve `false` quando o curso não existe.
 */
export async function registrarCompraDeDemonstracao(cursoSlug: string): Promise<boolean> {
  const curso = await buscarCursoPorSlug(cursoSlug)
  if (!curso) return false

  const venda = {
    id: crypto.randomUUID(),
    cursoSlug,
    valor: curso.preco,
    codigoDoLink: (await cookies()).get(COOKIE_DE_ATRIBUICAO)?.value,
    criadaEm: new Date().toISOString(),
  }
  memoria.vendas.push(venda)
  registrarComissaoDaVenda(venda)
  return true
}
