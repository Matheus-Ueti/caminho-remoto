// O ciclo inteiro do afiliado: cadastro, link curto, clique, compra de demonstração e comissão no painel.
import { expect, type Page, test } from '@playwright/test'

function numeroDoPainel(page: Page, rotulo: string) {
  return page.getByText(rotulo, { exact: true }).locator('xpath=following-sibling::p[1]')
}

test('do cadastro à comissão pendente no painel', async ({ page }) => {
  // As páginas de afiliado ficam na área do aluno: primeiro, o login simulado.
  await page.goto('/entrar')
  await expect(page).toHaveURL(/\/aluno$/)

  await test.step('cadastro, já preenchido pelo login', async () => {
    await page.goto('/afiliado/cadastro')
    await expect(page.getByLabel('Nome')).toHaveValue('Ana Teste Souza')
    await expect(page.getByLabel('E-mail')).toHaveValue('ana.teste@example.com')
    await page.getByRole('button', { name: 'Quero ser afiliado' }).click()

    await expect(page).toHaveURL(/\/afiliado\/painel$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Painel de afiliado' })).toBeVisible()
    // Aviso obrigatório do programa de afiliados (CLAUDE.md, "Conteúdo"). Aparece no aviso e no "Como funciona".
    await expect(page.getByText('Os ganhos dependem das vendas realizadas').first()).toBeVisible()
  })

  const codigo = await test.step('gerar o link de um curso para um Short', async () => {
    await page.getByRole('link', { name: 'Gerar novo link' }).click()
    await page.getByLabel('Curso').selectOption({ label: 'Dados para Iniciantes' })
    await expect(page.getByRole('radio', { name: 'YouTube Shorts' })).toBeChecked()
    await page.getByLabel(/Código do Short/).fill('a1B2c3')
    await page.getByRole('button', { name: 'Gerar link' }).click()

    await expect(page).toHaveURL(/\/afiliado\/novo-link\?codigo=[a-z0-9]{6}$/)
    const gerado = new URL(page.url()).searchParams.get('codigo') ?? ''
    await expect(page.getByText(`localhost:3099/s/${gerado}`)).toBeVisible()
    return gerado
  })

  await test.step('o link curto leva ao curso com os parâmetros UTM', async () => {
    await page.goto(`/s/${codigo}`)
    const destino = new URL(page.url())
    expect(destino.pathname).toBe('/cursos/dados-para-iniciantes')
    expect(Object.fromEntries(destino.searchParams)).toEqual({
      utm_source: 'youtube_shorts',
      utm_medium: 'afiliado',
      utm_campaign: codigo,
      utm_content: 'a1B2c3',
    })
  })

  await test.step('compra de demonstração, sem dados de cartão', async () => {
    await page.getByRole('link', { name: /Comprar curso/ }).click()
    await expect(page).toHaveURL(/\/checkout\/dados-para-iniciantes$/)
    await expect(page.getByText('nenhum dado de cartão é pedido e nada é cobrado')).toBeVisible()
    await expect(page.getByLabel('Nome')).toHaveValue('Ana Teste Souza')
    await page.getByRole('button', { name: 'Confirmar compra de demonstração' }).click()

    await expect(
      page.getByRole('heading', { level: 1, name: 'Compra de demonstração confirmada' }),
    ).toBeVisible()
  })

  await test.step('o painel mostra 1 clique, 1 venda e a comissão pendente de 30%', async () => {
    await page.goto('/afiliado/painel')
    await expect(numeroDoPainel(page, 'Cliques')).toHaveText('1')
    await expect(numeroDoPainel(page, 'Vendas')).toHaveText('1')
    // 30% de R$ 297,00.
    await expect(numeroDoPainel(page, 'Comissão pendente')).toHaveText(/R\$\s89,10/)
  })
})
