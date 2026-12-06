import Link from 'next/link'
import { montarEnderecoDasVagas, SUGESTOES_DE_BUSCA } from '@/servicos/filtrosDeVagas'
import type { FiltrosDasVagas } from '@/tipos/vaga'
import chips from './Chips.module.css'

interface Propriedades {
  filtros: FiltrosDasVagas
  /** "claro": chips discretos abaixo da busca. "contornado": chips maiores no aviso de nenhum resultado. */
  estilo?: 'claro' | 'contornado'
  comRotulo?: boolean
  className?: string
}

/** Palavras para tentar na busca. Mantêm os filtros que já estão em uso. */
export function SugestoesDeBusca({
  filtros,
  estilo = 'claro',
  comRotulo = true,
  className,
}: Propriedades) {
  return (
    <div className={[chips.lista, className].filter(Boolean).join(' ')}>
      {comRotulo && <span>Experimente:</span>}
      {SUGESTOES_DE_BUSCA.map((sugestao) => (
        <Link
          key={sugestao}
          href={montarEnderecoDasVagas({ ...filtros, busca: sugestao, pagina: 1 })}
          className={`${chips.chip} ${chips[estilo]}`}
        >
          {sugestao}
        </Link>
      ))}
    </div>
  )
}
