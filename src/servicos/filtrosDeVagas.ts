// Filtros e páginas da lista de vagas. Rodam no front, em cima da lista que a API devolve inteira
// (a API só filtra pelo título). Busca, filtros e página ficam no endereço da página.
// DECISÃO EM ABERTO: aceitar a detecção de contrato e nível por palavras do anúncio (pode errar ou faltar).
// DECISÃO EM ABERTO: aceitar o estado tirado do campo `local`, com "Brasil" valendo para todos.
import { SIGLAS_DOS_ESTADOS } from '@/configuracao/estados'
import type { ContratoDaVaga, FiltrosDasVagas, NivelDaVaga, Vaga } from '@/tipos/vaga'
import { normalizar } from '@/utilitarios/texto'

export const VAGAS_POR_PAGINA = 20

export const CONTRATOS: ContratoDaVaga[] = ['CLT', 'PJ']

export const NIVEIS: NivelDaVaga[] = ['Estágio', 'Júnior', 'Pleno']

export const UFS = SIGLAS_DOS_ESTADOS

export const SUGESTOES_DE_BUSCA = ['atendimento', 'administrativo', 'dados', 'suporte', 'vendas']

export const FILTROS_INICIAIS: FiltrosDasVagas = {
  busca: '',
  contrato: 'todos',
  nivel: 'todos',
  uf: 'todos',
  soComSalario: false,
  pagina: 1,
}

// Os textos são comparados sem acento e em minúsculas, com palavras inteiras ("pj" não acha "pjota").
const PADROES_DOS_CONTRATOS: Record<ContratoDaVaga, RegExp> = {
  CLT: /\bclt\b/,
  PJ: /\bpj\b/,
}

const PADROES_DOS_NIVEIS: Record<NivelDaVaga, RegExp> = {
  Estágio: /\bestagi(o|ario|aria)s?\b/,
  Júnior: /\b(junior|jr)\b/,
  Pleno: /\bpleno\b/,
}

// "São Paulo, SP", "Recife - PE" ou "Curitiba/PR": a sigla vem no fim.
const UF_NO_FIM_DO_LOCAL = /(?:^|[,\-–/]\s*)([a-z]{2})\s*$/i

// Procura primeiro no título e depois no resumo do anúncio.
function acharNoAnuncio<T extends string>(
  vaga: Vaga,
  opcoes: T[],
  padroes: Record<T, RegExp>,
): T | undefined {
  for (const texto of [vaga.titulo, vaga.resumo]) {
    const normalizado = normalizar(texto)
    const achado = opcoes.find((opcao) => padroes[opcao].test(normalizado))
    if (achado) return achado
  }
  return undefined
}

export function detectarContrato(vaga: Vaga): ContratoDaVaga | undefined {
  return acharNoAnuncio(vaga, CONTRATOS, PADROES_DOS_CONTRATOS)
}

export function detectarNivel(vaga: Vaga): NivelDaVaga | undefined {
  return acharNoAnuncio(vaga, NIVEIS, PADROES_DOS_NIVEIS)
}

/** Sigla do estado, ou `undefined` quando a vaga vale para o Brasil todo. */
export function detectarUf(vaga: Vaga): string | undefined {
  const sigla = UF_NO_FIM_DO_LOCAL.exec(vaga.local.trim())?.[1]?.toUpperCase()
  return sigla && UFS.includes(sigla) ? sigla : undefined
}

export function temSalario(vaga: Vaga): boolean {
  return vaga.salario.trim() !== ''
}

export function filtrarVagas(vagas: Vaga[], filtros: FiltrosDasVagas): Vaga[] {
  return vagas.filter((vaga) => {
    if (filtros.contrato !== 'todos' && detectarContrato(vaga) !== filtros.contrato) return false
    if (filtros.nivel !== 'todos' && detectarNivel(vaga) !== filtros.nivel) return false
    if (filtros.uf !== 'todos') {
      const uf = detectarUf(vaga)
      // Vaga sem estado vale para o Brasil todo e aparece em qualquer estado.
      if (uf && uf !== filtros.uf) return false
    }
    if (filtros.soComSalario && !temSalario(vaga)) return false
    return true
  })
}

export interface PaginaDeVagas {
  vagas: Vaga[]
  pagina: number
  totalDePaginas: number
  total: number
  /** Posição da primeira e da última vaga da página, para o texto "Mostrando 1 a 20 de 24". */
  primeira: number
  ultima: number
}

