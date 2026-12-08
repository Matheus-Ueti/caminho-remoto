# O que foi feito

## O pedido

Criar a pasta `projetosClaudio` dentro de `C:\Users\Mathe\Desktop\ProjetoClaudio` e, dentro dela, o projeto descrito no handoff `D:\Downloads\caminho-remoto-handoff`: o front novo do Caminho Remoto, refeito do zero com o visual de colagem de papel rasgado do design. Durante o trabalho vieram mais três pedidos: manter as pastas sempre bem organizadas, enviar o projeto para o GitHub e criar esta pasta de contexto.

Em 06/12/2026 vieram mais sete: as animações da página inicial (e a versão suave para quem usa movimento reduzido), a ligação com a API Java de verdade, o login com o Keycloak, os testes automatizados, o site publicado com as vagas de verdade, o login funcionando no site publicado e a foto de perfil guardada no banco de dados. O passo a passo está em `02-linha-do-tempo.md`.

Em 07/12/2026 vieram mais quatro: o ícone de início no cabeçalho, um banco de dados nesta máquina que o dono consiga ver e gerenciar, a API "sem conexão" no site publicado e manter este contexto atualizado durante o trabalho.

## A entrega

- **Onde está:** `C:\Users\Mathe\Desktop\ProjetoClaudio\projetosClaudio\caminho-remoto`.
- **GitHub:** https://github.com/Matheus-Ueti/caminho-remoto, branch `main`. O repositório estava vazio antes do primeiro push.
- **Stack:** Next.js 16.5 (App Router, Turbopack), React 19.3, TypeScript 5.9 estrito, CSS Modules, Biome 2.6. Nenhuma outra biblioteca no site. Só para os testes: Vitest, Testing Library, jsdom e Playwright.
- **Site publicado:** https://caminho-remoto.vercel.app (Vercel), com as vagas e o login da API e do Keycloak hospedados no Render (https://caminho-remoto-api.onrender.com e https://caminho-remoto-keycloak.onrender.com).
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
| Vagas | De verdade: API (Jooble). Busca, filtros e páginas funcionando, testados com a API falsa e, em 06/12/2026, com a API de verdade e a chave da Jooble (200 vagas). No site publicado, vêm da API no Render. Desde 06/12/2026, a API busca no Jooble só a cada semana e meia e guarda as vagas no banco |
| Site publicado | Vercel, com as vagas e o login de verdade pela API e pelo Keycloak no Render (plano gratuito: os dois dormem sem visitas e levam cerca de 1 minuto para acordar). O banco do Keycloak é o Postgres gratuito do Render, que vence em 05/01/2027 |
| Cursos e vídeos | Dados de exemplo, com o selo "Exemplo" |
| Compra | Demonstração: registra a venda na memória do servidor, sem cobrança e sem dados de cartão |
| Afiliados | Funcionando, com dados na memória do servidor (somem quando ele reinicia) e o afiliado reconhecido por cookie |
| Área do aluno | Protegida no navegador. Nome e e-mail vêm do login, e a foto de perfil, do banco da API; cursos, pontos, certificados, o resto do perfil e o currículo são exemplos |
| Foto de perfil | De verdade: enviar, usar a câmera, trocar e remover em `/perfil`, guardada no banco da API (H2 nesta máquina, Postgres no Render). Testada em 06/12/2026 com a API falsa e com a API Java e o Keycloak de verdade. Juntada na `main` em 06/12/2026 (PR #7 do front e #5 da API); no Render, a API conectou no Postgres sem avisos. Falta alguém enviar uma foto no site publicado |
| Tema do Keycloak | Testado num Keycloak de verdade em 06/12/2026 (as quatro telas, no computador e em 390 px) |
| Ícone de início | A casinha no cabeçalho leva ao início (no celular, o item "Início" do menu). O nome do site deixou de ser link (07/12/2026) |
| Vagas no site publicado | O servidor do site guarda a última lista por 30 minutos e a mostra enquanto a API acorda no Render (07/12/2026) |
| Banco nesta máquina | PostgreSQL 17 portátil em `ProjetoClaudio/postgres`, com o pgAdmin. O Keycloak e a API locais guardam nele as contas, as fotos e as vagas. Testado com o login real (07/12/2026) |
| Testes automatizados | Vitest (136 testes de unidade) e Playwright (24 no navegador, com a API falsa, e o login real com a foto de perfil), em `testes/` |

## Checagens

- `npm run typecheck`: sem erros.
- `npm run lint` (Biome): sem avisos.
- `npm run build`: build de produção sem erros.
- `npm run teste` e `npm run teste:navegador`: todos passando (desde 06/12/2026). Com a máquina carregada, o `teste:navegador` passou com 4 testes ao mesmo tempo (`npx playwright test --workers=4`); com os 8 do padrão, alguns estouraram o tempo (veja `06-como-rodar-e-testar.md`).
- Testes no navegador, no computador e em 390 e 360 px, com a API falsa (detalhes em `06-como-rodar-e-testar.md`).

## Branches (07/12/2026)

A `main` dos dois repositórios é o que a Vercel e o Render publicam.

Front (`Matheus-Ueti/caminho-remoto`): PR #1 (animações), #2 (movimento reduzido suave), #3 (login e testes), #4 (login no site publicado), #5 e #6 (documentação do login publicado) e #7 (foto de perfil) e #8 (vagas a cada semana e meia), todos juntados. O ícone de início e as vagas guardadas no site estão na branch `icone-de-inicio-e-cache-das-vagas` (07/12/2026).

API (`Matheus-Ueti/caminho-remoto-api`): PR #1 (front novo e hospedagem no Render), #2 (Keycloak e banco no Render), #3 (Keycloak sem o modo cluster) #4 (documentação e filtro de publicação do Keycloak) e #5 (foto de perfil) e #6 (vagas guardadas no banco), juntados. Os scripts do PostgreSQL desta máquina estão na branch `postgres-local` (07/12/2026). O serviço `caminho-remoto-api` do Render publica a `main`.
