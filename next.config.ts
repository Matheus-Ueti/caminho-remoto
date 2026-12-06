import type { NextConfig } from 'next'

const configuracao: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Os testes no navegador fazem um build próprio (apontando para a API falsa) numa pasta separada,
  // para não trocar o build do site. Sem a variável, fica a pasta padrão.
  distDir: process.env.PASTA_DO_BUILD ?? '.next',
  // No site publicado, o navegador fala com a API por "/api" (NEXT_PUBLIC_API_URL=/api), e o site repassa
  // o pedido à API (API_URL). Assim o cookie de sessão da API fica sendo deste site, e o navegador o envia.
  // Nesta máquina, sem API_URL, não há repasse: o navegador fala direto com a API na porta 8080.
  async rewrites() {
    const enderecoDaApi = process.env.API_URL
    if (!enderecoDaApi) return []
    return [{ source: '/api/:caminho*', destination: `${enderecoDaApi}/:caminho*` }]
  },
}

export default configuracao
