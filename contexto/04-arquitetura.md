# Arquitetura

## Pastas

```
caminho-remoto/
├── CLAUDE.md                  regras do projeto
├── README.md                  como rodar e onde cada coisa vai
├── contexto/                  esta pasta: tudo o que foi feito
├── docs/                      handoff: contexto funcional, plano, decisões e design
├── ferramentas/
│   ├── api-falsa/servidor.ts  API falsa para ver o site sem a API Java
│   └── gerar_assets.py        recria as imagens de public/assets
├── public/assets/             imagens prontas do design (WebP 2x)
├── tema-keycloak/             tema das telas de login (FreeMarker + CSS)
├── testes/
│   ├── unidade/               Vitest: funções, serviços, ações e componentes (espelha src/)
│   ├── navegador/             Playwright: telas de verdade, com a API falsa
│   └── login-real/            Playwright: login com o Keycloak, a API e o site de verdade
├── vitest.config.mts          configuração dos testes de unidade
├── playwright.config.ts       configuração dos testes no navegador (portas 3099 e 8099)
└── src/
    ├── app/                   rotas (App Router)
    │   ├── layout.tsx         html, fontes, "Pular para o conteúdo" e o provedor da sessão
    │   ├── not-found.tsx      404 no estilo do Aviso
    │   ├── error.tsx          erro no estilo do Aviso
    │   ├── icon.svg           ícone da aba
    │   ├── (site)/            públicas: cabeçalho + <main> + rodapé
    │   ├── (area-do-aluno)/   precisam de login: cabeçalho + proteção + rodapé
    │   ├── entrar/route.ts    redireciona para o login do Keycloak
    │   ├── cadastro/route.ts  redireciona para o cadastro do Keycloak
    │   └── s/[codigo]/route.ts link curto de afiliado
    ├── componentes/
    │   ├── ui/                Botao, Etiqueta, Carimbo, Fita, Selo, Icone, Campo, Titulos,
    │   │                      CartaoDeEstado, AvisoDeExemplo, BotaoCopiar, BotaoEmBreve...
    │   ├── estrutura/         Cabecalho, Rodape, ColagemDoTopo, BordaRasgada, MarcaDoSite, TelaDeAviso
    │   ├── sessao/            ProvedorDaSessao (useSessao)
    │   ├── area-do-aluno/     ProtecaoDaAreaDoAluno, AreaComMenuLateral, MenuLateralDoAluno,
    │   │                      useCarregamento, ComDados, AvisoDaAreaDoAluno
    │   ├── inicio/            seções da página inicial
    │   ├── vagas/             busca, filtros, folha de caderno, paginação, detalhe da vaga
    │   ├── cursos/            cartão e detalhe do curso, cor do papel por área
    │   ├── videos/            cartão de Short com player sob demanda
    │   ├── compra/            formulário da compra de demonstração
    │   ├── aluno/ perfil/ curriculo/ pontos/ certificado/   telas da área do aluno
    │   └── afiliado/          painel, formulários, link gerado, peças do programa
    ├── servicos/              a única porta para os dados
    ├── acoes/                 ações de servidor ('use server') dos formulários
    ├── dados-mock/            dados de exemplo e memória do servidor
    ├── configuracao/          site, api, afiliados, compras, estados
    ├── tipos/                 um arquivo por assunto
    ├── utilitarios/           formatação, texto, listas, validação
    └── estilos/globais.css    cores, base, papéis rasgados, animações, impressão, movimento reduzido
```

## Camadas

```
rota (src/app)  →  componente (src/componentes)  →  serviço (src/servicos)  →  API ou dados-mock
                                  ↑
                     ação de servidor (src/acoes)  →  serviço
```

- **Rotas** montam a página e leem parâmetros e o endereço. Não buscam dados direto.
- **Serviços** são a única porta para os dados. As telas chamam `buscarVagas()`, `buscarCursoPorSlug()`, `buscarResumoDoAluno()`... Quando a API tiver um dado que hoje é exemplo, só o serviço muda.
- **Ações de servidor** conferem o formulário (`utilitarios/validacao.ts`) e chamam o serviço. Devolvem erros por campo, ou redirecionam.
- **`dados-mock/`** é lido só pelos serviços. Tudo ali tem `// MOCK:`.

## Onde cada parte roda

| Parte | Nesta máquina | Publicado |
| --- | --- | --- |
| Site | `npm run dev`, porta 3000 | Vercel: https://caminho-remoto.vercel.app (publica a `main`; as outras branches viram prévias) |
| API | Porta 8080 (`./mvnw spring-boot:run`) | Render, plano gratuito: https://caminho-remoto-api.onrender.com (branch `main`) |
| Keycloak | Porta 8180 (`ProjetoClaudio/keycloak`), com as contas no PostgreSQL desta máquina | Render, plano gratuito: https://caminho-remoto-keycloak.onrender.com, com banco Postgres do Render |
| Banco (contas do Keycloak, fotos e vagas da API) | PostgreSQL 17 portátil em `ProjetoClaudio/postgres` (porta 5432, só `localhost`): banco `keycloak`, com as áreas `public` (Keycloak) e `api` (API). Sem ele preparado, o H2 de cada um | O Postgres do Render, com os mesmos nomes |
| Jooble | Chamado pela API, com a chave em `JOOBLE_API_KEY` | O mesmo, com a chave nas variáveis do Render |

