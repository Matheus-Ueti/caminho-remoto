import { describe, expect, it, vi } from 'vitest'
import {
  buscarPrimeirasVagas,
  buscarVagaPorId,
  buscarVagas,
  VALIDADE_DA_LISTA_DE_VAGAS_EM_SEGUNDOS,
} from '@/servicos/vagas'
import { criarVaga, criarVagas } from '../ajudantes/vaga'

// Fora de uma página do Next não há requisição: o `connection()` vira uma promessa resolvida.
vi.mock('next/server', () => ({ connection: vi.fn(async () => undefined) }))

// As vagas vêm da API pelo `fetch`. Aqui o `fetch` é trocado por respostas prontas.
function simularApi(resposta: Response | Error) {
  const fetchFalso = vi.fn(async (_endereco: string, _opcoes?: RequestInit) => {
    if (resposta instanceof Error) throw resposta
    return resposta
  })
  vi.stubGlobal('fetch', fetchFalso)
  return fetchFalso
}

function respostaJson(corpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('buscarVagas', () => {
  it('devolve as vagas encontradas', async () => {
    const vagas = criarVagas(2)
    simularApi(respostaJson(vagas))
    expect(await buscarVagas()).toEqual({ situacao: 'encontradas', vagas })
  })

  it('pede o catálogo inteiro e deixa o Next guardar a última lista', async () => {
    const fetchFalso = simularApi(respostaJson([criarVaga()]))
    await buscarVagas('dados & análise')
    expect(fetchFalso).toHaveBeenCalledWith(
      'http://localhost:8080/vagas',
      expect.objectContaining({
        cache: 'force-cache',
        next: { revalidate: VALIDADE_DA_LISTA_DE_VAGAS_EM_SEGUNDOS },
        signal: expect.any(AbortSignal),
      }),
    )
  })

  it('filtra pelo título como a API: contém o texto, sem diferenciar maiúsculas', async () => {
    const vagas = [
      criarVaga({ id: 'jooble-1', titulo: 'Analista de Dados Júnior' }),
      criarVaga({ id: 'jooble-2', titulo: 'Atendente de suporte', resumo: 'Trabalho com dados' }),
      criarVaga({ id: 'jooble-3', titulo: 'CIENTISTA DE DADOS' }),
    ]
    simularApi(respostaJson(vagas))
    const resultado = await buscarVagas('dados')
    expect(resultado.situacao).toBe('encontradas')
    if (resultado.situacao !== 'encontradas') return
    expect(resultado.vagas.map((vaga) => vaga.id)).toEqual(['jooble-1', 'jooble-3'])
  })

  it('separa "nenhum resultado" de "fora do ar"', async () => {
    simularApi(respostaJson([]))
    expect(await buscarVagas('piloto')).toEqual({ situacao: 'nenhum-resultado' })

    simularApi(respostaJson({ erro: 'falhou' }, 500))
    expect(await buscarVagas()).toEqual({ situacao: 'fora-do-ar' })

    simularApi(new TypeError('fetch failed'))
    expect(await buscarVagas()).toEqual({ situacao: 'fora-do-ar' })
  })
})

describe('buscarPrimeirasVagas', () => {
  it('devolve as primeiras, sem a vaga que já está na tela', async () => {
    simularApi(respostaJson(criarVagas(5)))
    const resultado = await buscarPrimeirasVagas(3, 'jooble-2')
    expect(resultado.situacao).toBe('encontradas')
    if (resultado.situacao !== 'encontradas') return
    expect(resultado.vagas.map((vaga) => vaga.id)).toEqual(['jooble-1', 'jooble-3', 'jooble-4'])
  })

  it('sem outra vaga para mostrar, é "nenhum resultado"', async () => {
    simularApi(respostaJson(criarVagas(1)))
    expect(await buscarPrimeirasVagas(3, 'jooble-1')).toEqual({ situacao: 'nenhum-resultado' })
  })
})

describe('buscarVagaPorId', () => {
  it('acha a vaga no catálogo guardado', async () => {
    const vaga = criarVaga({ id: 'jooble--501' })
    const fetchFalso = simularApi(respostaJson([criarVaga({ id: 'jooble-1' }), vaga]))
    expect(await buscarVagaPorId('jooble--501')).toEqual({ situacao: 'encontrada', vaga })
    expect(fetchFalso.mock.calls[0]?.[0]).toBe('http://localhost:8080/vagas')
  })

  it('fora do catálogo quer dizer que a vaga saiu dele', async () => {
    simularApi(respostaJson(criarVagas(3)))
    expect(await buscarVagaPorId('jooble-9999')).toEqual({ situacao: 'removida' })
  })

  it('erros e falta de resposta são "fora do ar"', async () => {
    simularApi(respostaJson({}, 503))
    expect(await buscarVagaPorId('jooble-1')).toEqual({ situacao: 'fora-do-ar' })

    simularApi(new DOMException('tempo esgotado', 'TimeoutError'))
    expect(await buscarVagaPorId('jooble-1')).toEqual({ situacao: 'fora-do-ar' })
  })
})
