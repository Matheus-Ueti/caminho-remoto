// Vagas vêm da API (que as busca no Jooble). O site guarda a última lista que a API devolveu e a mostra
// na hora; quando ela passa da validade, o Next pede uma nova em segundo plano ("stale-while-revalidate").
// No plano gratuito do Render, a API dorme sem visitas e leva cerca de 1 minuto para acordar: sem a lista
// guardada, o site mostrava "Não conseguimos carregar as vagas agora". Pedido do dono em 07/12/2026.
//
// A busca pelo título e a vaga pelo id saem dessa mesma lista, do jeito que a API faz com o catálogo dela.
// A resposta separa os casos: vagas encontradas, nenhum resultado, vaga removida e API fora do ar.
import { connection } from 'next/server'
import {
  ENDERECO_DA_API_NO_SERVIDOR,
  TEMPO_MAXIMO_DE_ESPERA_DA_API_EM_MS,
} from '@/configuracao/api'
import type { ResultadoDasVagas, ResultadoDaVaga, Vaga } from '@/tipos/vaga'

/** Validade da lista guardada. A API só troca as vagas a cada semana e meia: meia hora basta. */
export const VALIDADE_DA_LISTA_DE_VAGAS_EM_SEGUNDOS = 30 * 60

/** O catálogo inteiro da API, ou `undefined` quando não há lista guardada e a API não respondeu. */
async function buscarCatalogo(): Promise<Vaga[] | undefined> {
  // As páginas continuam montadas a cada visita, e só a lista fica guardada. Sem isso, o Next poderia
  // guardar a página inteira, inclusive com o aviso de "fora do ar".
  await connection()
  try {
    const resposta = await fetch(`${ENDERECO_DA_API_NO_SERVIDOR}/vagas`, {
      cache: 'force-cache',
      next: { revalidate: VALIDADE_DA_LISTA_DE_VAGAS_EM_SEGUNDOS },
      // Só vale quando ainda não há lista guardada. A busca em segundo plano não tem esse limite
      // (o Next tira o `signal`), então ela espera a API acordar e guarda a lista nova.
      signal: AbortSignal.timeout(TEMPO_MAXIMO_DE_ESPERA_DA_API_EM_MS),
    })
    if (!resposta.ok) return undefined
    const vagas: Vaga[] = await resposta.json()
    return vagas
  } catch {
    return undefined
  }
}

/** Igual à API: o título contém o texto, sem diferenciar maiúsculas. */
function filtrarPeloTitulo(vagas: Vaga[], busca: string): Vaga[] {
  const texto = busca.toLowerCase()
  return vagas.filter((vaga) => vaga.titulo.toLowerCase().includes(texto))
}

/** Lista todas as vagas. Com `busca`, só as que têm o texto no título. */
export async function buscarVagas(busca?: string): Promise<ResultadoDasVagas> {
  const catalogo = await buscarCatalogo()
  if (!catalogo) return { situacao: 'fora-do-ar' }
  const vagas = busca ? filtrarPeloTitulo(catalogo, busca) : catalogo
  if (vagas.length === 0) return { situacao: 'nenhum-resultado' }
  return { situacao: 'encontradas', vagas }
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
  const catalogo = await buscarCatalogo()
  if (!catalogo) return { situacao: 'fora-do-ar' }
  const vaga = catalogo.find((item) => item.id === id)
  return vaga ? { situacao: 'encontrada', vaga } : { situacao: 'removida' }
}
