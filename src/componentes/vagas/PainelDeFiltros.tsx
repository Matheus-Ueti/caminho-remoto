'use client'

import { useRouter } from 'next/navigation'
import { useOptimistic, useTransition } from 'react'
import {
  CONTRATOS,
  FILTROS_INICIAIS,
  montarEnderecoDasVagas,
  NIVEIS,
  UFS,
} from '@/servicos/filtrosDeVagas'
import type { FiltrosDasVagas } from '@/tipos/vaga'
import estilos from './PainelDeFiltros.module.css'

interface Propriedades {
  filtros: FiltrosDasVagas
}

/** Filtros de contrato, nível, estado e salário. Cada mudança vai para o endereço da página. */
export function PainelDeFiltros({ filtros }: Propriedades) {
  const router = useRouter()
  const [carregando, iniciar] = useTransition()
  // Mostra a escolha na hora, enquanto a página com o novo filtro carrega.
  const [escolhidos, escolher] = useOptimistic(
    filtros,
    (atuais: FiltrosDasVagas, mudanca: Partial<FiltrosDasVagas>) => ({ ...atuais, ...mudanca }),
  )

  function aplicar(mudanca: Partial<FiltrosDasVagas>) {
    iniciar(() => {
      escolher(mudanca)
      router.push(montarEnderecoDasVagas({ ...filtros, ...mudanca, pagina: 1 }), { scroll: false })
    })
  }

  function limpar() {
    const { contrato, nivel, uf, soComSalario } = FILTROS_INICIAIS
    aplicar({ contrato, nivel, uf, soComSalario })
  }

  return (
    <div className={`papel-creme entrada ${estilos.painel}`} aria-busy={carregando}>
      <div className={estilos.cabeca}>
        <h2 className={estilos.titulo}>Filtros</h2>
        <button type="button" className={estilos.limpar} onClick={limpar}>
          Limpar
        </button>
      </div>

      <fieldset className={estilos.grupo}>
        <legend className={estilos.legenda}>Contrato</legend>
        <div className={estilos.opcoes}>
          {(['todos', ...CONTRATOS] as const).map((contrato) => (
            <button
              key={contrato}
              type="button"
              className={estilos.opcao}
              aria-pressed={escolhidos.contrato === contrato}
              onClick={() => aplicar({ contrato })}
            >
              {contrato === 'todos' ? 'Todos' : contrato}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className={estilos.grupo}>
        <legend className={estilos.legenda}>Nível</legend>
        <div className={estilos.opcoes}>
          {(['todos', ...NIVEIS] as const).map((nivel) => (
            <button
              key={nivel}
              type="button"
              className={estilos.opcao}
              aria-pressed={escolhidos.nivel === nivel}
              onClick={() => aplicar({ nivel })}
            >
              {nivel === 'todos' ? 'Todos' : nivel}
            </button>
          ))}
        </div>
      </fieldset>

      <div className={estilos.estado}>
        <label htmlFor="filtro-uf" className={estilos.legenda}>
          Estado
        </label>
        <select
          id="filtro-uf"
          className={estilos.selecao}
          value={escolhidos.uf}
          aria-describedby="ajuda-uf"
          onChange={(evento) => aplicar({ uf: evento.target.value })}
        >
          <option value="todos">Todos os estados</option>
          {UFS.map((uf) => (
            <option key={uf} value={uf}>
              {uf}
            </option>
          ))}
        </select>
        <p id="ajuda-uf" className={estilos.ajuda}>
          Vagas para todo o Brasil aparecem em qualquer estado.
        </p>
      </div>

      <label className={estilos.caixa}>
        <input
          type="checkbox"
          checked={escolhidos.soComSalario}
          onChange={(evento) => aplicar({ soComSalario: evento.target.checked })}
        />
        Só vagas com salário informado
      </label>

      <p className={estilos.nota}>
        Contrato e nível são identificados pelo texto do anúncio e podem não aparecer em todas as
        vagas.
      </p>
    </div>
  )
}
