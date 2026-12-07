// Vagas vêm da API (que as busca no Jooble), sem guardar cópia no front: cada página busca na hora.
// A resposta separa os casos: vagas encontradas, nenhum resultado, vaga removida (404) e API fora do ar.
import {
  ENDERECO_DA_API_NO_SERVIDOR,
  TEMPO_MAXIMO_DE_ESPERA_DA_API_EM_MS,
} from '@/configuracao/api'
import type { ResultadoDasVagas, ResultadoDaVaga, Vaga } from '@/tipos/vaga'

const NAO_ENCONTRADA = 404

function pedirParaAApi(caminho: string): Promise<Response> {
  return fetch(`${ENDERECO_DA_API_NO_SERVIDOR}${caminho}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(TEMPO_MAXIMO_DE_ESPERA_DA_API_EM_MS),
  })
}

/** Lista todas as vagas. Com `busca`, a API devolve só as que têm o texto no título. */
export async function buscarVagas(busca?: string): Promise<ResultadoDasVagas> {
  const filtro = busca ? `?busca=${encodeURIComponent(busca)}` : ''
  try {
    const resposta = await pedirParaAApi(`/vagas${filtro}`)
    if (!resposta.ok) return { situacao: 'fora-do-ar' }
    const vagas: Vaga[] = await resposta.json()
    if (vagas.length === 0) return { situacao: 'nenhum-resultado' }
    return { situacao: 'encontradas', vagas }
  } catch {
    return { situacao: 'fora-do-ar' }
  }
}

/** As primeiras vagas do catálogo, na ordem da API. `excetoId` tira a vaga que já está na tela. */
export async function buscarPrimeirasVagas(
  quantidade: number,
  excetoId?: string,
): Promise<ResultadoDasVagas> {
  const resultado = await buscarVagas()
  if (resultado.situacao !== 'encontradas') return resultado
  const vagas = resultado.vagas.filter((vaga) => vaga.id !== excetoId).slice(0, quantidade)
  if (vagas.length === 0) return { situacao: 'nenhum-resultado' }
  return { situacao: 'encontradas', vagas }
}

/** Uma vaga. "removida" quando ela saiu do catálogo (a API troca o catálogo a cada semana e meia). */
export async function buscarVagaPorId(id: string): Promise<ResultadoDaVaga> {
  try {
    const resposta = await pedirParaAApi(`/vagas/${encodeURIComponent(id)}`)
    if (resposta.status === NAO_ENCONTRADA) return { situacao: 'removida' }
    if (!resposta.ok) return { situacao: 'fora-do-ar' }
    const vaga: Vaga = await resposta.json()
    return { situacao: 'encontrada', vaga }
  } catch {
    return { situacao: 'fora-do-ar' }
  }
}
