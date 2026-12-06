import { useEffect, useState } from 'react'

export type Carregamento<T> =
  | { situacao: 'carregando' }
  | { situacao: 'pronto'; dados: T }
  | { situacao: 'erro' }

/**
 * Carrega os dados da área do aluno no navegador.
 * Quando esses dados vierem da API, eles vão precisar do cookie de sessão, que só o navegador tem.
 * `buscar` precisa ser uma função fixa (declarada fora do componente).
 */
export function useCarregamento<T>(buscar: () => Promise<T>): Carregamento<T> {
  const [carregamento, setCarregamento] = useState<Carregamento<T>>({ situacao: 'carregando' })

  useEffect(() => {
    let ativo = true
    buscar()
      .then((dados) => {
        if (ativo) setCarregamento({ situacao: 'pronto', dados })
      })
      .catch(() => {
        if (ativo) setCarregamento({ situacao: 'erro' })
      })
    return () => {
      ativo = false
    }
  }, [buscar])

  return carregamento
}
