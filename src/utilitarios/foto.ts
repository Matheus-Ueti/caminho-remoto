// Preparo da foto de perfil no navegador, antes de enviar para a API.

export const TIPOS_DE_FOTO_ACEITOS = ['image/jpeg', 'image/png']

/** O limite que a tela anuncia ("JPG ou PNG, até 5 MB"). */
export const TAMANHO_MAXIMO_DA_FOTO_EM_BYTES = 5 * 1024 * 1024

/** A foto aparece com até 132 px; 640 px deixa a foto nítida também em telas de alta densidade. */
export const LADO_MAIOR_DA_FOTO_EM_PX = 640

const QUALIDADE_DO_JPG = 0.85

/** O que impede o arquivo escolhido de virar foto de perfil, ou `undefined` se ele serve. */
export function conferirArquivoDeFoto(arquivo: { type: string; size: number }): string | undefined {
  if (!TIPOS_DE_FOTO_ACEITOS.includes(arquivo.type)) return 'Use uma foto JPG ou PNG.'
  if (arquivo.size > TAMANHO_MAXIMO_DA_FOTO_EM_BYTES) {
    return 'A foto pode ter até 5 MB. Escolha uma menor.'
  }
  return undefined
}

/** O tamanho reduzido, sem distorcer a foto e sem aumentar uma foto que já é pequena. */
export function calcularTamanhoReduzido(
  largura: number,
  altura: number,
  ladoMaior = LADO_MAIOR_DA_FOTO_EM_PX,
): { largura: number; altura: number } {
  const escala = Math.min(1, ladoMaior / Math.max(largura, altura))
  return {
    largura: Math.max(1, Math.round(largura * escala)),
    altura: Math.max(1, Math.round(altura * escala)),
  }
}

/**
 * Reduz a foto para no máximo 640 px e a transforma em JPG. Uma foto de celular de 3 MB fica com
 * cerca de 100 KB: o envio é rápido mesmo com internet fraca e a foto ocupa pouco espaço no banco.
 * Lança um erro se o arquivo não for uma imagem que o navegador consiga abrir.
 */
export async function reduzirFoto(arquivo: Blob): Promise<Blob> {
  // createImageBitmap já gira a foto conforme a orientação gravada pela câmera.
  const imagem = await createImageBitmap(arquivo)
  const { largura, altura } = calcularTamanhoReduzido(imagem.width, imagem.height)
  const tela = document.createElement('canvas')
  tela.width = largura
  tela.height = altura
  const desenho = tela.getContext('2d')
  if (!desenho) throw new Error('O navegador não conseguiu preparar a foto.')
  // O JPG não tem transparência: sem um fundo, as partes transparentes de um PNG ficariam pretas.
  desenho.fillStyle = '#ffffff'
  desenho.fillRect(0, 0, largura, altura)
  desenho.drawImage(imagem, 0, 0, largura, altura)
  imagem.close()
  return new Promise((resolver, rejeitar) => {
    tela.toBlob(
      (foto) =>
        foto ? resolver(foto) : rejeitar(new Error('O navegador não conseguiu preparar a foto.')),
      'image/jpeg',
      QUALIDADE_DO_JPG,
    )
  })
}
