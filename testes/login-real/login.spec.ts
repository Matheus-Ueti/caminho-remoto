// Login de ponta a ponta: site (3000) → API (8080) → Keycloak (8180) → API → site, com a foto de perfil
// guardada no banco da API (enviada, conferida depois de entrar de novo e removida).
// Cada execução cria uma conta nova no Keycloak local, com e-mail @example.com e senha sorteada.
// As contas ficam no realm "caminho-remoto" (console do Keycloak › Users) e podem ser apagadas lá.
import { randomBytes } from 'node:crypto'
import { expect, type Page, test } from '@playwright/test'

// Endereços desta máquina. Para testar outro lugar, defina as variáveis. No site publicado:
// SITE=https://caminho-remoto.vercel.app API=https://caminho-remoto.vercel.app/api
// KEYCLOAK=https://caminho-remoto-keycloak.onrender.com/realms/caminho-remoto
const SITE = process.env.SITE ?? 'http://localhost:3000'
const API = process.env.API ?? 'http://localhost:8080'
const KEYCLOAK = process.env.KEYCLOAK ?? 'http://localhost:8180/realms/caminho-remoto'

const sufixo = randomBytes(4).toString('hex')
const conta = {
  nome: 'Teste',
  sobrenome: 'Automático',
  email: `teste.automatico.${sufixo}@example.com`,
  senha: `Teste-${randomBytes(9).toString('base64url')}`,
}

async function perguntarQuemEstaLogado(page: Page) {
  return page.evaluate(async (api) => {
    const resposta = await fetch(`${api}/auth/eu`, { credentials: 'include' })
    return { status: resposta.status, corpo: resposta.ok ? await resposta.json() : undefined }
  }, API)
}

async function buscarFotoNaApi(page: Page) {
  return page.evaluate(async (api) => {
    const resposta = await fetch(`${api}/perfil/foto`, {
      credentials: 'include',
      cache: 'no-store',
    })
    const foto = await resposta.blob()
    return {
      status: resposta.status,
      tipo: resposta.headers.get('Content-Type'),
      tamanho: foto.size,
    }
  }, API)
}

/** Uma foto grande (como a de um celular), desenhada pelo navegador: o site precisa reduzi-la. */
async function desenharFotoGrande(page: Page): Promise<Buffer> {
  const base64 = await page.evaluate(() => {
    const tela = document.createElement('canvas')
    tela.width = 3000
    tela.height = 2000
    const desenho = tela.getContext('2d')
    if (!desenho) throw new Error('O navegador não desenhou a foto do teste.')
    const degrade = desenho.createLinearGradient(0, 0, tela.width, tela.height)
    degrade.addColorStop(0, '#4a7cb2')
    degrade.addColorStop(1, '#e4b23d')
    desenho.fillStyle = degrade
    desenho.fillRect(0, 0, tela.width, tela.height)
    return tela.toDataURL('image/png').split(',')[1] ?? ''
  })
  return Buffer.from(base64, 'base64')
}

test.beforeAll(async ({ request }) => {
  const servicos = [
    { nome: 'o site', endereco: SITE, esperado: 200 },
    { nome: 'a API Java', endereco: `${API}/auth/eu`, esperado: 401 },
    { nome: 'o Keycloak', endereco: KEYCLOAK, esperado: 200 },
  ]
  for (const servico of servicos) {
    const status = await request
      .get(servico.endereco, { maxRedirects: 0 })
      .then((resposta) => resposta.status())
      .catch(() => 0)
    if (status !== servico.esperado) {
      throw new Error(
        `Não encontrei ${servico.nome} em ${servico.endereco} (resposta ${status}). ` +
          'Suba o Keycloak, a API e o site antes: veja contexto/06-como-rodar-e-testar.md.',
      )
    }
  }
})

