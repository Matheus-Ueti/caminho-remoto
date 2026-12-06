// Foto de perfil com a API falsa, que guarda a foto na memória como a API de verdade guarda no banco.
import { expect, type Page, test } from '@playwright/test'

/** Uma foto PNG de verdade, desenhada pelo próprio navegador: o teste não depende de arquivo. */
async function desenharFoto(page: Page): Promise<Buffer> {
  const base64 = await page.evaluate(() => {
    const tela = document.createElement('canvas')
    tela.width = 1200
    tela.height = 900
    const desenho = tela.getContext('2d')
    if (!desenho) throw new Error('O navegador não desenhou a foto do teste.')
    desenho.fillStyle = '#4a7cb2'
    desenho.fillRect(0, 0, tela.width, tela.height)
    return tela.toDataURL('image/png').split(',')[1] ?? ''
  })
  return Buffer.from(base64, 'base64')
}

async function entrarNoPerfil(page: Page) {
  await page.goto('/entrar')
  await expect(page).toHaveURL(/\/aluno$/)
  await page.goto('/perfil')
  await expect(page.getByRole('heading', { level: 1, name: 'Meu perfil' })).toBeVisible()
}

test('enviar a foto guarda, mostra no menu, continua depois de recarregar e pode ser removida', async ({
  page,
}) => {
  await entrarNoPerfil(page)
  const cartao = page.getByRole('region', { name: 'Foto de perfil' })
  const menu = page.getByRole('complementary')
  await expect(cartao.getByRole('img', { name: 'Você ainda não tem foto de perfil' })).toBeVisible()
  await expect(page.getByText('75%', { exact: true })).toBeVisible()

  const escolha = page.waitForEvent('filechooser')
  await cartao.getByRole('button', { name: 'Enviar foto' }).click()
  await (await escolha).setFiles({
    name: 'minha-foto.png',
    mimeType: 'image/png',
    buffer: await desenharFoto(page),
  })

  await expect(cartao.getByRole('status')).toHaveText('Foto guardada.')
  await expect(cartao.getByRole('img', { name: 'Sua foto de perfil' })).toHaveAttribute(
    'src',
    /^blob:/,
  )
  await expect(menu.locator('img[src^="blob:"]')).toBeVisible()
  await expect(page.getByText('100%', { exact: true })).toBeVisible()

  // A foto veio da API, não da memória da página.
  await page.reload()
  await expect(cartao.getByRole('img', { name: 'Sua foto de perfil' })).toBeVisible()
  await expect(cartao.getByRole('button', { name: 'Trocar foto' })).toBeVisible()

  await cartao.getByRole('button', { name: 'Remover foto' }).click()
  await expect(cartao.getByRole('status')).toHaveText('Foto removida.')
  await expect(cartao.getByRole('img', { name: 'Você ainda não tem foto de perfil' })).toBeVisible()
  await expect(menu.locator('img[src^="blob:"]')).toHaveCount(0)

  await page.reload()
  await expect(cartao.getByRole('img', { name: 'Você ainda não tem foto de perfil' })).toBeVisible()
})

test('um arquivo que não é JPG nem PNG é recusado antes de enviar', async ({ page }) => {
  await entrarNoPerfil(page)
  const cartao = page.getByRole('region', { name: 'Foto de perfil' })

  const escolha = page.waitForEvent('filechooser')
  await cartao.getByRole('button', { name: 'Enviar foto' }).click()
  await (await escolha).setFiles({
    name: 'animacao.gif',
    mimeType: 'image/gif',
    buffer: Buffer.from('GIF89a'),
  })

  await expect(cartao.getByRole('alert')).toHaveText('Use uma foto JPG ou PNG.')
  await expect(cartao.getByRole('img', { name: 'Você ainda não tem foto de perfil' })).toBeVisible()
})
