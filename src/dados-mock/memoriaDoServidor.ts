// MOCK: afiliados, links, cliques, vendas e comissões ficam na memória do servidor do front.
// Tudo some quando o servidor reinicia. Depende de mudança na API: guardar em banco.
// Só `servicos/afiliados.ts` e `servicos/compras.ts` usam este arquivo.
import type { Afiliado, Clique, Comissao, LinkDeAfiliado, Venda } from '@/tipos/afiliado'

interface MemoriaDoServidor {
  afiliados: Afiliado[]
  links: LinkDeAfiliado[]
  cliques: Clique[]
  vendas: Venda[]
  comissoes: Comissao[]
}

// Fica no `globalThis` porque, em desenvolvimento, o Next recarrega os arquivos e as listas seriam zeradas.
const escopoGlobal = globalThis as typeof globalThis & {
  memoriaDoCaminhoRemoto?: MemoriaDoServidor
}

escopoGlobal.memoriaDoCaminhoRemoto ??= {
  afiliados: [],
  links: [],
  cliques: [],
  vendas: [],
  comissoes: [],
}

export const memoria: MemoriaDoServidor = escopoGlobal.memoriaDoCaminhoRemoto
