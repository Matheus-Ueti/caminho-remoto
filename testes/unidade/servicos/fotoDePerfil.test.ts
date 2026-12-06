import { describe, expect, it, vi } from 'vitest'
import {
  buscarFotoDePerfil,
  ENDERECO_DA_FOTO_DE_PERFIL,
  ErroDaFoto,
  enviarFotoDePerfil,
  removerFotoDePerfil,
} from '@/servicos/fotoDePerfil'

function simularApi(resposta: Response | Error) {
  const fetchFalso = vi.fn(async () => {
    if (resposta instanceof Error) throw resposta
    return resposta
  })
  vi.stubGlobal('fetch', fetchFalso)
  return fetchFalso
}

const FOTO = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 1, 2])], { type: 'image/jpeg' })

describe('buscarFotoDePerfil', () => {
  it('pede a foto à API enviando o cookie de sessão', async () => {
    const fetchFalso = simularApi(new Response(null, { status: 404 }))
    await buscarFotoDePerfil()
    expect(ENDERECO_DA_FOTO_DE_PERFIL).toBe('http://localhost:8080/perfil/foto')
    expect(fetchFalso).toHaveBeenCalledWith(
      'http://localhost:8080/perfil/foto',
      expect.objectContaining({ credentials: 'include', cache: 'no-store' }),
    )
  })

  it('404 quer dizer que a pessoa ainda não tem foto', async () => {
    simularApi(new Response(null, { status: 404 }))
    expect(await buscarFotoDePerfil()).toBeUndefined()
  })

  it('200 devolve a foto', async () => {
    simularApi(new Response(FOTO, { status: 200, headers: { 'Content-Type': 'image/jpeg' } }))
    const foto = await buscarFotoDePerfil()
    expect(foto?.type).toBe('image/jpeg')
    expect(foto?.size).toBe(FOTO.size)
  })

  it('outro erro não é confundido com "sem foto"', async () => {
    simularApi(new Response(null, { status: 500 }))
    await expect(buscarFotoDePerfil()).rejects.toThrow()
  })
})

describe('enviarFotoDePerfil e removerFotoDePerfil', () => {
  it('envia a foto com PUT, com o tipo do arquivo e o cookie de sessão', async () => {
    const fetchFalso = simularApi(new Response(null, { status: 204 }))
    await enviarFotoDePerfil(FOTO)
    expect(fetchFalso).toHaveBeenCalledWith(
      'http://localhost:8080/perfil/foto',
      expect.objectContaining({
        method: 'PUT',
        body: FOTO,
        headers: { 'Content-Type': 'image/jpeg' },
        credentials: 'include',
      }),
    )
  })

  it('remove a foto com DELETE', async () => {
    const fetchFalso = simularApi(new Response(null, { status: 204 }))
    await removerFotoDePerfil()
    expect(fetchFalso).toHaveBeenCalledWith(
      'http://localhost:8080/perfil/foto',
      expect.objectContaining({ method: 'DELETE', credentials: 'include' }),
    )
  })

  it.each([
    [401, 'Sua sessão terminou. Entre de novo para mudar a foto.'],
    [413, 'Essa foto é grande demais. Tente outra.'],
    [415, 'Use uma foto JPG ou PNG.'],
    [500, 'Não conseguimos mudar sua foto agora. Tente de novo daqui a pouco.'],
  ])('a resposta %i vira uma mensagem para a pessoa', async (situacao, mensagem) => {
    simularApi(new Response(null, { status: situacao }))
    const envio = enviarFotoDePerfil(FOTO)
    await expect(envio).rejects.toBeInstanceOf(ErroDaFoto)
    await expect(envio).rejects.toThrow(mensagem)
  })

  it('sem resposta da API (internet caiu), a mensagem pede para tentar de novo', async () => {
    simularApi(new TypeError('fetch failed'))
    await expect(removerFotoDePerfil()).rejects.toThrow(
      'Não conseguimos mudar sua foto agora. Tente de novo daqui a pouco.',
    )
  })
})
