import { expect, test } from '@playwright/test'

test('página que não existe responde 404 com o aviso do site', async ({ page }) => {
  const resposta = await page.goto('/pagina-que-nao-existe')
  expect(resposta?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible()
})

test('curso que não existe também responde 404', async ({ page }) => {
  const resposta = await page.goto('/cursos/curso-que-nao-existe')
  expect(resposta?.status()).toBe(404)
})

test('a página do curso aceita os parâmetros UTM sem quebrar', async ({ page }) => {
  const resposta = await page.goto(
    '/cursos/dados-para-iniciantes?utm_source=youtube_shorts&utm_medium=afiliado&utm_campaign=abc234&utm_content=a1B2c3',
  )
  expect(resposta?.status()).toBe(200)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dados para Iniciantes')
  await expect(page.getByRole('link', { name: /Comprar curso/ })).toHaveAttribute(
    'href',
    '/checkout/dados-para-iniciantes',
  )
})
