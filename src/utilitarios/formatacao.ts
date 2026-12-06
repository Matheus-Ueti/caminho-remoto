const formatadorDeMoeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

// Datas sempre no horário de Brasília, seja qual for o fuso do servidor ou do aparelho.
const FUSO_DO_BRASIL = 'America/Sao_Paulo'

const formatadorDeDataCurta = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: FUSO_DO_BRASIL,
})

const formatadorDeDataLonga = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: FUSO_DO_BRASIL,
})

// Termina com "Z" ou com um fuso como "-03:00": é um momento exato (ex.: a hora de uma venda).
const MOMENTO_COM_FUSO = /T.*(Z|[+-]\d{2}:?\d{2})$/

/** Ex.: "R$ 197,00". */
export function formatarPreco(valor: number): string {
  return formatadorDeMoeda.format(valor)
}

// Momentos com fuso viram a data de Brasília (uma venda às 23h não pode aparecer no dia seguinte).
// Datas sem fuso ("2026-10-21", ou "2026-11-20T00:00:00.0000000" do Jooble) valem pelo dia escrito:
// são lidas ao meio-dia em UTC, que cai no mesmo dia em todos os fusos do Brasil.
function lerData(texto: string): Date | undefined {
  const data = MOMENTO_COM_FUSO.test(texto)
    ? new Date(texto)
    : new Date(`${texto.slice(0, 10)}T12:00:00Z`)
  return Number.isNaN(data.getTime()) ? undefined : data
}

/** Ex.: "21/10/2026". Se o texto não for uma data, devolve o próprio texto. */
export function formatarDataCurta(texto: string): string {
  const data = lerData(texto)
  return data ? formatadorDeDataCurta.format(data) : texto
}

/** Ex.: "21 de outubro de 2026". */
export function formatarDataLonga(texto: string): string {
  const data = lerData(texto)
  return data ? formatadorDeDataLonga.format(data) : texto
}

/** Ex.: 1 → "1 vaga", 3 → "3 vagas". */
export function contar(quantidade: number, singular: string, plural: string): string {
  return `${quantidade} ${quantidade === 1 ? singular : plural}`
}
