// Login simulado pela API falsa: "Entrar" grava o cookie de sessão e volta para /aluno, como a API de verdade.
// O login com o Keycloak de verdade fica em testes/login-real/.
import { expect, test } from '@playwright/test'

test('entrar leva à área do aluno, e sair volta ao início deslogado', async ({ page }) => {
  await page.goto('/')
  const cabecalho = page.getByRole('banner')
  await cabecalho.getByRole('link', { name: 'Entrar', exact: true }).click()

  await expect(page).toHaveURL(/\/aluno$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Olá, Ana!' })).toBeVisible()
  await expect(cabecalho.getByText('Olá, Ana')).toBeVisible()

  await cabecalho.getByRole('link', { name: 'Sair', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(cabecalho.getByRole('link', { name: 'Entrar', exact: true })).toBeVisible()
})

test('a área do aluno leva ao login quem não está logado', async ({ page }) => {
  await page.goto('/perfil')
  // Sem sessão, o site manda para o login da API; depois do login, a API sempre volta para /aluno.
  await expect(page).toHaveURL(/\/aluno$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Olá, Ana!' })).toBeVisible()
})

test('o endereço /entrar continua levando ao login', async ({ page }) => {
  await page.goto('/entrar')
  await expect(page).toHaveURL(/\/aluno$/)
})