- O endereço da API para o navegador vem de `NEXT_PUBLIC_API_URL` (padrão `http://localhost:8080`). Na Vercel, é `/api`: o navegador fala com o próprio site, que repassa para o Render (`rewrites` em `next.config.ts`). Por ser `NEXT_PUBLIC_`, entra no site no build.
- O servidor do site usa `API_URL` quando ela existe (na Vercel, o endereço do Render), e `NEXT_PUBLIC_API_URL` quando não. A mesma `API_URL` liga o repasse de `/api`.
- As vagas são pedidas pelo servidor do site (na Vercel, pelas funções dela), e a última lista fica guardada por 30 minutos (cache do Next). Passada a validade, a guardada aparece na hora e uma nova é pedida em segundo plano. O limite de 8 s (`TEMPO_MAXIMO_DE_ESPERA_DA_API_EM_MS`) só vale quando ainda não há lista guardada: passou disso, a tela diz que as vagas não carregaram.
- O login usa o endereço do navegador. No site publicado, ele passa por `/api`, e assim o cookie da sessão (`JSESSIONID`) fica sendo do próprio site. Por isso, links para a API são `<a>` comuns, nunca o `<Link>` do Next, que carrega o endereço antes do clique (e carregar `/api/auth/sair` encerraria a sessão).

## Fluxos

### Login

1. "Entrar" é um link para `{API}/oauth2/authorization/keycloak` ("Criar conta" acrescenta `?cadastro=true`).
2. A API leva ao Keycloak, recebe a resposta, guarda a sessão no cookie `JSESSIONID` e manda a pessoa para `/aluno`.
3. O `ProvedorDaSessao` chama `{API}/auth/eu` do navegador, com `credentials: 'include'`, ao abrir o site e a cada troca de página. A resposta vira logado, deslogado (401) ou fora do ar.
4. "Sair" é um link para `{API}/auth/sair`. A API e o Keycloak encerram a sessão e voltam para `/`.

Os tokens nunca chegam ao navegador. O servidor do front nunca chama o `/auth/eu`.

### Área do aluno

O `layout.tsx` de `(area-do-aluno)` envolve as páginas no `ProtecaoDaAreaDoAluno`:

- **carregando:** esqueleto de papel;
- **deslogado:** `location.replace` para o login da API;
- **fora do ar:** cartão de erro com "Tentar de novo";
- **logado:** a página.

As páginas de aluno, perfil, currículo e pontos são componentes de cliente que carregam os dados pelos serviços com `useCarregamento` e mostram tudo pelo `ComDados` (esqueleto, erro ou conteúdo). As de afiliado são componentes de servidor, porque leem o cookie httpOnly do afiliado.

### Foto de perfil

1. O `ProvedorDaFotoDePerfil` (dentro da proteção da área do aluno) pede `GET {API}/perfil/foto` do navegador, com `credentials: 'include'`. A resposta 404 quer dizer "sem foto"; a foto vira um endereço `blob:`.
2. O menu lateral (`FotoDoAluno`), o `CartaoDaFoto` e o "Complete seu perfil" leem a foto do provedor.
3. Ao escolher um arquivo, o cartão confere JPG ou PNG e até 5 MB (`utilitarios/foto.ts`), reduz para 640 px em JPG e envia com `PUT {API}/perfil/foto`. Deu certo: todos mostram a nova foto na hora.
4. "Remover foto" chama `DELETE {API}/perfil/foto`.
5. Os erros viram mensagens prontas (`ErroDaFoto`): sessão encerrada (401), foto grande demais (413), formato errado (415) ou sem resposta.

### Vagas

1. `/vagas` lê busca, filtros e página do endereço (`lerFiltros`).
2. O topo (título, busca, sugestões) e o painel de filtros aparecem na hora. A lista fica num `Suspense` com a chave igual ao endereço, então o esqueleto aparece a cada mudança.
3. `ResultadoDaBusca` chama `buscarVagas(busca)`, que filtra pelo título a lista guardada (ou pede uma à API, se ela não existe), aplica `filtrarVagas` e `paginar` (20 por página) e escolhe o estado: lista, nenhum resultado, filtros sem resultado, catálogo vazio ou fora do ar.
4. O painel de filtros (cliente) monta o novo endereço com `montarEnderecoDasVagas` e navega com `router.push`.

