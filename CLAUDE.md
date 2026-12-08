# Caminho Remoto: front novo

Plataforma brasileira que junta **vagas de emprego home office**, **cursos de qualificação** para essas vagas e um **programa de afiliados** que divulga os cursos. Este repositório é o **front novo**, refeito do zero com o visual de colagem de papel rasgado definido no design.

A API (Java 21 + Spring Boot, porta 8080) e o Keycloak (porta 8180) já existem e ficam em outro repositório (`Matheus-Ueti/caminho-remoto-api`). Este front roda na porta **3000**.

## Leia antes de começar

0. `contexto/README.md`: o que já foi construído, as decisões tomadas, como testar e o que está pendente.
1. `README.md`: como rodar e a organização das pastas (onde cada coisa vai).
2. `docs/contexto-funcional.md`: o que o front faz e como conversa com a API. É a fonte da verdade sobre comportamento.
3. `docs/plano-proposto.md`: stack, rotas e serviços. **Aprovado em 05/12/2026**, com CSS Modules, Biome e o tema do Keycloak em FreeMarker + CSS.
4. `docs/decisoes-em-aberto.md`: o que já foi decidido e o que não pode ser decidido sozinho.
5. `docs/design/guia-visual.md`: cores, fontes, componentes de papel, animações e regras de celular.
6. `docs/design/telas.md`: cada tela desenhada, a rota que ela vira e os estados que precisa ter.
7. `docs/design/telas-fonte/`: o HTML e o CSS exatos de cada tela, copiados do design. Leia o `README.md` da pasta antes.
8. `tema-keycloak/README.md`: o tema das telas de login e como instalar.

## Organização do código

- `src/app/`: só rotas. Públicas em `(site)`, as que precisam de login em `(area-do-aluno)`.
- `src/componentes/<assunto>/`: um componente por arquivo, com o `.module.css` ao lado. Peças gerais em `ui/`.
- `src/servicos/`: a única porta para os dados. `src/dados-mock/` só é lido pelos serviços.
- `src/acoes/`: ações de servidor dos formulários. `src/configuracao/`: valores que mudam num lugar só.
- `src/tipos/`, `src/utilitarios/` e `src/estilos/globais.css` (cores, papéis rasgados e todas as animações: o CSS Modules renomeia `@keyframes`).
- Dados da área do aluno são carregados no navegador (`useCarregamento`), porque quando vierem da API vão precisar do cookie de sessão.
- `testes/`: todo teste automatizado fica aqui. `unidade/` (Vitest) espelha as pastas de `src/`; `navegador/` e `login-real/` usam o Playwright.
- Antes de terminar: `npm run typecheck`, `npm run lint`, `npm run teste` e `npm run build` sem erros; `npm run teste:navegador` também, quando a mudança mexe em telas.

## Regras que não podem quebrar

**Código**
- TypeScript em tudo. Nenhum arquivo `.js`, `.jsx`, `.mjs` ou `.cjs` escrito por nós. Nada de `any`.
- As telas nunca leem dados de exemplo direto: chamam funções de serviço (`buscarVagas()`, `buscarCursoPorSlug(slug)` etc.). Quando o backend existir, só os serviços mudam.
- Marque o que é temporário com `// MOCK:` e o que depende do dono com `// DECISÃO EM ABERTO:`.
- Nomes em português, código simples de ler, comentários só para explicar o porquê.
- Não decida sozinho nenhum item em aberto, não crie funcionalidade que não foi pedida e não instale biblioteca sem pedir.

**Integração** (detalhes nas seções 3 e 4 do contexto)
- A API só aceita o front em `http://localhost:3000` (CORS e redirecionamentos).
- Login: "Entrar" leva o navegador para `{API}/oauth2/authorization/keycloak` (com `?cadastro=true` para criar conta); "Sair" leva para `{API}/auth/sair`. Os tokens nunca chegam ao navegador.
- Quem está logado: `GET {API}/auth/eu` chamado **do navegador**, com `credentials: 'include'`. Proteja `/aluno` e as outras telas da área do aluno no navegador (em produção, o servidor do front não recebe o cookie `JSESSIONID`).
- Site publicado: Vercel, com a API e o Keycloak no Render. Lá o navegador fala com a API por `/api` (`NEXT_PUBLIC_API_URL=/api`), e o site repassa para o Render (`API_URL`), porque o cookie da sessão não passa entre `vercel.app` e `onrender.com`. Endereços da API no navegador sempre por `ENDERECO_DA_API`, que pode ser relativo. Detalhes em `contexto/06-como-rodar-e-testar.md`, "Site publicado".
- Vagas: o servidor do site guarda a última lista da API por 30 minutos (cache do Next, em `servicos/vagas.ts`) e, passada a validade, pede outra em segundo plano. Assim a página não depende da API acordada (ela dorme no plano gratuito do Render). A busca pelo título e a vaga por id saem dessa lista.
- Rotas que precisam continuar com o mesmo endereço: `/`, `/aluno`, `/s/[codigo]`, `/cursos/[slug]` (aceitando os parâmetros UTM), `/entrar` e `/cadastro`.

**Conteúdo** (seção 9 do contexto)
- Tudo em português do Brasil, com linguagem simples.
- Proibido prometer emprego, salário, aprovação ou ganho.
- Sem truques de pressão: contador regressivo, "só hoje" ou número inventado.
- Dado de exemplo sempre identificado com o selo "Exemplo".
- A candidatura acontece no site original da vaga, e o site avisa isso antes.
- Afiliados: valores "em definição" e o aviso "Os ganhos dependem das vendas realizadas".
- Compra de demonstração: deixar claro que nada é cobrado e **não pedir dados de cartão**.
- Links curtos e parâmetros UTM não podem quebrar.

**Acessibilidade**
- Alvos de toque com pelo menos 44 px, rótulo em todo campo, contraste mínimo de 4,5:1, foco visível.
- Respeite `prefers-reduced-motion`: com ele ligado, nada se desloca. Só pode esmaecer e revelar texto (versão suave, decidida pelo dono em 06/12/2026; detalhes no guia visual).

## O visual, em resumo

Colagem de papel rasgado com textura, fita adesiva, carimbos e rabiscos de caneta. Fundo de papel creme, rodapé de papel kraft. Fontes Figtree (texto), Courier Prime (rótulos datilografados) e Caveat (anotações à mão). Animação leve em estilo stop-motion. A maioria do público chega pelo **celular**, vinda do YouTube Shorts: pense primeiro no celular.

As imagens prontas estão em `public/assets/`. Não redesenhe nenhuma. Se precisar ajustar, regenere com `ferramentas/gerar_assets.py` (veja `ferramentas/README.md`).

`docs/design/referencia-inspiracao.png` foi só a referência de estilo. Não copie a marca nem o mascote dela: o Caminho Remoto tem ilustração própria.

## Design original

O design interativo fica no claude.ai: https://claude.ai/artifact/FLw5ELC6BZkJ6d5gRrvUor (só o dono tem acesso). Os arquivos em `docs/design/telas-fonte/` são a cópia de 05/12/2026. Se os dois divergirem, pergunte ao dono qual vale.
