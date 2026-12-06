// Teste do login de ponta a ponta com o Keycloak, a API Java e o site de verdade.
// Não sobe nada sozinho: o Keycloak (8180), a API (8080) e o site (3000) precisam estar rodando,
// como explica contexto/06-como-rodar-e-testar.md. Rode com `npm run teste:login`.
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: '.',
  forbidOnly: Boolean(process.env.CI),
  reporter: [['list']],
  // O login passa por três servidores (site, API e Keycloak): cada teste ganha mais tempo.
  timeout: 60_000,
  // Os passos dependem um do outro (criar a conta, sair, entrar de novo), então rodam em ordem.
  workers: 1,
  use: {
    ...devices['Desktop Chrome'],
    channel: 'chrome',
    baseURL: 'http://localhost:3000',
    locale: 'pt-BR',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
})
