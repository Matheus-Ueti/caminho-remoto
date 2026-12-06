import { describe, expect, it } from 'vitest'
import { buscarPerfil, calcularPerfilCompleto } from '@/servicos/perfil'

describe('calcularPerfilCompleto', () => {
  it('a foto de perfil conta como um dos quatro itens', async () => {
    const perfil = await buscarPerfil()

    const semFoto = calcularPerfilCompleto(perfil, true, false)
    expect(semFoto.porcentagem).toBe(75)
    expect(semFoto.itens).toContainEqual({
      rotulo: 'Foto de perfil',
      feito: false,
      endereco: '/perfil',
    })

    const comFoto = calcularPerfilCompleto(perfil, true, true)
    expect(comFoto.porcentagem).toBe(100)
    expect(comFoto.itens.every((item) => item.feito)).toBe(true)
  })
})
