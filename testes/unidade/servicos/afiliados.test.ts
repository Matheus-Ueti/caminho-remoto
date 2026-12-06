import { cookies } from 'next/headers'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  aprovarComissao,
  buscarAfiliadoDoNavegador,
  buscarLinkDoAfiliado,
  buscarResumoDoAfiliado,
  cadastrarAfiliado,
  gerarLink,
  montarDestinoDoLink,
  montarLinkCurto,
  registrarClique,
  registrarComissaoDaVenda,
} from '@/servicos/afiliados'
import { limparMemoria, memoria } from '../ajudantes/memoria'
import { criarCookiesFalsos } from '../ajudantes/next'

vi.mock('next/headers', () => ({ cookies: vi.fn() }))

type Cookies = Awaited<ReturnType<typeof cookies>>

function usarCookies(iniciais: Record<string, string> = {}) {
  const falsos = criarCookiesFalsos(iniciais)
  vi.mocked(cookies).mockResolvedValue(falsos as unknown as Cookies)
  return falsos
}

const ATENDIMENTO = 'atendimento-ao-cliente-remoto' // R$ 197
const DADOS = 'dados-para-iniciantes' // R$ 297

function venda(cursoSlug: string, valor: number, codigoDoLink?: string) {
  const nova = {
    id: crypto.randomUUID(),
    cursoSlug,
    valor,
    codigoDoLink,
    criadaEm: '2026-12-06T15:00:00Z',
  }
  memoria.vendas.push(nova)
  return nova
}

beforeEach(() => {
  limparMemoria()
  usarCookies()
})

describe('cadastro do afiliado', () => {
  it('cria o afiliado e grava o cookie que o reconhece por 1 ano, sem acesso por JavaScript', async () => {
    const falsos = usarCookies()
    const afiliado = await cadastrarAfiliado('Ana Teste', 'ana@example.com')

    expect(memoria.afiliados).toEqual([afiliado])
    expect(falsos.gravados).toEqual([
      {
        nome: 'afiliado_id',
        valor: afiliado.id,
        opcoes: { maxAge: 365 * 24 * 60 * 60, httpOnly: true, sameSite: 'lax', path: '/' },
      },
    ])
  })

  it('reconhece o afiliado pelo cookie, e ninguém sem ele', async () => {
    const afiliado = await cadastrarAfiliado('Ana Teste', 'ana@example.com')

    usarCookies({ afiliado_id: afiliado.id })
    expect(await buscarAfiliadoDoNavegador()).toEqual(afiliado)

    usarCookies()
    expect(await buscarAfiliadoDoNavegador()).toBeUndefined()

    usarCookies({ afiliado_id: 'id-que-nao-existe' })
    expect(await buscarAfiliadoDoNavegador()).toBeUndefined()
  })
})

describe('links curtos', () => {
  it('gera códigos de 6 caracteres fáceis de ditar, sem 0, o, 1, i nem l', () => {
    const codigos = Array.from(
      { length: 50 },
      () => gerarLink('a1', ATENDIMENTO, 'youtube_shorts').codigo,
    )
    for (const codigo of codigos) expect(codigo).toMatch(/^[a-hjkmnp-z2-9]{6}$/)
    expect(new Set(codigos).size).toBe(codigos.length)
  })

  it('monta o link curto com o endereço do site', () => {
    expect(montarLinkCurto('k7p2xa')).toBe('http://localhost:3000/s/k7p2xa')
  })

  it('leva ao curso com os parâmetros UTM, e o vídeo quando informado', () => {
    const semVideo = {
      codigo: 'k7p2xa',
      afiliadoId: 'a1',
      cursoSlug: DADOS,
      origem: 'instagram' as const,
    }
    expect(montarDestinoDoLink(semVideo)).toBe(
      '/cursos/dados-para-iniciantes?utm_source=instagram&utm_medium=afiliado&utm_campaign=k7p2xa',
    )
    expect(
      montarDestinoDoLink({ ...semVideo, origem: 'youtube_shorts', idDoVideo: 'a1B2c3' }),
    ).toBe(
      '/cursos/dados-para-iniciantes?utm_source=youtube_shorts&utm_medium=afiliado&utm_campaign=k7p2xa&utm_content=a1B2c3',
    )
  })

  it('não mostra o link de outra pessoa', () => {
    const link = gerarLink('dono', ATENDIMENTO, 'whatsapp')
    expect(buscarLinkDoAfiliado('dono', link.codigo)).toEqual(link)
    expect(buscarLinkDoAfiliado('outra-pessoa', link.codigo)).toBeUndefined()
  })

  it('conta o clique de um código que existe, e só dele', () => {
    const link = gerarLink('a1', ATENDIMENTO, 'outro')
    expect(registrarClique(link.codigo)).toEqual(link)
    expect(registrarClique('nao-existe')).toBeUndefined()
    expect(memoria.cliques).toHaveLength(1)
    expect(memoria.cliques[0]?.codigoDoLink).toBe(link.codigo)
  })
})

