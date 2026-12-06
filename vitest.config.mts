// Testes de unidade (Vitest): funções, serviços, ações dos formulários e componentes.
// Os testes no navegador ficam com o Playwright (playwright.config.ts).
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    // O mesmo atalho do tsconfig: "@/servicos/vagas" é "src/servicos/vagas".
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['testes/unidade/**/*.test.{ts,tsx}'],
    // Funções e serviços rodam no Node. Os testes de componente pedem o navegador simulado (jsdom)
    // no comentário "@vitest-environment jsdom" no topo do arquivo.
    environment: 'node',
    // Cada teste começa sem os simulados (fetch, cookies) do teste anterior.
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
  },
})
