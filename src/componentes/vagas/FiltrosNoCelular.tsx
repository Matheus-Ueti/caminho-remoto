'use client'

import { createContext, type ReactNode, use, useState } from 'react'
import { Icone } from '@/componentes/ui/Icone'
import estilos from './FiltrosNoCelular.module.css'

// No celular, os filtros ficam atrás do botão "Filtros". O botão fica na lista e os filtros na lateral,
// então os dois compartilham se o painel está aberto.
const ID_DOS_FILTROS = 'filtros-das-vagas'

interface ValorDosFiltros {
  aberto: boolean
  alternar: () => void
}

const ContextoDosFiltros = createContext<ValorDosFiltros>({ aberto: false, alternar: () => {} })

export function ProvedorDosFiltrosNoCelular({ children }: { children: ReactNode }) {
  const [aberto, setAberto] = useState(false)
  return (
    <ContextoDosFiltros value={{ aberto, alternar: () => setAberto((valor) => !valor) }}>
      {children}
    </ContextoDosFiltros>
  )
}

/** Lateral com os filtros: sempre visível no computador; no celular, só com o botão aberto. */
export function LateralDosFiltros({ children }: { children: ReactNode }) {
  const { aberto } = use(ContextoDosFiltros)
  return (
    <aside
      id={ID_DOS_FILTROS}
      aria-label="Filtros"
      className={[estilos.lateral, !aberto && estilos.fechadaNoCelular].filter(Boolean).join(' ')}
    >
      {children}
    </aside>
  )
}

/** Botão "Filtros" do celular, com quantos filtros estão em uso. */
export function BotaoDosFiltros({ quantidade }: { quantidade: number }) {
  const { aberto, alternar } = use(ContextoDosFiltros)
  return (
    <button
      type="button"
      className={estilos.botao}
      aria-expanded={aberto}
      aria-controls={ID_DOS_FILTROS}
      onClick={alternar}
    >
      <Icone nome="filtro" tamanho={18} espessura={2.2} />
      {quantidade > 0 ? `Filtros (${quantidade})` : 'Filtros'}
    </button>
  )
}