/** Uma página fora do limite vira a primeira ou a última. */
export function paginar(vagas: Vaga[], paginaPedida: number): PaginaDeVagas {
  const total = vagas.length
  const totalDePaginas = Math.max(1, Math.ceil(total / VAGAS_POR_PAGINA))
  const pagina = Math.min(Math.max(1, paginaPedida), totalDePaginas)
  const inicio = (pagina - 1) * VAGAS_POR_PAGINA
  const vagasDaPagina = vagas.slice(inicio, inicio + VAGAS_POR_PAGINA)
  return {
    vagas: vagasDaPagina,
    pagina,
    totalDePaginas,
    total,
    primeira: inicio + 1,
    ultima: inicio + vagasDaPagina.length,
  }
}

type ParametrosDoEndereco = Record<string, string | string[] | undefined>

function lerParametro(parametros: ParametrosDoEndereco, nome: string): string {
  const valor = parametros[nome]
  return (Array.isArray(valor) ? valor[0] : valor)?.trim() ?? ''
}

/** Lê busca, filtros e página do endereço. Valores desconhecidos viram "todos". */
export function lerFiltros(parametros: ParametrosDoEndereco): FiltrosDasVagas {
  const contrato = lerParametro(parametros, 'contrato').toUpperCase()
  const nivel = normalizar(lerParametro(parametros, 'nivel'))
  const uf = lerParametro(parametros, 'uf').toUpperCase()
  const pagina = Number.parseInt(lerParametro(parametros, 'pagina'), 10)

  return {
    busca: lerParametro(parametros, 'busca'),
    contrato: CONTRATOS.find((opcao) => opcao === contrato) ?? 'todos',
    nivel: NIVEIS.find((opcao) => normalizar(opcao) === nivel) ?? 'todos',
    uf: UFS.includes(uf) ? uf : 'todos',
    soComSalario: lerParametro(parametros, 'salario') === '1',
    pagina: Number.isFinite(pagina) ? pagina : 1,
  }
}

/** Monta o endereço da lista com os filtros. Ex.: /vagas?busca=dados&contrato=CLT&uf=SP&salario=1 */
export function montarEnderecoDasVagas(filtros: FiltrosDasVagas): string {
  const parametros = new URLSearchParams()
  if (filtros.busca) parametros.set('busca', filtros.busca)
  if (filtros.contrato !== 'todos') parametros.set('contrato', filtros.contrato)
  if (filtros.nivel !== 'todos') parametros.set('nivel', normalizar(filtros.nivel))
  if (filtros.uf !== 'todos') parametros.set('uf', filtros.uf)
  if (filtros.soComSalario) parametros.set('salario', '1')
  if (filtros.pagina > 1) parametros.set('pagina', String(filtros.pagina))
  const texto = parametros.toString()
  return texto ? `/vagas?${texto}` : '/vagas'
}

export interface FiltroAtivo {
  rotulo: string
  enderecoSemEle: string
}

/** Cada filtro em uso, com o endereço da lista sem ele (para o botão de remover). */
export function listarFiltrosAtivos(filtros: FiltrosDasVagas): FiltroAtivo[] {
  const base = { ...filtros, pagina: 1 }
  const ativos: FiltroAtivo[] = []
  if (filtros.busca) {
    ativos.push({
      rotulo: `Título: ${filtros.busca}`,
      enderecoSemEle: montarEnderecoDasVagas({ ...base, busca: '' }),
    })
  }
  if (filtros.contrato !== 'todos') {
    ativos.push({
      rotulo: filtros.contrato,
      enderecoSemEle: montarEnderecoDasVagas({ ...base, contrato: 'todos' }),
    })
  }
  if (filtros.nivel !== 'todos') {
    ativos.push({
      rotulo: filtros.nivel,
      enderecoSemEle: montarEnderecoDasVagas({ ...base, nivel: 'todos' }),
    })
  }
  if (filtros.uf !== 'todos') {
    ativos.push({
      rotulo: filtros.uf,
      enderecoSemEle: montarEnderecoDasVagas({ ...base, uf: 'todos' }),
    })
  }
  if (filtros.soComSalario) {
    ativos.push({
      rotulo: 'Com salário',
      enderecoSemEle: montarEnderecoDasVagas({ ...base, soComSalario: false }),
    })
  }
  return ativos
}

/** Quantos filtros estão em uso, sem contar a busca (aparece no botão "Filtros" do celular). */
export function contarFiltrosAtivos(filtros: FiltrosDasVagas): number {
  return [
    filtros.contrato !== 'todos',
    filtros.nivel !== 'todos',
    filtros.uf !== 'todos',
    filtros.soComSalario,
  ].filter(Boolean).length
}

/** Endereço que limpa os filtros e mantém a busca. */
export function enderecoSemFiltros(filtros: FiltrosDasVagas): string {
  return montarEnderecoDasVagas({ ...FILTROS_INICIAIS, busca: filtros.busca })
}
