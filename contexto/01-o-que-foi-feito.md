# O que foi feito

## O pedido

Criar a pasta `projetosClaudio` dentro de `C:\Users\Mathe\Desktop\ProjetoClaudio` e, dentro dela, o projeto descrito no handoff `D:\Downloads\caminho-remoto-handoff`: o front novo do Caminho Remoto, refeito do zero com o visual de colagem de papel rasgado do design. Durante o trabalho vieram mais três pedidos: manter as pastas sempre bem organizadas, enviar o projeto para o GitHub e criar esta pasta de contexto.

## A entrega

- **Onde está:** `C:\Users\Mathe\Desktop\ProjetoClaudio\projetosClaudio\caminho-remoto`.
- **GitHub:** https://github.com/Matheus-Ueti/caminho-remoto, branch `main`. O repositório estava vazio antes do primeiro push.
- **Stack:** Next.js 16.5 (App Router, Turbopack), React 19.3, TypeScript 5.9 estrito, CSS Modules, Biome 2.6. Nenhuma outra biblioteca.
- **Telas do design no site (9):** início, busca de vagas, vaga, início do aluno, meu perfil, currículo, pontos e certificados, certificado e painel de afiliado.
- **Telas do design no tema do Keycloak (3):** Entrar, Criar conta e Aviso (página expirada e erro).
- **Telas sem desenho, montadas com os mesmos componentes (10):** lista de cursos, página do curso, compra de demonstração, compra confirmada, vídeos, programa de afiliados, cadastro de afiliado, gerar link, kit para Shorts, e as telas de página não encontrada e de erro.
- **Rotas que redirecionam:** `/entrar`, `/cadastro` (para o Keycloak, pela API) e `/s/[codigo]` (link curto de afiliado).
- **Ferramenta para ver sem a API:** `ferramentas/api-falsa/servidor.ts` (`npm run api-falsa`).
- **Documentação:** `README.md` (como rodar e a organização das pastas), `CLAUDE.md` (regras), `docs/` atualizado com as decisões, `tema-keycloak/README.md` e esta pasta.

## Estado atual

| Parte | Situação |
| --- | --- |
| Login, cadastro e saída | De verdade: Keycloak pela API. Testado em 06/12/2026 com o Keycloak 26.8.2, a API Java e o site, e automatizado em `testes/login-real/` |
| Vagas | De verdade: API (Jooble). Busca, filtros e páginas funcionando, testados com a API falsa e, em 06/12/2026, com a API de verdade e a chave da Jooble (200 vagas) |
| Cursos e vídeos | Dados de exemplo, com o selo "Exemplo" |
| Compra | Demonstração: registra a venda na memória do servidor, sem cobrança e sem dados de cartão |
| Afiliados | Funcionando, com dados na memória do servidor (somem quando ele reinicia) e o afiliado reconhecido por cookie |
| Área do aluno | Protegida no navegador. Nome e e-mail vêm do login; cursos, pontos, certificados, perfil e currículo são exemplos |
| Tema do Keycloak | Testado num Keycloak de verdade em 06/12/2026 (as quatro telas, no computador e em 390 px) |
| Testes automatizados | Vitest (112 testes de unidade) e Playwright (20 no navegador, com a API falsa, e o login real), em `testes/` |

## Checagens

- `npm run typecheck`: sem erros.
- `npm run lint` (Biome): sem avisos.
- `npm run build`: build de produção sem erros.
- `npm run teste` e `npm run teste:navegador`: todos passando (desde 06/12/2026).
- Testes no navegador, no computador e em 390 e 360 px, com a API falsa (detalhes em `06-como-rodar-e-testar.md`).

## Commits

| Commit | Mensagem |
| --- | --- |
| `55d4e9c` | Cria o front novo do Caminho Remoto |
| `6f93f88` | Mantém a saudação do cabeçalho numa linha no celular |

A pasta `contexto/` e a API falsa em `ferramentas/` foram criadas depois desses commits.
