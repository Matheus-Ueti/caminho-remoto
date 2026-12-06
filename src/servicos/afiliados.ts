// Programa de afiliados. As telas, as ações e o link curto só falam com estas funções.
// Roda no servidor do front (usa cookies httpOnly).
// MOCK: os dados ficam na memória do servidor (dados-mock/memoriaDoServidor.ts) e somem quando ele reinicia.
// DECISÃO EM ABERTO: afiliado reconhecido pelo login (como no design) em vez do cookie. Depende de mudança na API.
import { cookies } from 'next/headers'
import {
  COOKIE_DO_AFILIADO,
  DIAS_DO_COOKIE_DO_AFILIADO,
  PERCENTUAL_DO_AFILIADO,
  TAMANHO_DO_CODIGO_DO_LINK,
} from '@/configuracao/afiliados'
import { ENDERECO_DO_SITE } from '@/configuracao/site'
import { modelosDoKitParaShorts } from '@/dados-mock/kitParaShorts'
import { memoria } from '@/dados-mock/memoriaDoServidor'
import { buscarCursos } from '@/servicos/cursos'
import type {
  Afiliado,
  LinkDeAfiliado,
  ModeloDoKit,
  OrigemDaDivulgacao,
  ResumoDoAfiliado,
  Venda,
} from '@/tipos/afiliado'

const UM_DIA_EM_SEGUNDOS = 24 * 60 * 60

// Sem letras e números parecidos (0 e o, 1 e l), para o código ser fácil de falar num vídeo e de digitar.
const LETRAS_DO_CODIGO = 'abcdefghjkmnpqrstuvwxyz23456789'

function sortearCodigo(): string {
  const sorteio = crypto.getRandomValues(new Uint8Array(TAMANHO_DO_CODIGO_DO_LINK))
  return Array.from(sorteio, (numero) =>
    LETRAS_DO_CODIGO.charAt(numero % LETRAS_DO_CODIGO.length),
  ).join('')
}

function criarCodigoNovo(): string {
  let codigo = sortearCodigo()
  while (buscarLink(codigo)) codigo = sortearCodigo()
  return codigo
}

/** Afiliado cadastrado neste navegador. O afiliado é reconhecido pelo cookie, não pelo login. */
export async function buscarAfiliadoDoNavegador(): Promise<Afiliado | undefined> {
  const id = (await cookies()).get(COOKIE_DO_AFILIADO)?.value
  return id ? memoria.afiliados.find((afiliado) => afiliado.id === id) : undefined
}

/** Cria o afiliado e grava o cookie que o reconhece neste navegador (1 ano, httpOnly). */
export async function cadastrarAfiliado(nome: string, email: string): Promise<Afiliado> {
  const afiliado = { id: crypto.randomUUID(), nome, email }
  memoria.afiliados.push(afiliado)
  ;(await cookies()).set(COOKIE_DO_AFILIADO, afiliado.id, {
    maxAge: DIAS_DO_COOKIE_DO_AFILIADO * UM_DIA_EM_SEGUNDOS,
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  })
  return afiliado
}

export function gerarLink(
  afiliadoId: string,
  cursoSlug: string,
  origem: OrigemDaDivulgacao,
  idDoVideo?: string,
): LinkDeAfiliado {
  const link = { codigo: criarCodigoNovo(), afiliadoId, cursoSlug, origem, idDoVideo }
  memoria.links.push(link)
  return link
}

export function buscarLink(codigo: string): LinkDeAfiliado | undefined {
  return memoria.links.find((link) => link.codigo === codigo)
}

/** Link do afiliado com esse código. Não mostra links de outra pessoa. */
export function buscarLinkDoAfiliado(
  afiliadoId: string,
  codigo: string,
): LinkDeAfiliado | undefined {
  const link = buscarLink(codigo)
  return link?.afiliadoId === afiliadoId ? link : undefined
}

/** Ex.: http://localhost:3000/s/k7p2xa */
export function montarLinkCurto(codigo: string): string {
  return `${ENDERECO_DO_SITE}/s/${codigo}`
}

