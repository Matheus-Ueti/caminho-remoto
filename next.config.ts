import type { NextConfig } from 'next'

const configuracao: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Os testes no navegador fazem um build próprio (apontando para a API falsa) numa pasta separada,
  // para não trocar o build do site. Sem a variável, fica a pasta padrão.
  distDir: process.env.PASTA_DO_BUILD ?? '.next',
}

export default configuracao
