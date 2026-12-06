// Regra do CLAUDE.md: com prefers-reduced-motion, nada se desloca; só pode esmaecer e revelar texto.
import { expect, type Page, test } from '@playwright/test'

const PROPRIEDADES_QUE_DESLOCAM = ['transform', 'translate', 'rotate', 'scale', 'top', 'left']

/** Nome de cada animação da página e as propriedades que ela mexe e que deslocam alguma coisa. */
function animacoesDaPagina(page: Page, propriedades: string[]) {
  return page.evaluate((queDeslocam) => {
    return document.getAnimations().map((animacao) => {
      const efeito = animacao.effect as KeyframeEffect | null
      const mexeEm = (efeito?.getKeyframes() ?? []).flatMap((quadro) => Object.keys(quadro))
      return {
        nome: animacao instanceof CSSAnimation ? animacao.animationName : '',
        desloca: [...new Set(mexeEm.filter((propriedade) => queDeslocam.includes(propriedade)))],
      }
    })
  }, propriedades)
}

test.describe('com movimento reduzido', () => {
  test.use({ reducedMotion: 'reduce' })

  test('nada se desloca, mas a anotação ainda se escreve', async ({ page }) => {
    await page.goto('/')
    const animacoes = await animacoesDaPagina(page, PROPRIEDADES_QUE_DESLOCAM)

    expect(animacoes.filter((animacao) => animacao.desloca.length > 0)).toEqual([])
    expect(animacoes.map((animacao) => animacao.nome)).toContain('escrever')
  })
})

test('sem a preferência, a colagem do topo se monta com movimento', async ({ page }) => {
  await page.goto('/')
  const animacoes = await animacoesDaPagina(page, PROPRIEDADES_QUE_DESLOCAM)
  expect(animacoes.some((animacao) => animacao.desloca.length > 0)).toBe(true)
})