test('criar conta, sair, errar a senha e entrar de novo', async ({ page }) => {
  await test.step('criar conta pelo botão do site', async () => {
    await page.goto('/')
    await page.getByRole('banner').getByRole('link', { name: 'Criar conta', exact: true }).click()

    await expect(page).toHaveURL((endereco) => endereco.href.startsWith(`${KEYCLOAK}/`))
    await expect(page.getByRole('heading', { level: 1, name: 'Criar conta' })).toBeVisible()
    await page.getByLabel('Nome', { exact: true }).fill(conta.nome)
    await page.getByLabel('Sobrenome').fill(conta.sobrenome)
    await page.getByLabel('E-mail').fill(conta.email)
    await page.getByLabel('Senha', { exact: true }).fill(conta.senha)
    await page.getByLabel('Confirme a senha').fill(conta.senha)
    await page.getByRole('button', { name: 'Criar conta' }).click()

    await expect(page).toHaveURL(`${SITE}/aluno`)
    await expect(page.getByRole('heading', { level: 1, name: 'Olá, Teste!' })).toBeVisible()
  })

  await test.step('a API devolve quem está logado, sem token no navegador', async () => {
    const { status, corpo } = await perguntarQuemEstaLogado(page)
    expect(status).toBe(200)
    expect(corpo).toMatchObject({ nome: 'Teste Automático', email: conta.email })
    const cookies = await page.context().cookies()
    // A sessão da API fica num cookie que o JavaScript da página não lê.
    expect(cookies.find((cookie) => cookie.name === 'JSESSIONID')).toMatchObject({
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
    })
    // Nenhum token fora do Keycloak. O único JWT é o da sessão do próprio Keycloak
    // (KEYCLOAK_IDENTITY, HttpOnly e restrito ao caminho do realm).
    const pareceToken = (valor: string) => /^ey[A-Za-z0-9_-]+\./.test(valor)
    const foraDoKeycloak = cookies.filter((cookie) => !cookie.path.startsWith('/realms/'))
    expect(foraDoKeycloak.filter((cookie) => pareceToken(cookie.value))).toEqual([])
  })

  await test.step('enviar a foto de perfil, que a API guarda no banco já reduzida', async () => {
    await page.goto('/perfil')
    const cartao = page.getByRole('region', { name: 'Foto de perfil' })
    await expect(
      cartao.getByRole('img', { name: 'Você ainda não tem foto de perfil' }),
    ).toBeVisible()
    expect((await buscarFotoNaApi(page)).status).toBe(404)

    const escolha = page.waitForEvent('filechooser')
    await cartao.getByRole('button', { name: 'Enviar foto' }).click()
    await (await escolha).setFiles({
      name: 'foto-do-celular.png',
      mimeType: 'image/png',
      buffer: await desenharFotoGrande(page),
    })
    await expect(cartao.getByRole('status')).toHaveText('Foto guardada.')

    const foto = await buscarFotoNaApi(page)
    expect(foto).toMatchObject({ status: 200, tipo: 'image/jpeg' })
    expect(foto.tamanho).toBeLessThan(300_000)
  })

  await test.step('sair encerra a sessão na API e no Keycloak', async () => {
    await page.getByRole('banner').getByRole('link', { name: 'Sair', exact: true }).click()
    await expect(page).toHaveURL(`${SITE}/`)
    await expect(
      page.getByRole('banner').getByRole('link', { name: 'Entrar', exact: true }),
    ).toBeVisible()
    expect((await perguntarQuemEstaLogado(page)).status).toBe(401)
  })

  await test.step('senha errada mostra o aviso do tema', async () => {
    await page.goto('/entrar')
    // O Keycloak pede a senha de novo: a sessão dele também foi encerrada.
    await expect(page.getByRole('heading', { level: 1, name: 'Entrar' })).toBeVisible()
    await page.getByLabel('E-mail').fill(conta.email)
    await page.getByLabel('Senha').fill('senha-errada-123')
    await page.getByRole('button', { name: 'Entrar' }).click()

    await expect(page.getByRole('alert')).toHaveText(/E-mail ou senha incorretos/)
    await expect(page.getByLabel('Senha')).toHaveAttribute('aria-invalid', 'true')
  })

  await test.step('entrar com a senha certa volta para a área do aluno', async () => {
    await page.getByLabel('Senha').fill(conta.senha)
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page).toHaveURL(`${SITE}/aluno`)
    await expect(page.getByRole('heading', { level: 1, name: 'Olá, Teste!' })).toBeVisible()
  })

  await test.step('a foto continua depois de sair e entrar de novo, e pode ser removida', async () => {
    await page.goto('/perfil')
    const cartao = page.getByRole('region', { name: 'Foto de perfil' })
    await expect(cartao.getByRole('img', { name: 'Sua foto de perfil' })).toBeVisible()

    await cartao.getByRole('button', { name: 'Remover foto' }).click()
    await expect(cartao.getByRole('status')).toHaveText('Foto removida.')
    expect((await buscarFotoNaApi(page)).status).toBe(404)
  })
})
