# O que foi feito

## O pedido

Criar a pasta `projetosClaudio` dentro de `C:\Users\Mathe\Desktop\ProjetoClaudio` e, dentro dela, o projeto descrito no handoff `D:\Downloads\caminho-remoto-handoff`: o front novo do Caminho Remoto, refeito do zero com o visual de colagem de papel rasgado do design. Durante o trabalho vieram mais três pedidos: manter as pastas sempre bem organizadas, enviar o projeto para o GitHub e criar esta pasta de contexto.

Em 06/12/2026 vieram mais cinco: as animações da página inicial (e a versão suave para quem usa movimento reduzido), a ligação com a API Java de verdade, o login com o Keycloak, os testes automatizados e o site publicado com as vagas de verdade. O passo a passo está em `02-linha-do-tempo.md`.

## A entrega

- **Onde está:** `C:\Users\Mathe\Desktop\ProjetoClaudio\projetosClaudio\caminho-remoto`.
- **GitHub:** https://github.com/Matheus-Ueti/caminho-remoto, branch `main`. O repositório estava vazio antes do primeiro push.
- **Stack:** Next.js 16.5 (App Router, Turbopack), React 19.3, TypeScript 5.9 estrito, CSS Modules, Biome 2.6. Nenhuma outra biblioteca no site. Só para os testes: Vitest, Testing Library, jsdom e Playwright.
- **Site publicado:** https://caminho-remoto.vercel.app (Vercel), com as vagas da API hospedada no Render (https://caminho-remoto-api.onrender.com).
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
| Vagas | De verdade: API (Jooble). Busca, filtros e páginas funcionando, testados com a API falsa e, em 06/12/2026, com a API de verdade e a chave da Jooble (200 vagas). No site publicado, vêm da API no Render |
| Site publicado | Vercel, com as vagas de verdade pela API no Render (plano gratuito: a API dorme sem visitas e leva cerca de 1 minuto para acordar). O login ainda não funciona lá |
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

## Branches (06/12/2026)

Front (`Matheus-Ueti/caminho-remoto`):

| Branch | O que tem | Situação |
| --- | --- | --- |
| `main` | O front novo e as animações da página inicial (PR #1) | Publicada na Vercel |
| `movimento-reduzido-suave` | Versão suave do movimento reduzido, `.gitattributes` e como rodar com a API de verdade | PR #2, aberto |
| `login-e-testes` | Sai da anterior: correção do tema de login, testes automatizados e a documentação do login e do site publicado | PR #3, aberto |

API (`Matheus-Ueti/caminho-remoto-api`):

| Branch | O que tem | Situação |
| --- | --- | --- |
| `main` | A API, com o resumo em `docs/RESUMO.md` | |
| `login-com-o-front-novo` | README apontando para a pasta do front novo e o tema de login no realm | Enviada, sem PR |
| `hospedagem-no-render` | Sai da anterior: `Dockerfile`, porta pela variável `PORT` e a hospedagem no README | Enviada, sem PR. É a que o Render publica |

Juntar nessa ordem: no front, o PR #2 e depois o #3. Na API, `login-com-o-front-novo` e depois `hospedagem-no-render`, e então trocar a branch do Render para `main`.
