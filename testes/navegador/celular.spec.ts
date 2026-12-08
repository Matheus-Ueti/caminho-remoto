// Roda no projeto "celular" (390 × 844, com toque): a maioria do público chega pelo celular.
import { expect, type Page, test } from '@playwright/test'

async function semRolagemParaOLado(page: Page) {
  const larguras = await page.evaluate(() => ({
    pagina: document.documentElement.scrollWidth,
    tela: window.innerWidth,
  }))
  expect(larguras.pagina).toBeLessThanOrEqual(larguras.tela)
}

test('a página inicial cabe na largura do celular', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await semRolagemParaOLado(page)
})

test('o menu do celular leva ao início pelo item com a casinha', async ({ page }) => {
  await page.goto('/vagas')
  await page.getByRole('button', { name: 'Abrir menu' }).tap()

  const menu = page.getByRole('navigation', { name: 'Menu' })
  await menu.getByRole('link', { name: 'Início' }).tap()

  await expect(page).toHaveURL(/\/$/)
  await expect(menu).toBeHidden()
  await semRolagemParaOLado(page)
})

test('o menu do topo abre e fecha pelo botão', async ({ page }) => {
  await page.goto('/')
  const botao = page.getByRole('button', { name: 'Abrir menu' })
  await expect(botao).toHaveAttribute('aria-expanded', 'false')
  await botao.tap()

  const menu = page.getByRole('navigation', { name: 'Menu' })
  await expect(menu).toBeVisible()
  await expect(menu.getByRole('link', { name: 'Vagas' })).toBeVisible()

  await page.getByRole('button', { name: 'Fechar menu' }).tap()
  await expect(menu).toBeHidden()
})

test('na lista de vagas, os filtros ficam atrás do botão "Filtros"', async ({ page }) => {
  await page.goto('/vagas')
  await semRolagemParaOLado(page)

  const contrato = page.getByRole('group', { name: 'Contrato' })
  await expect(contrato).toBeHidden()

  const botao = page.getByRole('button', { name: 'Filtros', exact: true })
  await botao.tap()
  await expect(botao).toHaveAttribute('aria-expanded', 'true')
  await expect(contrato).toBeVisible()

  await contrato.getByRole('button', { name: 'PJ' }).tap()
  await expect(page).toHaveURL(/\/vagas\?contrato=PJ$/)
  await expect(page.getByRole('button', { name: 'Filtros (1)' })).toBeVisible()
})
