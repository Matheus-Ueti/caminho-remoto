import Link from 'next/link'
import { montarEnderecoDasVagas, type PaginaDeVagas } from '@/servicos/filtrosDeVagas'
import type { FiltrosDasVagas } from '@/tipos/vaga'
import estilos from './Paginacao.module.css'

const MAXIMO_DE_NUMEROS_SEM_CORTE = 7

// Com muitas páginas, mostra a primeira, a última e as vizinhas da atual: 1 … 4 5 6 … 12.
function escolherNumeros(atual: number, total: number): (number | 'reticencias')[] {
  if (total <= MAXIMO_DE_NUMEROS_SEM_CORTE)
    return Array.from({ length: total }, (_, indice) => indice + 1)
  const vizinhas = [atual - 1, atual, atual + 1].filter((numero) => numero > 1 && numero < total)
  const numeros: (number | 'reticencias')[] = [1]
  if ((vizinhas[0] ?? total) > 2) numeros.push('reticencias')
  numeros.push(...vizinhas)
  if ((vizinhas.at(-1) ?? 1) < total - 1) numeros.push('reticencias')
  numeros.push(total)
  return numeros
}

interface Propriedades {
  filtros: FiltrosDasVagas
  pagina: PaginaDeVagas
}

/** Páginas de 20 vagas. A página fica no endereço, junto com a busca e os filtros. */
export function Paginacao({ filtros, pagina }: Propriedades) {
  const endereco = (numero: number) => montarEnderecoDasVagas({ ...filtros, pagina: numero })
  const temAnterior = pagina.pagina > 1
  const temProxima = pagina.pagina < pagina.totalDePaginas

  return (
    <nav aria-label="Páginas" className={estilos.paginacao}>
      <p className={estilos.intervalo}>
        Mostrando {pagina.primeira} a {pagina.ultima} de {pagina.total}
      </p>
      <div className={estilos.botoes}>
        {temAnterior ? (
          <Link href={endereco(pagina.pagina - 1)} className={estilos.passo}>
            ← Anterior
          </Link>
        ) : (
          <span aria-disabled="true" className={`${estilos.passo} ${estilos.desligado}`}>
            ← Anterior
          </span>
        )}
        {escolherNumeros(pagina.pagina, pagina.totalDePaginas).map((numero, indice) =>
          numero === 'reticencias' ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: as reticências não têm outro identificador.
            <span key={`reticencias-${indice}`} aria-hidden="true" className={estilos.reticencias}>
              …
            </span>
          ) : (
            <Link
              key={numero}
              href={endereco(numero)}
              aria-label={`Página ${numero}`}
              aria-current={numero === pagina.pagina ? 'page' : undefined}
              className={estilos.numero}
            >
              {numero}
            </Link>
          ),
        )}
        {temProxima ? (
          <Link href={endereco(pagina.pagina + 1)} className={estilos.passo}>
            Próxima →
          </Link>
        ) : (
          <span aria-disabled="true" className={`${estilos.passo} ${estilos.desligado}`}>
            Próxima →
          </span>
        )}
      </div>
    </nav>
  )
}
