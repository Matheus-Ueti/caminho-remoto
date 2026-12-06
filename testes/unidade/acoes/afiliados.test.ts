import { cookies } from 'next/headers'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  aprovarComissaoDeTeste,
  cadastrarAfiliadoPeloFormulario,
  gerarLinkPeloFormulario,
} from '@/acoes/afiliados'
import { FORMULARIO_VAZIO } from '@/tipos/formulario'
import { limparMemoria, memoria } from '../ajudantes/memoria'
import { criarCookiesFalsos, destinoDoRedirecionamento } from '../ajudantes/next'

vi.mock('next/headers', () => ({ cookies: vi.fn() }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('next/navigation', async () => {
  const { redirecionar } = await import('../ajudantes/next')
  return { redirect: redirecionar }
})

function usarCookies(iniciais: Record<string, string> = {}) {
  const falsos = criarCookiesFalsos(iniciais)
  vi.mocked(cookies).mockResolvedValue(falsos as unknown as Awaited<ReturnType<typeof cookies>>)
  return falsos
}

function formulario(campos: Record<string, string>): FormData {
  const dados = new FormData()
  for (const [nome, valor] of Object.entries(campos)) dados.set(nome, valor)
  return dados
}

function cadastrarAfiliadoDeTeste(): string {
  const afiliado = { id: 'afiliado-1', nome: 'Ana Teste', email: 'ana@example.com' }
  memoria.afiliados.push(afiliado)
  usarCookies({ afiliado_id: afiliado.id })
  return afiliado.id
}

beforeEach(() => {
  limparMemoria()
  usarCookies()
})

describe('cadastrarAfiliadoPeloFormulario', () => {
  it('devolve os erros por campo e o que foi digitado, sem cadastrar', async () => {
    const estado = await cadastrarAfiliadoPeloFormulario(
      FORMULARIO_VAZIO,
      formulario({ nome: ' A ', email: 'ana@' }),
    )
    expect(estado).toEqual({
      erros: { nome: 'Digite seu nome.', email: 'Digite um e-mail válido, como nome@email.com.' },
      valores: { nome: 'A', email: 'ana@' },
    })
    expect(memoria.afiliados).toEqual([])
  })

  it('com os dados certos, cadastra e leva ao painel', async () => {
    const destino = await destinoDoRedirecionamento(() =>
      cadastrarAfiliadoPeloFormulario(
        FORMULARIO_VAZIO,
        formulario({ nome: 'Ana Teste', email: 'ana@example.com' }),
      ),
    )
    expect(destino).toBe('/afiliado/painel')
    expect(memoria.afiliados).toMatchObject([{ nome: 'Ana Teste', email: 'ana@example.com' }])
  })
})

describe('gerarLinkPeloFormulario', () => {
  it('sem cadastro de afiliado, leva ao cadastro', async () => {
    const destino = await destinoDoRedirecionamento(() =>
      gerarLinkPeloFormulario(FORMULARIO_VAZIO, formulario({ curso: 'dados-para-iniciantes' })),
    )
    expect(destino).toBe('/afiliado/cadastro')
  })

  it('confere curso, origem e código do Short', async () => {
    cadastrarAfiliadoDeTeste()
    const estado = await gerarLinkPeloFormulario(
      FORMULARIO_VAZIO,
      formulario({ curso: 'nao-existe', origem: 'tiktok', video: 'https://youtube.com/shorts/x' }),
    )
    expect(estado.erros).toEqual({
      curso: 'Escolha o curso que você vai divulgar.',
      origem: 'Escolha onde você vai divulgar o link.',
      video: 'Digite só o código do Short, o que vem depois de /shorts/ no endereço.',
    })
    expect(memoria.links).toEqual([])
  })

  it('gera o link e mostra a página com o código novo', async () => {
    const afiliadoId = cadastrarAfiliadoDeTeste()
    const destino = await destinoDoRedirecionamento(() =>
      gerarLinkPeloFormulario(
        FORMULARIO_VAZIO,
        formulario({ curso: 'dados-para-iniciantes', origem: 'youtube_shorts', video: 'a1B2c3' }),
      ),
    )
    const link = memoria.links[0]
    expect(link).toMatchObject({
      afiliadoId,
      cursoSlug: 'dados-para-iniciantes',
      origem: 'youtube_shorts',
      idDoVideo: 'a1B2c3',
    })
    expect(destino).toBe(`/afiliado/novo-link?codigo=${link?.codigo}`)
  })

  it('o código do Short é opcional', async () => {
    cadastrarAfiliadoDeTeste()
    await destinoDoRedirecionamento(() =>
      gerarLinkPeloFormulario(
        FORMULARIO_VAZIO,
        formulario({ curso: 'dados-para-iniciantes', origem: 'whatsapp', video: '' }),
      ),
    )
    expect(memoria.links[0]?.idDoVideo).toBeUndefined()
  })
})

describe('aprovarComissaoDeTeste', () => {
  it('aprova a comissão do afiliado deste navegador', async () => {
    const afiliadoId = cadastrarAfiliadoDeTeste()
    memoria.comissoes.push({ vendaId: 'v1', afiliadoId, valor: 59.1, status: 'pendente' })
    await aprovarComissaoDeTeste('v1')
    expect(memoria.comissoes[0]?.status).toBe('aprovada')
  })
})
