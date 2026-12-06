// Foto de perfil de verdade (não é mock): fica guardada no banco da API, uma por pessoa.
// Precisa ser chamada do navegador, como o /auth/eu: só ele tem o cookie de sessão da API.
import { ENDERECO_DA_API, TEMPO_MAXIMO_DE_ESPERA_DA_API_EM_MS } from '@/configuracao/api'

export const ENDERECO_DA_FOTO_DE_PERFIL = `${ENDERECO_DA_API}/perfil/foto`

// Para mudar a foto, a espera é maior: no celular, a internet pode estar lenta.
const TEMPO_MAXIMO_PARA_MUDAR_EM_MS = 30_000

const NAO_ENCONTRADO = 404

const MENSAGENS_DE_ERRO: Record<number, string> = {
  401: 'Sua sessão terminou. Entre de novo para mudar a foto.',
  413: 'Essa foto é grande demais. Tente outra.',
  415: 'Use uma foto JPG ou PNG.',
}
const MENSAGEM_DE_ERRO_PADRAO = 'Não conseguimos mudar sua foto agora. Tente de novo daqui a pouco.'

/** Erro com a mensagem pronta para mostrar à pessoa. */
export class ErroDaFoto extends Error {}

/** A foto de quem está logado, ou `undefined` quando a pessoa ainda não tem foto. */
export async function buscarFotoDePerfil(): Promise<Blob | undefined> {
  const resposta = await fetch(ENDERECO_DA_FOTO_DE_PERFIL, {
    credentials: 'include',
    cache: 'no-store',
    signal: AbortSignal.timeout(TEMPO_MAXIMO_DE_ESPERA_DA_API_EM_MS),
  })
  if (resposta.status === NAO_ENCONTRADO) return undefined
  if (!resposta.ok) throw new Error(`A API respondeu ${resposta.status} ao buscar a foto.`)
  return resposta.blob()
}

/** Guarda a foto (já reduzida) no lugar da anterior. */
export async function enviarFotoDePerfil(foto: Blob): Promise<void> {
  await pedirMudanca({ method: 'PUT', body: foto, headers: { 'Content-Type': foto.type } })
}

export async function removerFotoDePerfil(): Promise<void> {
  await pedirMudanca({ method: 'DELETE' })
}

async function pedirMudanca(opcoes: RequestInit): Promise<void> {
  let resposta: Response
  try {
    resposta = await fetch(ENDERECO_DA_FOTO_DE_PERFIL, {
      ...opcoes,
      credentials: 'include',
      signal: AbortSignal.timeout(TEMPO_MAXIMO_PARA_MUDAR_EM_MS),
    })
  } catch {
    throw new ErroDaFoto(MENSAGEM_DE_ERRO_PADRAO)
  }
  if (!resposta.ok) {
    throw new ErroDaFoto(MENSAGENS_DE_ERRO[resposta.status] ?? MENSAGEM_DE_ERRO_PADRAO)
  }
}
