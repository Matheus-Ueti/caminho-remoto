// Peças do Next que só existem dentro de um pedido de verdade (cookies, redirect) e aqui são simuladas.

interface OpcoesDoCookie {
  maxAge?: number
  httpOnly?: boolean
  sameSite?: string
  path?: string
}

export interface CookieGravado {
  nome: string
  valor: string
  opcoes?: OpcoesDoCookie
}

/** Imita o `cookies()` de next/headers: lê os cookies iniciais e guarda o que for gravado. */
export function criarCookiesFalsos(iniciais: Record<string, string> = {}) {
  const valores = new Map(Object.entries(iniciais))
  const gravados: CookieGravado[] = []
  return {
    get(nome: string) {
      const valor = valores.get(nome)
      return valor === undefined ? undefined : { name: nome, value: valor }
    },
    set(nome: string, valor: string, opcoes?: OpcoesDoCookie) {
      valores.set(nome, valor)
      gravados.push({ nome, valor, opcoes })
    },
    gravados,
  }
}

/** O `redirect()` do Next interrompe a ação lançando um erro. O simulado faz o mesmo, guardando o destino. */
export class Redirecionamento extends Error {
  constructor(readonly destino: string) {
    super(`Redirecionou para ${destino}`)
  }
}

export function redirecionar(destino: string): never {
  throw new Redirecionamento(destino)
}

/** Roda a ação e devolve para onde ela redirecionou. Falha se ela não redirecionar. */
export async function destinoDoRedirecionamento(acao: () => Promise<unknown>): Promise<string> {
  try {
    await acao()
  } catch (erro) {
    if (erro instanceof Redirecionamento) return erro.destino
    throw erro
  }
  throw new Error('A ação terminou sem redirecionar.')
}