### Afiliados

1. **Cadastro** (`acoes/afiliados.ts`): cria o afiliado na memória e grava o cookie `afiliado_id` (1 ano, httpOnly).
2. **Gerar link:** código de 6 caracteres; o link curto é `{SITE}/s/{codigo}`.
3. **`/s/{codigo}`:** conta o clique, grava `link_de_afiliado` (30 dias, httpOnly) e redireciona para `/cursos/{slug}?utm_source=&utm_medium=afiliado&utm_campaign=` (mais `utm_content` com o vídeo). Código inexistente vai para `/`.
4. **Compra** (`acoes/compras.ts`): registra a venda com o link do cookie. A comissão (30%, pendente) só existe se o link for do mesmo curso.
5. **Painel:** totais, links com cliques e vendas, comissões com "Aprovar (teste)".

## Estilo

- **`estilos/globais.css`:**
  - variáveis de cor e a largura do site;
  - as classes de papel (`papel-branco`, `papel-creme`, `papel-azul`, `papel-salvia`, `papel-areia`, com `border-image` de 36 px, ou 26 px no celular);
  - as animações (`entrada`, `atraso-1..5`, `fita`, `carimbo-animado`, `carimbo-ao-rolar`, `linha-surgindo`, `esqueleto` e as camadas da colagem);
  - as da página inicial: `colagem-animada` (chegada e profundidade da colagem), `escrita-ao-abrir` e `escrita-ao-rolar` (anotação que se escreve), `montagem-ao-rolar` com `recorte-colado` e `datilografado` (cartão que se monta) e `boiando`;
  - a animação por rolagem (`animation-timeline: view()` e `scroll(root)`), a impressão e o `prefers-reduced-motion`.
- **Peças das animações em `componentes/ui/`:** `EscritaAMao` divide a anotação em palavras (com a frase inteira para o leitor de tela) e `estiloDaMontagem(coluna)` dá o atraso e a inclinação de cada cartão da fileira.
- **Cada componente tem o seu `.module.css`.** Valores que mudam por item (posição da fita, cor do rótulo de cada passo) vão em `style`.
- **Fontes por `next/font/google`,** expostas como `--fonte-texto` (Figtree), `--fonte-datilografada` (Courier Prime) e `--fonte-manuscrita` (Caveat).
- **Celular a partir de 760 px:**
  - o menu do topo vira botão;
  - a colagem tem altura fixa e o cartão sobe por cima;
  - os filtros vão para trás do botão "Filtros";
  - o menu lateral do aluno vira uma faixa que rola para o lado;
  - as bordas de papel afinam para 26 px.

## Acessibilidade

- Áreas de toque de pelo menos 44 px, inclusive nos chips de 36 px (área estendida pelo `::after`).
- Rótulo em todo campo; erros ligados por `aria-describedby`, com `aria-invalid`; foco vai para o primeiro campo com erro.
- `aria-current` no menu, `aria-pressed` nos filtros, `role="progressbar"` com valores, `aria-live` na contagem de vagas, `role="status"` nos avisos e `role="alert"` nos erros.
- Link "Pular para o conteúdo", ícones decorativos com `aria-hidden`, foco visível em azul.
- Com `prefers-reduced-motion`, nada se desloca: as chegadas só esmaecem, a escrita e a datilografia continuam, e a colagem, o capelo do convite e o esqueleto ficam parados (versão suave, 06/12/2026).

## Qualidade

- `tsconfig.json` estrito, com `noUncheckedIndexedAccess`, `noUnusedLocals` e `noUnusedParameters`. `allowJs` desligado.
- Biome com o preset recomendado, `noExplicitAny` como erro e imports organizados. Não confere `docs/`, `public/` nem arquivos `.md`.
- Nenhum `.js`, `.jsx`, `.mjs` ou `.cjs` escrito por nós. Nenhum `any`.
- **Testes de unidade (Vitest, `npm run teste`):** utilitários, filtros e páginas de vagas, serviços de vagas, login, foto de perfil, cursos, afiliados e compras (com `fetch`, cookies e `redirect` simulados), as ações dos formulários, o link curto `/s/[codigo]` e componentes (escrita à mão, paginação, cartão de vaga, sessão e proteção da área do aluno).
- **Testes no navegador (Playwright, `npm run teste:navegador`):** início, ícone de início (no computador e no menu do celular), busca e filtros de vagas, vaga e vaga removida, 404, UTM do curso, login simulado e proteção da área do aluno, foto de perfil (enviar, recarregar, remover e arquivo recusado), o ciclo inteiro do afiliado, movimento reduzido (nada se desloca) e o celular (menu, filtros, sem rolagem para o lado).
- **Login real (Playwright, `npm run teste:login`):** criar conta, enviar a foto de perfil, sair, senha errada, entrar e ver a foto de novo, com o Keycloak, a API e o site rodando.
