import { describe, expect, it } from 'vitest'
import {
  contarFiltrosAtivos,
  detectarContrato,
  detectarNivel,
  detectarUf,
  enderecoSemFiltros,
  FILTROS_INICIAIS,
  filtrarVagas,
  lerFiltros,
  listarFiltrosAtivos,
  montarEnderecoDasVagas,
  paginar,
  temSalario,
  VAGAS_POR_PAGINA,
} from '@/servicos/filtrosDeVagas'
import type { FiltrosDasVagas } from '@/tipos/vaga'
import { criarVaga, criarVagas } from '../ajudantes/vaga'

function filtros(diferencas: Partial<FiltrosDasVagas>): FiltrosDasVagas {
  return { ...FILTROS_INICIAIS, ...diferencas }
}

describe('detectarContrato', () => {
  it('acha CLT ou PJ no título ou no resumo, com palavra inteira', () => {
    expect(detectarContrato(criarVaga({ titulo: 'SDR - HOME OFFICE - PJ' }))).toBe('PJ')
    expect(detectarContrato(criarVaga({ resumo: 'Contratação CLT, com benefícios.' }))).toBe('CLT')
    expect(detectarContrato(criarVaga({ resumo: 'Empresa Pjota Ltda.' }))).toBeUndefined()
  })

  it('dá preferência ao que está no título', () => {
    const vaga = criarVaga({ titulo: 'Vendedor PJ', resumo: 'Antes era CLT.' })
    expect(detectarContrato(vaga)).toBe('PJ')
  })
})

describe('detectarNivel', () => {
  it('reconhece estágio, júnior e pleno, com ou sem acento', () => {
    expect(detectarNivel(criarVaga({ titulo: 'Estagiária de RH' }))).toBe('Estágio')
    expect(detectarNivel(criarVaga({ titulo: 'Analista Jr' }))).toBe('Júnior')
    expect(detectarNivel(criarVaga({ titulo: 'Assistente Junior' }))).toBe('Júnior')
    expect(detectarNivel(criarVaga({ resumo: 'Vaga para nível pleno.' }))).toBe('Pleno')
    expect(detectarNivel(criarVaga({ titulo: 'Atendente' }))).toBeUndefined()
  })
})

describe('detectarUf', () => {
  it('pega a sigla do fim do local, em vários formatos', () => {
    expect(detectarUf(criarVaga({ local: 'São Paulo, SP' }))).toBe('SP')
    expect(detectarUf(criarVaga({ local: 'Recife - PE' }))).toBe('PE')
    expect(detectarUf(criarVaga({ local: 'Curitiba/PR' }))).toBe('PR')
  })

  it('devolve undefined para "Brasil" e para siglas que não são estados', () => {
    expect(detectarUf(criarVaga({ local: 'Brasil' }))).toBeUndefined()
    expect(detectarUf(criarVaga({ local: 'Lisboa, PT' }))).toBeUndefined()
  })
})

describe('temSalario', () => {
  it('é falso quando o salário vem vazio ou só com espaços', () => {
    expect(temSalario(criarVaga({ salario: 'R$ 2.000' }))).toBe(true)
    expect(temSalario(criarVaga({ salario: '  ' }))).toBe(false)
  })
})

describe('filtrarVagas', () => {
  const clt = criarVaga({ id: 'clt-sp', titulo: 'Atendente CLT', local: 'São Paulo, SP' })
  const pj = criarVaga({ id: 'pj-rj', titulo: 'Vendedor PJ', local: 'Rio de Janeiro, RJ' })
  const brasil = criarVaga({ id: 'brasil', titulo: 'Suporte CLT', salario: 'R$ 2.100/mês' })
  const vagas = [clt, pj, brasil]

  const ids = (lista: { id: string }[]) => lista.map((vaga) => vaga.id)

  it('sem filtros, devolve todas', () => {
    expect(ids(filtrarVagas(vagas, FILTROS_INICIAIS))).toEqual(['clt-sp', 'pj-rj', 'brasil'])
  })

  it('filtra pelo contrato detectado', () => {
    expect(ids(filtrarVagas(vagas, filtros({ contrato: 'PJ' })))).toEqual(['pj-rj'])
  })

  it('no filtro de estado, mantém as vagas para o Brasil todo', () => {
    expect(ids(filtrarVagas(vagas, filtros({ uf: 'SP' })))).toEqual(['clt-sp', 'brasil'])
  })

  it('combina os filtros', () => {
    const resultado = filtrarVagas(
      vagas,
      filtros({ contrato: 'CLT', uf: 'SP', soComSalario: true }),
    )
    expect(ids(resultado)).toEqual(['brasil'])
  })
})

