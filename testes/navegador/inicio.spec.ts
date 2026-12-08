import { expect, test } from '@playwright/test'

test('a página inicial mostra o topo, as vagas recentes e os cursos de exemplo', async ({
  page,
}) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    /Ache a vaga\.\s*Aprenda o que ela pede\./,
  )

  const vagas = page.locator('#vagas')
  await expect(vagas.getByRole('heading', { name: 'Vagas home office recentes' })).toBeVisible()
  await expect(vagas.locator('a[href^="/vagas/jooble-"]')).toHaveCount(6)
  await expect(vagas.getByRole('link', { name: /Ver todas as vagas/ })).toHaveAttribute(
    'href',
    '/vagas',
  )

  await expect(page.getByRole('heading', { name: 'Cursos para começar' })).toBeVisible()
  // Dado de exemplo sempre identificado (CLAUDE.md, "Conteúdo").
  await expect(page.getByText('Exemplo', { exact: true }).first()).toBeVisible()
})

test('a busca da página inicial leva à lista de vagas com o texto', async ({ page }) => {
  await page.goto('/')
  const busca = page.getByRole('search').first()
  await busca.getByRole('searchbox', { name: 'Buscar vagas pelo título' }).fill('atendimento')
  await busca.getByRole('button', { name: 'Buscar vagas' }).click()

  await expect(page).toHaveURL(/\/vagas\?busca=atendimento$/)
  // 4 das 24 vagas da API falsa têm "atendimento" no título.
  await expect(
    page.getByRole('heading', { name: '4 vagas com “atendimento” no título' }),
  ).toBeVisible()
})

test('o ícone de início leva à página inicial, e o nome do site não é link', async ({ page }) => {
  await page.goto('/vagas')
  const cabecalho = page.getByRole('banner')
  await expect(cabecalho.getByRole('link', { name: /Caminho Remoto/ })).toHaveCount(0)

  const inicio = cabecalho.getByRole('link', { name: 'Início', exact: true })
  await expect(inicio).not.toHaveAttribute('aria-current', 'page')
  await inicio.click()

  await expect(page).toHaveURL(/\/$/)
  await expect(inicio).toHaveAttribute('aria-current', 'page')
})

test('"Entrar" e "Criar conta" levam ao login pela API', async ({ page }) => {
  await page.goto('/')
  const cabecalho = page.getByRole('banner')
  await expect(cabecalho.getByRole('link', { name: 'Entrar', exact: true })).toHaveAttribute(
    'href',
    /\/oauth2\/authorization\/keycloak$/,
  )
  await expect(cabecalho.getByRole('link', { name: 'Criar conta', exact: true })).toHaveAttribute(
    'href',
    /\/oauth2\/authorization\/keycloak\?cadastro=true$/,
  )
})
