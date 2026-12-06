import type { ReactNode } from 'react'
import type { Carregamento } from '@/componentes/area-do-aluno/useCarregamento'
import { CartaoDeEstado } from '@/componentes/ui/CartaoDeEstado'
import estilos from './ComDados.module.css'

interface Propriedades<T> {
  carregamento: Carregamento<T>
  children: (dados: T) => ReactNode
}

/** Mostra o esqueleto enquanto carrega, um aviso se der erro e o conteúdo quando os dados chegam. */
export function ComDados<T>({ carregamento, children }: Propriedades<T>) {
  if (carregamento.situacao === 'pronto') return children(carregamento.dados)

  if (carregamento.situacao === 'erro') {
    return (
      <CartaoDeEstado
        alerta
        selo={{ cor: 'cinza', icone: 'sem-sinal' }}
        titulo="Não conseguimos carregar esta parte agora"
        texto="O problema é do nosso lado. Recarregue a página daqui a pouco."
      />
    )
  }

  return (
    <div
      className={`papel-branco ${estilos.esqueleto}`}
      aria-busy="true"
      role="status"
      aria-label="Carregando"
    >
      <div className={`esqueleto ${estilos.titulo}`} />
      <div className={`esqueleto ${estilos.linha}`} />
      <div className={`esqueleto ${estilos.linhaCurta}`} />
    </div>
  )
}
