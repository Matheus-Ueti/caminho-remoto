import type { Vaga } from '@/tipos/vaga'

/** Vaga no formato da API, com valores neutros. Cada teste muda só o que importa para ele. */
export function criarVaga(diferencas: Partial<Vaga> = {}): Vaga {
  return {
    id: 'jooble-1',
    titulo: 'Atendente remoto',
    empresa: 'Empresa Exemplo',
    local: 'Brasil',
    salario: '',
    resumo: 'Atendimento por chat e e-mail.',
    link: 'https://example.com/vaga',
    atualizadaEm: '2026-12-01',
    ...diferencas,
  }
}

/** Várias vagas com ids diferentes (jooble-1, jooble-2...). */
export function criarVagas(quantidade: number): Vaga[] {
  return Array.from({ length: quantidade }, (_, indice) =>
    criarVaga({ id: `jooble-${indice + 1}`, titulo: `Vaga ${indice + 1}` }),
  )
}