describe('comissões', () => {
  it('gera 30% de comissão pendente quando o link é do mesmo curso comprado', () => {
    const link = gerarLink('a1', ATENDIMENTO, 'youtube_shorts')
    const nova = venda(ATENDIMENTO, 197, link.codigo)
    registrarComissaoDaVenda(nova)
    expect(memoria.comissoes).toEqual([
      { vendaId: nova.id, afiliadoId: 'a1', valor: 59.1, status: 'pendente' },
    ])
  })

  it('não gera comissão para outro curso, nem para venda sem link', () => {
    const link = gerarLink('a1', ATENDIMENTO, 'youtube_shorts')
    registrarComissaoDaVenda(venda(DADOS, 297, link.codigo))
    registrarComissaoDaVenda(venda(DADOS, 297))
    expect(memoria.comissoes).toEqual([])
  })

  it('aprova só a comissão do próprio afiliado', () => {
    const link = gerarLink('a1', ATENDIMENTO, 'youtube_shorts')
    const nova = venda(ATENDIMENTO, 197, link.codigo)
    registrarComissaoDaVenda(nova)

    aprovarComissao('outra-pessoa', nova.id)
    expect(memoria.comissoes[0]?.status).toBe('pendente')

    aprovarComissao('a1', nova.id)
    expect(memoria.comissoes[0]?.status).toBe('aprovada')
  })
})

describe('buscarResumoDoAfiliado', () => {
  it('soma cliques, vendas e comissões de cada link, do mais novo para o mais antigo', async () => {
    const afiliado = { id: 'a1', nome: 'Ana', email: 'ana@example.com' }
    const primeiro = gerarLink('a1', ATENDIMENTO, 'youtube_shorts')
    const segundo = gerarLink('a1', DADOS, 'instagram')
    gerarLink('outra-pessoa', DADOS, 'whatsapp')

    registrarClique(primeiro.codigo)
    registrarClique(primeiro.codigo)
    registrarClique(segundo.codigo)

    const vendaAprovada = venda(ATENDIMENTO, 197, primeiro.codigo)
    registrarComissaoDaVenda(vendaAprovada)
    aprovarComissao('a1', vendaAprovada.id)
    registrarComissaoDaVenda(venda(DADOS, 297, segundo.codigo))
    // Venda de outro curso pelo link do primeiro: conta como venda do link, sem comissão.
    registrarComissaoDaVenda(venda(DADOS, 297, primeiro.codigo))

    const resumo = await buscarResumoDoAfiliado(afiliado)

    expect(resumo).toMatchObject({ cliques: 3, vendas: 3, comissaoAprovada: 59.1 })
    expect(resumo.comissaoPendente).toBeCloseTo(89.1)
    expect(resumo.links.map((item) => [item.link.codigo, item.cliques, item.vendas])).toEqual([
      [segundo.codigo, 1, 1],
      [primeiro.codigo, 2, 2],
    ])
    expect(resumo.links[1]?.tituloDoCurso).toBe('Atendimento ao Cliente Remoto')
    expect(resumo.comissoes).toHaveLength(2)
  })
})