describe('paginar', () => {
  const vagas = criarVagas(45)

  it('corta em páginas de 20 e informa o intervalo', () => {
    const pagina = paginar(vagas, 2)
    expect(VAGAS_POR_PAGINA).toBe(20)
    expect(pagina).toMatchObject({
      pagina: 2,
      totalDePaginas: 3,
      total: 45,
      primeira: 21,
      ultima: 40,
    })
    expect(pagina.vagas[0]?.id).toBe('jooble-21')
  })

  it('a última página traz só o que sobrou', () => {
    expect(paginar(vagas, 3)).toMatchObject({ primeira: 41, ultima: 45 })
  })

  it('uma página fora do limite vira a primeira ou a última', () => {
    expect(paginar(vagas, 0).pagina).toBe(1)
    expect(paginar(vagas, 99).pagina).toBe(3)
  })

  it('lista vazia tem uma página, sem vagas', () => {
    expect(paginar([], 1)).toMatchObject({ pagina: 1, totalDePaginas: 1, total: 0, ultima: 0 })
  })
})

describe('lerFiltros', () => {
  it('lê busca, filtros e página do endereço', () => {
    expect(
      lerFiltros({
        busca: ' dados ',
        contrato: 'clt',
        nivel: 'junior',
        uf: 'sp',
        salario: '1',
        pagina: '3',
      }),
    ).toEqual({
      busca: 'dados',
      contrato: 'CLT',
      nivel: 'Júnior',
      uf: 'SP',
      soComSalario: true,
      pagina: 3,
    })
  })

  it('troca valores desconhecidos por "todos" e a página inválida por 1', () => {
    expect(lerFiltros({ contrato: 'freela', nivel: 'senior', uf: 'XX', pagina: 'abc' })).toEqual(
      FILTROS_INICIAIS,
    )
  })

  it('usa o primeiro valor quando o parâmetro aparece repetido', () => {
    expect(lerFiltros({ contrato: ['PJ', 'CLT'] }).contrato).toBe('PJ')
  })
})

describe('montarEnderecoDasVagas', () => {
  it('sem filtros, é só /vagas', () => {
    expect(montarEnderecoDasVagas(FILTROS_INICIAIS)).toBe('/vagas')
  })

  it('põe no endereço só o que está em uso', () => {
    expect(
      montarEnderecoDasVagas(
        filtros({
          busca: 'dados',
          contrato: 'CLT',
          nivel: 'Estágio',
          uf: 'SP',
          soComSalario: true,
        }),
      ),
    ).toBe('/vagas?busca=dados&contrato=CLT&nivel=estagio&uf=SP&salario=1')
  })

  it('a página 1 não aparece no endereço', () => {
    expect(montarEnderecoDasVagas(filtros({ pagina: 1 }))).toBe('/vagas')
    expect(montarEnderecoDasVagas(filtros({ pagina: 2 }))).toBe('/vagas?pagina=2')
  })

  it('o endereço montado é lido de volta igual', () => {
    const original = filtros({
      busca: 'atendimento ao cliente',
      nivel: 'Júnior',
      uf: 'RJ',
      pagina: 4,
    })
    const endereco = new URL(montarEnderecoDasVagas(original), 'http://localhost')
    expect(lerFiltros(Object.fromEntries(endereco.searchParams))).toEqual(original)
  })
})

describe('filtros ativos', () => {
  const emUso = filtros({ busca: 'dados', contrato: 'PJ', uf: 'SP', soComSalario: true, pagina: 3 })

  it('lista cada filtro com o endereço sem ele, voltando para a página 1', () => {
    expect(listarFiltrosAtivos(emUso)).toEqual([
      { rotulo: 'Título: dados', enderecoSemEle: '/vagas?contrato=PJ&uf=SP&salario=1' },
      { rotulo: 'PJ', enderecoSemEle: '/vagas?busca=dados&uf=SP&salario=1' },
      { rotulo: 'SP', enderecoSemEle: '/vagas?busca=dados&contrato=PJ&salario=1' },
      { rotulo: 'Com salário', enderecoSemEle: '/vagas?busca=dados&contrato=PJ&uf=SP' },
    ])
  })

  it('conta os filtros sem contar a busca', () => {
    expect(contarFiltrosAtivos(emUso)).toBe(3)
    expect(contarFiltrosAtivos(FILTROS_INICIAIS)).toBe(0)
  })

  it('limpar os filtros mantém a busca', () => {
    expect(enderecoSemFiltros(emUso)).toBe('/vagas?busca=dados')
  })
})
