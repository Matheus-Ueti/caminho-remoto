// Testes no navegador (Playwright), com a API falsa e um build de produção feito só para eles.
// Rodam em portas próprias (site 3099, API falsa 8099), para não brigar com o site (3000),
// a API de verdade (8080) e o Keycloak (8180), que podem estar rodando ao mesmo tempo.
// O teste do login com o Keycloak de verdade tem configuração própria: testes/login-real/.
import { defineConfig, devices } from '@playwright/test'

const PORTA_DO_SITE = 3099
const PORTA_DA_API_FALSA = 8099
const SITE = `http://localhost:${PORTA_DO_SITE}`
const API_FALSA = `http://localhost:${PORTA_DA_API_FALSA}`

// Usa o Google Chrome já instalado na máquina: o Playwright não precisa baixar outro navegador.
const CHROME = { channel: 'chrome' } as const

export default defineConfig({
  testDir: 'testes/navegador',
  // Sem `.only` esquecido no código enviado; no CI, uma segunda tentativa antes de acusar falha.
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: SITE,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'computador',
      testIgnore: /celular\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], ...CHROME },
    },
    {
      name: 'celular',
      testMatch: /celular\.spec\.ts/,
      // Largura de um celular comum (390 × 844), com toque.
      use: {
        ...CHROME,
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 3,
      },
    },
  ],
  webServer: [
    {
      command: 'node ferramentas/api-falsa/servidor.ts',
      url: `${API_FALSA}/vagas`,
      env: { PORTA: String(PORTA_DA_API_FALSA), ORIGEM_DO_FRONT: SITE },
      reuseExistingServer: false,
    },
    {
      // Build de produção numa pasta separada (.next-testes), apontando para a API falsa.
      command: `npx next build && npx next start --port ${PORTA_DO_SITE}`,
      url: SITE,
      env: {
        PASTA_DO_BUILD: '.next-testes',
        NEXT_PUBLIC_API_URL: API_FALSA,
        NEXT_PUBLIC_SITE_URL: SITE,
      },
      timeout: 300_000,
      reuseExistingServer: false,
    },
  ],
})
