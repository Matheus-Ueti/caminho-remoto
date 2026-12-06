// MOCK: pontos de exemplo, com regras ainda em definição.
// DECISÃO EM ABERTO: regras, valores, níveis, selos e para que os pontos servem.
import { pontosDeExemplo } from '@/dados-mock/pontos'
import type { NivelDePontos, Pontos, SituacaoDoNivel } from '@/tipos/pontos'

const PRIMEIRO_NIVEL: NivelDePontos = { numero: 1, nome: 'Começando', pontosMinimos: 0 }

export async function buscarPontos(): Promise<Pontos> {
  return pontosDeExemplo
}

export function calcularSituacaoDoNivel(pontos: Pontos): SituacaoDoNivel {
  const alcancados = pontos.niveis.filter((nivel) => pontos.total >= nivel.pontosMinimos)
  const atual = alcancados.at(-1) ?? PRIMEIRO_NIVEL
  const proximo = pontos.niveis.find((nivel) => nivel.pontosMinimos > pontos.total)
  return { atual, proximo, faltam: proximo ? proximo.pontosMinimos - pontos.total : 0 }
}
