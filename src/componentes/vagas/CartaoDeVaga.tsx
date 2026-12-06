import Link from 'next/link'
import { estiloDaMontagem } from '@/componentes/ui/estiloDaMontagem'
import { Fita } from '@/componentes/ui/Fita'
import { EtiquetasDaVaga } from '@/componentes/vagas/EtiquetasDaVaga'
import { temSalario } from '@/servicos/filtrosDeVagas'
import type { Vaga } from '@/tipos/vaga'
import estilos from './CartaoDeVaga.module.css'

// Cada cartão tem a fita num lugar diferente, como papéis presos à mão num mural.
const FITAS = [
  { tipo: 2, largura: 92, rotacao: -7, topo: 8, esquerda: 26 },
  { tipo: 1, largura: 100, rotacao: 5, topo: 6, direita: 28 },
  { tipo: 2, largura: 92, rotacao: -4, topo: 8, esquerda: 30 },
  { tipo: 1, largura: 100, rotacao: 4, topo: 6, direita: 34 },
  { tipo: 2, largura: 92, rotacao: -6, topo: 8, esquerda: 24 },
  { tipo: 1, largura: 100, rotacao: 6, topo: 6, direita: 26 },
] as const

interface Propriedades {
  vaga: Vaga
  indice: number
}

/** Cartão de vaga da página inicial. Ao entrar na tela, o papel cai e a fita cola. */
export function CartaoDeVaga({ vaga, indice }: Propriedades) {
  const fita = FITAS[indice % FITAS.length] ?? FITAS[0]
  return (
    <Link
      href={`/vagas/${encodeURIComponent(vaga.id)}`}
      className={`${estilos.cartao} montagem-ao-rolar`}
      style={estiloDaMontagem(indice % 3)}
    >
      <Fita {...fita} />
      <div className={`papel-branco ${estilos.papel}`}>
        <div>
          <h3 className={estilos.titulo}>{vaga.titulo}</h3>
          <p className={estilos.empresa}>
            {vaga.empresa} · {vaga.local}
          </p>
        </div>
        <EtiquetasDaVaga vaga={vaga} />
        <div className={estilos.pe}>
          {temSalario(vaga) ? (
            <span className={estilos.salario}>{vaga.salario}</span>
          ) : (
            <span className={estilos.semSalario}>Salário não informado</span>
          )}
          <span className={estilos.verVaga} aria-hidden="true">
            Ver vaga <span className={estilos.seta}>→</span>
          </span>
        </div>
      </div>
    </Link>
  )
}
