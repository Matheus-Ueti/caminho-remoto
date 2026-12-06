'use client'

import { useRouter } from 'next/navigation'
import type { FormEvent } from 'react'
import { Icone } from '@/componentes/ui/Icone'
import { FILTROS_INICIAIS, montarEnderecoDasVagas } from '@/servicos/filtrosDeVagas'
import type { FiltrosDasVagas } from '@/tipos/vaga'
import { normalizar } from '@/utilitarios/texto'
import estilos from './FormularioDeBusca.module.css'

interface Propriedades {
  id: string
  placeholder: string
  /** Filtros que continuam valendo depois da busca. */
  filtros?: FiltrosDasVagas
  /** "seta": botão redondo (página inicial). "texto": botão "Buscar". */
  botao?: 'seta' | 'texto'
  comLupa?: boolean
  className?: string
}

/**
 * Busca de vagas pelo título (a API procura só no título). Leva para /vagas?busca=texto.
 * Sem JavaScript, o formulário funciona do mesmo jeito, enviando os campos pelo endereço.
 */
export function FormularioDeBusca({
  id,
  placeholder,
  filtros = FILTROS_INICIAIS,
  botao = 'texto',
  comLupa = true,
  className,
}: Propriedades) {
  const router = useRouter()

  function buscar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const busca = String(new FormData(evento.currentTarget).get('busca') ?? '').trim()
    router.push(montarEnderecoDasVagas({ ...filtros, busca, pagina: 1 }))
  }

  return (
    <search className={[estilos.busca, className].filter(Boolean).join(' ')}>
      <form action="/vagas" method="get" onSubmit={buscar} className={estilos.formulario}>
        {comLupa && <Icone nome="busca" className={estilos.lupa} />}
        <label htmlFor={id} className="so-leitor-de-tela">
          Buscar vagas pelo título
        </label>
        <input
          // A chave refaz o campo quando a busca muda pelo endereço (ex.: clicando numa sugestão).
          key={filtros.busca}
          id={id}
          name="busca"
          type="search"
          defaultValue={filtros.busca}
          placeholder={placeholder}
          className={estilos.campo}
        />
        {filtros.contrato !== 'todos' && (
          <input type="hidden" name="contrato" value={filtros.contrato} />
        )}
        {filtros.nivel !== 'todos' && (
          <input type="hidden" name="nivel" value={normalizar(filtros.nivel)} />
        )}
        {filtros.uf !== 'todos' && <input type="hidden" name="uf" value={filtros.uf} />}
        {filtros.soComSalario && <input type="hidden" name="salario" value="1" />}
        {botao === 'seta' ? (
          <button type="submit" aria-label="Buscar vagas" className={estilos.botaoRedondo}>
            <Icone nome="seta-direita" espessura={2.2} />
          </button>
        ) : (
          <button type="submit" className={estilos.botaoTexto}>
            Buscar
          </button>
        )}
      </form>
    </search>
  )
}
