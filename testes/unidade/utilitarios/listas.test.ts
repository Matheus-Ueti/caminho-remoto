import { describe, expect, it } from 'vitest'
import { juntarEmFrase } from '@/utilitarios/listas'

describe('juntarEmFrase', () => {
  it('junta os itens com vírgula e "e", começando em minúscula', () => {
    expect(juntarEmFrase(['Planilhas', 'Comunicação escrita'])).toBe(
      'planilhas e comunicação escrita',
    )
    expect(juntarEmFrase(['Chat', 'E-mail', 'Telefone'])).toBe('chat, e-mail e telefone')
  })

  it('devolve o item sozinho quando só há um', () => {
    expect(juntarEmFrase(['Excel'])).toBe('excel')
  })
})
