import type { Curso } from '@/tipos/curso'

export type CorDoPapelDoCurso = 'azul' | 'areia' | 'salvia'

// Cor do papel de cada área, como no design. Áreas novas ganham uma das três cores, sempre a mesma.
const CORES_POR_AREA: Record<string, CorDoPapelDoCurso> = {
  Atendimento: 'azul',
  Administrativo: 'areia',
  Dados: 'salvia',
}

const CORES: CorDoPapelDoCurso[] = ['azul', 'areia', 'salvia']

export function corDoCurso(curso: Curso): CorDoPapelDoCurso {
  const corDaArea = CORES_POR_AREA[curso.area]
  if (corDaArea) return corDaArea
  const soma = [...curso.slug].reduce((total, letra) => total + letra.charCodeAt(0), 0)
  return CORES[soma % CORES.length] ?? 'azul'
}
