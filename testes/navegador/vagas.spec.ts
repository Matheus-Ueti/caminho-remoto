// A API falsa tem 24 vagas de exemplo (ferramentas/api-falsa/servidor.ts).
import { expect, test } from '@playwright/test'

test('a lista mostra a contagem e as páginas de 20 vagas', async ({ page }) => {
  await page.goto('/vagas')
  await expect(page.getByRole('heading', { name: '24 vagas home office' })).toBeVisible()

  const paginas = page.getByRole('navigation', { name: 'Páginas' })
  await expect(paginas.getByText('Mostrando 1 a 20 de 24')).toBeVisible()
  await paginas.getByRole('link', { name: 'Página 2' }).click()

  await expect(page).toHaveURL(/\/vagas\?pagina=2$/)
  await expect(paginas.getByText('Mostrando 21 a 24 de 24')).toBeVisible()
})

test('os filtros vão para o endereço e aparecem como chips removíveis', async ({ page }) => {
  await page.goto('/vagas')

  await page.getByRole('group', { name: 'Contrato' }).getByRole('button', { name: 'CLT' }).click()
  await expect(page).toHaveURL(/\/vagas\?contrato=CLT$/)

  await page.getByLabel('Estado').selectOption('SP')
  await expect(page).toHaveURL(/\/vagas\?contrato=CLT&uf=SP$/)

  await page.getByLabel('Só vagas com salário informado').check()
  await expect(page).toHaveURL(/\/vagas\?contrato=CLT&uf=SP&salario=1$/)

  await expect(
    page.getByRole('group', { name: 'Contrato' }).getByRole('button', { name: 'CLT' }),
  ).toHaveAttribute('aria-pressed', 'true')
  // Só vagas com salário: nenhuma linha diz "Salário não informado".
  await expect(page.getByText('Salário não informado')).toHaveCount(0)

  await page.getByRole('link', { name: 'Remover filtro CLT' }).click()
  await expect(page).toHaveURL(/\/vagas\?uf=SP&salario=1$/)
})

test('busca sem resultado explica e sugere outras buscas', async ({ page }) => {
  await page.goto('/vagas?busca=piloto%20de%20avi%C3%A3o')
  await expect(
    page.getByRole('heading', { name: 'Nenhuma vaga com esse texto no título' }),
  ).toBeVisible()
})

test('a página da vaga avisa que a candidatura é no site original', async ({ page }) => {
  await page.goto('/vagas')
  const primeira = page.locator('main a[href^="/vagas/jooble-"]').first()
  const titulo = (await primeira.locator('h3').textContent()) ?? ''
  await primeira.click()

  await expect(page).toHaveURL(/\/vagas\/jooble-\d+$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(titulo.trim())

  const candidatura = page.getByRole('link', { name: /Candidatar-se no site da vaga/ })
  await expect(candidatura).toHaveAttribute('href', 'https://example.com/vaga-de-exemplo')
  await expect(candidatura).toHaveAttribute('target', '_blank')
  await expect(page.getByText('A candidatura é feita lá')).toBeVisible()
})

test('vaga que saiu do catálogo mostra o aviso e outras vagas', async ({ page }) => {
  await page.goto('/vagas/jooble-9999')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Esta vaga não está mais disponível' }),
  ).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Vagas mais recentes' })).toBeVisible()
})