/** Para onde o link curto leva: a página do curso, com os parâmetros UTM. */
export function montarDestinoDoLink(link: LinkDeAfiliado): string {
  const parametros = new URLSearchParams({
    utm_source: link.origem,
    utm_medium: 'afiliado',
    utm_campaign: link.codigo,
  })
  if (link.idDoVideo) parametros.set('utm_content', link.idDoVideo)
  return `/cursos/${link.cursoSlug}?${parametros}`
}

/**
 * Conta o clique e devolve o link, ou `undefined` se o código não existe.
 * DECISÃO EM ABERTO: todo acesso conta como clique, até recarregar a página ou robôs (seção 7 do contexto).
 */
export function registrarClique(codigo: string): LinkDeAfiliado | undefined {
  const link = buscarLink(codigo)
  if (!link) return undefined
  memoria.cliques.push({ codigoDoLink: codigo, criadoEm: new Date().toISOString() })
  return link
}

/** Gera a comissão só quando o link guardado no cookie é do mesmo curso comprado. Começa "pendente". */
export function registrarComissaoDaVenda(venda: Venda): void {
  const link = venda.codigoDoLink ? buscarLink(venda.codigoDoLink) : undefined
  if (!link || link.cursoSlug !== venda.cursoSlug) return
  memoria.comissoes.push({
    vendaId: venda.id,
    afiliadoId: link.afiliadoId,
    valor: (venda.valor * PERCENTUAL_DO_AFILIADO) / 100,
    status: 'pendente',
  })
}

/** Só para teste: sem pagamento de verdade, a aprovação é feita à mão no painel. */
export function aprovarComissao(afiliadoId: string, vendaId: string): void {
  const comissao = memoria.comissoes.find(
    (item) => item.vendaId === vendaId && item.afiliadoId === afiliadoId,
  )
  if (comissao) comissao.status = 'aprovada'
}

export async function buscarResumoDoAfiliado(afiliado: Afiliado): Promise<ResumoDoAfiliado> {
  const cursos = await buscarCursos()
  const tituloDoCurso = (slug: string): string =>
    cursos.find((curso) => curso.slug === slug)?.titulo ?? 'Curso fora do catálogo'

  // DECISÃO EM ABERTO: uma venda de outro curso feita com o cookie de um link conta como venda
  // desse link, mas não gera comissão (seção 7 do contexto).
  const links = memoria.links
    .filter((link) => link.afiliadoId === afiliado.id)
    .map((link) => ({
      link,
      tituloDoCurso: tituloDoCurso(link.cursoSlug),
      linkCurto: montarLinkCurto(link.codigo),
      cliques: memoria.cliques.filter((clique) => clique.codigoDoLink === link.codigo).length,
      vendas: memoria.vendas.filter((venda) => venda.codigoDoLink === link.codigo).length,
    }))
    .reverse()

  const comissoes = memoria.comissoes
    .filter((comissao) => comissao.afiliadoId === afiliado.id)
    .map((comissao) => {
      const venda = memoria.vendas.find((item) => item.id === comissao.vendaId)
      return {
        comissao,
        tituloDoCurso: tituloDoCurso(venda?.cursoSlug ?? ''),
        criadaEm: venda?.criadaEm ?? '',
      }
    })
    .reverse()

  const somar = (status: 'pendente' | 'aprovada'): number =>
    comissoes
      .filter((item) => item.comissao.status === status)
      .reduce((soma, item) => soma + item.comissao.valor, 0)

  return {
    afiliado,
    cliques: links.reduce((soma, item) => soma + item.cliques, 0),
    vendas: links.reduce((soma, item) => soma + item.vendas, 0),
    comissaoPendente: somar('pendente'),
    comissaoAprovada: somar('aprovada'),
    links,
    comissoes,
  }
}

export async function buscarModelosDoKit(): Promise<ModeloDoKit[]> {
  return modelosDoKitParaShorts
}
