# Caminho Remoto: contexto funcional para refazer o front

Conferido no código em 05/12/2026: front `caminho-remoto` (commit `ca5c227`) e API `caminho-remoto-api` (commit `6729d6b`), os dois de 11/11/2026.

**Atualizado em 07/12/2026**, com o front novo pronto, o site publicado, a foto de perfil, as vagas guardadas no site e o PostgreSQL da máquina de desenvolvimento. As seções 2, 3, 8, 11 e 12 contam como está hoje. As seções 4 a 7 descrevem o **front antigo**, de onde veio o comportamento do novo; a seção 5.8 e as notas no fim das seções 7 e 8 dizem o que o novo faz diferente. O passo a passo do front novo está em `contexto/`.

Este documento descreve o que o front faz e como ele conversa com a API. Não tem nada de visual: o visual está em `docs/design/`. O plano do front novo (stack, rotas e serviços) foi aprovado em 05/12/2026 e está em `plano-proposto.md`.

## 1. O produto

- Plataforma brasileira que une **vagas de emprego home office** e **cursos de qualificação** para essas vagas, com um **programa de afiliados** que divulga os cursos.
- Ciclo: a pessoa vê uma vaga remota → descobre o que estudar → faz o curso e recebe certificado → se candidata.
- O MVP testa uma pergunta: **quem vê uma vaga remota compra o curso ligado a ela e se candidata?**
- Público: brasileiros em busca do primeiro emprego ou de recolocação, que querem trabalhar de casa. A maioria chega pelo celular, vinda do YouTube Shorts. Só Brasil.
- Fora do MVP (não construir): marketplace aberto, painel completo de empresas, aplicativo, verificação avançada de competências.
- A visão original previa candidatura dentro da plataforma, com a empresa vendo o perfil verificado. Isso não existe hoje: as vagas vêm do Jooble, e a candidatura acontece no site original da vaga.

## 2. Visão geral do sistema

| Parte | Tecnologia | Porta | Repositório |
| --- | --- | --- | --- |
| Front (refeito em 05/12/2026) | Next.js 16, React 19 e TypeScript | 3000 | `Matheus-Ueti/caminho-remoto` |
| API | Java 21 e Spring Boot 4.1 | 8080 | `Matheus-Ueti/caminho-remoto-api` |
| Login | Keycloak 26 (programa pronto; configuração no repositório da API) | 8180 | nenhum |
| Fonte das vagas | Jooble Brasil, consumido pela API | — | — |
| Banco (contas, foto de perfil e vagas guardadas) | PostgreSQL 17 na máquina de desenvolvimento, desde 07/12/2026 (antes, H2); no Render, o Postgres do Keycloak, com as tabelas da API numa área só dela (`api`) | 5432 | tabelas e scripts no repositório da API |

| Área | Situação hoje | Onde a lógica roda |
| --- | --- | --- |
| Login e contas | Real | API + Keycloak |
| Vagas | Real (cerca de 200), buscadas no Jooble a cada semana e meia e guardadas no banco da API (desde 06/12/2026). O servidor do front guarda a última lista por 30 minutos (desde 07/12/2026) | API + servidor do front |
| Cursos | Mock | front |
| Compra | Simulada, sem pagamento | servidor do front |
| Foto de perfil | Real, desde 06/12/2026 | API + banco |
| Área do aluno, resto do perfil, currículo, pontos e certificados | Mock, com nome e e-mail do login | front |
| Afiliados | Funciona, mas em memória | servidor do front |
| Vídeos (Shorts) | Mock: 3 ids de exemplo, todos "em breve" | front |

Publicado desde 06/12/2026, de forma provisória: o site na Vercel (https://caminho-remoto.vercel.app); a API, o Keycloak e o banco no Render, no plano gratuito (seção 3.4).

## 3. Integração com a API

### 3.1 Rotas

| Método | Rota | Precisa de login | O que faz |
| --- | --- | --- | --- |
| GET | `/vagas` | não | Lista todas as vagas, sem paginação. `?busca=texto` filtra pelo título (contém o texto, sem diferenciar maiúsculas). |
| GET | `/vagas/{id}` | não | Uma vaga. 404 se ela não está no catálogo atual. |
| GET | `/auth/eu` | sim | Quem está logado. 401 se ninguém. |
| GET | `/perfil/foto` | sim | A foto de perfil de quem está logado (`image/jpeg` ou `image/png`). 404 se a pessoa ainda não tem foto. |
| PUT | `/perfil/foto` | sim | Guarda a foto enviada no corpo do pedido (JPG ou PNG, até 2 MB) no lugar da anterior. 204; 413 se passar do limite; 415 se não for JPG nem PNG. |
| DELETE | `/perfil/foto` | sim | Apaga a foto. 204. |
| GET | `/oauth2/authorization/keycloak` | não | Abre a tela de login do Keycloak. Com `?cadastro=true`, abre a de criar conta. |
| GET | `/auth/sair` | — | Encerra a sessão na API e no Keycloak e volta para o front. |

Qualquer outra rota responde 401 para quem não está logado, sem redirecionar.

### 3.2 Contratos

```ts
// GET /vagas e GET /vagas/{id}
interface Vaga {
  id: string // nome da fonte na frente, ex.: "jooble-123"
  titulo: string
  empresa: string // "Empresa não informada" quando o Jooble não traz
  local: string
  salario: string // muitas vezes vazio
  resumo: string // já sem HTML
  link: string // anúncio original, onde a pessoa se candidata
  atualizadaEm: string // data informada pelo Jooble, em texto
}

// GET /auth/eu
interface UsuarioLogado {
  id: string // identificador da pessoa no Keycloak (texto)
  nome: string // se a pessoa não informou o nome, vem o e-mail
  email: string
}
```

`GET /perfil/foto` devolve os bytes da imagem, com `Content-Type` `image/jpeg` ou `image/png`. O `PUT` recebe a imagem no corpo do pedido, também com o `Content-Type` dela.

### 3.3 Como o login funciona

1. "Entrar" leva o navegador para `GET {API}/oauth2/authorization/keycloak`. "Cadastrar" usa o mesmo endereço com `?cadastro=true`.
2. A API manda a pessoa para a tela do Keycloak: em português, cadastro aberto, e-mail como nome de usuário.
3. Depois do login, o Keycloak volta para a API, que guarda a sessão no cookie `JSESSIONID` e manda a pessoa para `{front}/aluno`.
4. Para saber quem está logado, o front chama `GET {API}/auth/eu` a partir do navegador, com `credentials: 'include'`.
5. "Sair" leva o navegador para `GET {API}/auth/sair`. A API e o Keycloak encerram a sessão, e a pessoa volta para `{front}/`.
6. Se o login falhar, a pessoa volta para `{front}`.

Os tokens do Keycloak nunca chegam ao navegador. "Esqueci a senha" e a confirmação de e-mail estão desligados, porque não há servidor de e-mail.

No site publicado, `{API}` é `https://caminho-remoto.vercel.app/api`, e `{front}` é `https://caminho-remoto.vercel.app` (seção 3.4).

### 3.4 Pontos fixos

O novo front precisa respeitar estes pontos, ou eles precisam mudar na API:

- **Endereço do front:** a API só aceita chamadas de um endereço (CORS) e só redireciona para ele: `http://localhost:3000` na máquina de desenvolvimento, `https://caminho-remoto.vercel.app` no site publicado. Para mudar, use a variável `ENDERECO_DO_SITE` da API, que vale para a API (`autenticacao.front.origem`) e para o `post.logout.redirect.uris` do realm do Keycloak.
- **Página depois do login:** `/aluno`. Para mudar, altere `PAGINA_DO_FRONT_APOS_LOGIN` em `SegurancaConfig.java`.
- **Cookie de sessão:** `JSESSIONID`, com `SameSite=Lax`. Chamadas feitas pelo servidor do front não levam esse cookie, a não ser que ele seja repassado.
- **Em produção:** o cookie só vai junto quando o front e a API ficam no mesmo site. Como `vercel.app` e `onrender.com` são sites diferentes, o navegador fala com `/api` no próprio site, e o Next repassa para a API no Render (`rewrites` em `next.config.ts`, ligado pela variável `API_URL`). Com um domínio próprio, outra saída é a API num subdomínio (ex.: `caminhoremoto.com.br` e `api.caminhoremoto.com.br`).
- **CORS:** métodos GET, POST, PUT, DELETE e OPTIONS; o único cabeçalho liberado é `Content-Type`.
- **Variáveis do front** (`src/configuracao/`):
  - `NEXT_PUBLIC_API_URL`: endereço da API no navegador. Padrão `http://localhost:8080`; no site publicado, `/api`.
  - `API_URL`: endereço da API usado só pelo servidor do site (vagas e repasse de `/api`). Padrão: o mesmo da anterior.
  - `NEXT_PUBLIC_SITE_URL`: padrão `http://localhost:3000`, usada para montar o link curto de afiliado.
  - `NEXT_PUBLIC_CONTA_DE_LOGIN_URL`: a tela de conta do Keycloak ("Abrir conta de login").

## 4. Rotas do front antigo

As rotas do front novo estão em `plano-proposto.md` e em `contexto/05-telas.md`.

| Rota | Função |
| --- | --- |
| `/` | Início: 6 primeiras vagas, cursos, vídeos, "Como funciona" e convite para cadastro |
| `/vagas` | Lista com busca (`?busca=`) e paginação (`?pagina=`, 20 por página) |
| `/vagas/[id]` | Detalhe da vaga e botão para o anúncio original |
| `/cursos/[slug]` | Detalhe do curso e botão de compra |
| `/checkout/[slug]` | Compra simulada |
| `/aluno` | Meus cursos (mock) |
| `/perfil` | Competências verificadas e certificados (mock) |
| `/afiliado` | Explica o programa de afiliados |
| `/afiliado/cadastro` | Cadastro de afiliado |
| `/afiliado/painel` | Resultados do afiliado |
| `/afiliado/novo-link` | Gerar link de divulgação |
| `/afiliado/kit-shorts` | Modelos de texto para Shorts |
| `/s/[codigo]` | Link curto de afiliado: registra e redireciona |
| `/entrar`, `/cadastro` | Só redirecionam para o login e para o cadastro do Keycloak |

Precisam continuar existindo, com o mesmo endereço:

- `/aluno` e `/`: a API e o Keycloak mandam a pessoa para lá depois de entrar e de sair;
- `/s/[codigo]`: links curtos podem já ter sido divulgados;
- `/cursos/[slug]`: destino dos links de afiliado, com parâmetros UTM;
- `/entrar` e `/cadastro`: endereços que alguém pode ter guardado.

## 5. Funcionalidades (comportamento do front antigo)

O front novo manteve esse comportamento, com as mudanças das notas das seções 7 e 8. A foto de perfil (5.8) é nova.

### 5.1 Conta e login

- "Entrar", "Cadastrar" e "Sair" seguem o fluxo da seção 3.3.
- A cada troca de página, o front pergunta `/auth/eu`. Enquanto não tem resposta, não mostra nem "Entrar" nem o nome, para não exibir a informação errada.
- Logado: mostra o primeiro nome, com link para a área do aluno, e "Sair". Deslogado: "Entrar" e "Cadastrar".

### 5.2 Vagas

- Vêm da API, sem guardar cópia no front: cada página busca na hora. (No front novo, desde 07/12/2026, o servidor do site guarda a última lista por 30 minutos e a mostra enquanto a API acorda; veja `contexto/03-decisoes.md`.)
- A busca do front leva para `/vagas?busca=texto`, que chama a API com o mesmo termo. A API procura só no título.
- A paginação é feita no front: 20 por página. Um número de página fora do limite vira a primeira ou a última. Busca e página ficam no endereço.
- Com busca, mostra quantas vagas encontrou. Sem resultado: "Nenhuma vaga com esse texto no título", com sugestão de outra palavra.
- O início mostra as 6 primeiras vagas.
- Cartão de vaga: título, empresa, selo "Home office", contrato (CLT ou PJ, só quando a palavra aparece no título ou no resumo) e salário, quando informado.
- Detalhe: título, empresa, local, selo "100% remota", salário, resumo, vídeos ligados à vaga e o botão "Candidatar-se no site da vaga", que abre o `link`.
- Se a API falhar ou não houver vagas, aparece o aviso "As vagas estão sendo atualizadas". Erro e lista vazia aparecem iguais.
- O catálogo é trocado a cada 6 h. Um `id` antigo passa a dar 404. (Desde 06/12/2026, a cada semana e meia, com as vagas guardadas no banco da API.)

### 5.3 Cursos (mock)

- 3 cursos de exemplo (apêndice). Cada um tem área, nível, horas, preço, autor, módulos com número de aulas, aprendizados e competências.
- Detalhe do curso: total de aulas (soma dos módulos), resumo rápido (horas, aulas, nível e "Certificado incluso"), conteúdo, autor, vídeos ligados ao curso e botão de compra, que leva a `/checkout/[slug]`.
- Não existe página com a lista de todos os cursos: eles só aparecem no início.

### 5.4 Compra (simulada)

- Formulário com nome, e-mail e forma de pagamento (Pix ou cartão, só como escolha), mais um resumo com curso, horas e total. Aviso: "Pagamento de demonstração: nada é cobrado."
- Ao confirmar, registra uma venda com o preço do curso e, se existir, o código do link de afiliado guardado no cookie (seção 5.6). Depois, manda para `/aluno`.
- Os dados digitados não são guardados nem validados, e a compra não cria matrícula.

### 5.5 Área do aluno, perfil e certificados (mock)

- Mostram sempre a aluna de exemplo "Maria Exemplo", para qualquer pessoa, logada ou não.
- Meus cursos: cada matrícula tem progresso de 0 a 100. Com 100, o curso aparece como "Concluído", com o botão "Rever curso"; abaixo disso, "Em andamento", com "Continuar". Os dois botões levam à página do curso, porque não existe tela de aulas.
- Perfil: competências verificadas (as competências dos cursos com certificado, sem repetição) e certificados com curso, data de emissão, horas e código.

### 5.6 Programa de afiliados (em memória, no servidor do front)

- **Cadastro:** nome e e-mail obrigatórios. Cria o afiliado e grava o cookie `afiliado_id` (1 ano, httpOnly). O afiliado é reconhecido por esse cookie, não pelo login.
- **Acesso:** o painel e a tela de gerar link mandam para o cadastro quem não tem o cookie.
- **Gerar link:** a pessoa escolhe o curso, a origem (YouTube Shorts, Instagram, WhatsApp ou Outro) e, se quiser, o id do Short. O sistema gera um código de 6 caracteres e mostra o link curto `{SITE}/s/{codigo}`, com botão de copiar.
- **Link curto `/s/{codigo}`:**
  - código que não existe: leva para o início, sem gravar nada;
  - código válido: conta um clique, grava o cookie `link_de_afiliado` com o código (30 dias, httpOnly) e leva para `/cursos/{slug}?utm_source={origem}&utm_medium=afiliado&utm_campaign={codigo}`, mais `&utm_content={idDoVideo}` quando há vídeo;
  - um clique novo substitui o anterior: o último link leva a venda.
- **Comissão:** só existe se o link guardado no cookie for do **mesmo curso** comprado. Valor = preço × percentual do afiliado. Começa "pendente"; no painel, o botão "Aprovar (teste)" muda para "aprovada".
- **Painel:** total de cliques, vendas, comissão pendente e comissão aprovada; tabela de links (curso, origem, vídeo, link curto com copiar, cliques e vendas); lista de comissões com o status.
- **Página do programa:** 3 passos e a regra da comissão, com os valores lidos da configuração e o aviso de que são "valores de exemplo, ainda em definição".
- **Kit para Shorts:** 5 modelos de texto (apêndice), cada um com botão de copiar e o selo "Exemplo", mais a dica de usar o link curto no comentário fixado, na bio ou falado no vídeo, porque links na descrição de Shorts nem sempre ficam clicáveis.
- Afiliados, links, cliques, vendas e comissões somem quando o servidor do front reinicia.

### 5.7 Vídeos (YouTube Shorts)

- Cada vídeo tem id do YouTube, título, área e, se houver, o curso e a vaga ligados.
- Aparecem no início (todos), no curso (os do curso) e na vaga (os da vaga). Sem vídeos, a seção não aparece.
- O player só carrega depois do clique, pelo `youtube-nocookie.com`, com reprodução automática. Vídeo "em breve" não toca.
- Não há integração com a API do YouTube.

### 5.8 Foto de perfil (front novo, 06/12/2026)

- Fica em `/perfil`, com "Enviar foto", "Usar a câmera" (no celular, abre a câmera da frente), "Trocar foto" e "Remover foto".
- Aceita JPG ou PNG de até 5 MB. Antes de enviar, o navegador reduz a foto para 640 px no lado maior, em JPG.
- A API guarda uma foto por pessoa, ligada à conta do Keycloak. Ela continua lá depois de sair e entrar de novo.
- A foto aparece no menu lateral da área do aluno e conta no "Complete seu perfil". Sem foto, aparece o avatar vazio.
- Mensagens de erro: "Use uma foto JPG ou PNG.", "A foto pode ter até 5 MB. Escolha uma menor.", "Sua sessão terminou. Entre de novo para mudar a foto." e, sem resposta da API, "Não conseguimos mudar sua foto agora. Tente de novo daqui a pouco."

## 6. Modelos de dados do front

```ts
type NivelDoCurso = 'Primeiro emprego' | 'Júnior' | 'Pleno'

interface Modulo {
  titulo: string
  quantidadeDeAulas: number
}

interface Curso {
  slug: string
  titulo: string
  resumo: string
  descricao: string
  area: string
  nivel: NivelDoCurso
  duracaoEmHoras: number
  preco: number
  autor: string
  modulos: Modulo[]
  aprendizados: string[]
  competencias: string[] // o que o certificado do curso comprova
}

interface Matricula {
  cursoSlug: string
  progressoEmPorcentagem: number // de 0 a 100
}

interface Certificado {
  codigo: string
  cursoSlug: string
  emitidoEm: string // AAAA-MM-DD
}

interface Aluno {
  nome: string
  email: string
  matriculas: Matricula[]
  certificados: Certificado[]
}

interface VideoShort {
  idDoYoutube: string // o código depois de /shorts/ no endereço
  titulo: string
  area: string
  cursoSlug?: string
  vagaId?: string
  emBreve?: boolean // vídeo ainda não gravado: não toca
}

type OrigemDaDivulgacao = 'youtube_shorts' | 'instagram' | 'whatsapp' | 'outro'
type StatusDaComissao = 'pendente' | 'aprovada' | 'paga' // "paga" ainda não é usado

interface Afiliado {
  id: string
  nome: string
  email: string
}

interface LinkDeAfiliado {
  codigo: string // o link curto fica /s/[codigo]
  afiliadoId: string
  cursoSlug: string
  origem: OrigemDaDivulgacao
  idDoVideo?: string
}

interface Clique {
  codigoDoLink: string
  criadoEm: string
}

interface Venda {
  id: string
  cursoSlug: string
  valor: number
  codigoDoLink?: string // vazio quando a venda não veio de afiliado
  criadaEm: string
}

interface Comissao {
  vendaId: string
  afiliadoId: string
  valor: number
  status: StatusDaComissao
}
```

## 7. Comportamentos do front antigo a revisar

1. A compra não cria matrícula, e os dados do formulário são descartados.
2. Uma venda de outro curso, feita com o cookie de um link, conta como "venda" desse link no painel, mas não gera comissão.
3. Todo acesso ao link curto conta como clique: recarregar a página ou robôs também contam.
4. Erro da API e "nenhuma vaga" aparecem iguais.
5. `/aluno` e `/perfil` abrem sem login e mostram a aluna de exemplo para todo mundo.
6. A taxa da plataforma (10%) só aparece no texto e não entra em nenhum cálculo. O status "paga" nunca é usado.
7. O afiliado fica preso ao navegador: limpar os cookies faz perder o acesso ao painel.
8. O perfil diz que é "o perfil que as empresas veem quando você se candidata", mas a candidatura acontece no site da vaga, e nenhuma empresa vê esse perfil.
9. Não há páginas próprias de 404 e de erro. "Sobre", "Perguntas frequentes" e "Contato" aparecem no rodapé, mas não têm página.
10. Uma vaga que saiu do catálogo cai no 404 genérico, mesmo quando o link dela circulou no WhatsApp.

**No front novo:** o 4 foi resolvido ("API fora do ar" e "nenhum resultado" aparecem diferentes), o 5 também (a área do aluno pede login e mostra o nome e o e-mail de quem entrou, com os exemplos marcados), o 9 em parte (há páginas de 404 e de erro, e o rodapé ficou sem os três links, como solução provisória) e o 10 também (tela própria, com busca e vagas recentes). O que depende do dono continua marcado com `// DECISÃO EM ABERTO:`.

## 8. O que falta construir

**Sem decisão pendente:** tudo desta lista foi feito no front novo (05 e 06/12/2026).

- lista de cursos (`/cursos`) e página de vídeos (`/videos`);
- tela de compra confirmada, em vez de mandar direto para `/aluno`;
- página de cada certificado;
- páginas de 404, de erro e de carregamento;
- tela própria para vaga que não existe mais, com busca e vagas parecidas (no lugar das parecidas, ficaram as vagas mais recentes);
- diferença entre "API fora do ar" e "nenhum resultado";
- validação dos formulários, com mensagens em português;
- proteger `/aluno` e `/perfil`: quando `/auth/eu` devolver 401, levar para "Entrar".

**Depende de decisão do dono do projeto:**

- regra para ligar vaga e curso (a vaga não traz competências; ex.: comparar palavras do título com a área do curso);
- percentuais, prazo de atribuição e regras de saque;
- se uma venda de outro curso conta para o link;
- meio de pagamento;
- conteúdo das páginas institucionais e canal de contato.

**Depende de mudança na API:**

- afiliados guardados em banco e reconhecidos pelo login, em vez do cookie;
- cursos, matrículas e certificados vindos da API;
- o resto dos dados reais da área do aluno (a foto de perfil já vem da API desde 06/12/2026);
- pagamento real.

## 9. Regras de produto e de conteúdo

- Tudo em português do Brasil, com linguagem simples.
- **Proibido** prometer emprego, salário, aprovação ou ganho ("garantido", "ganhe R$ X", "seja contratado em X dias", "renda extra garantida").
- Sem truques de pressão: contador regressivo, "só hoje" ou número inventado.
- Dado de exemplo sempre identificado como "Exemplo".
- A candidatura acontece no site original da vaga, e o site avisa isso antes.
- Afiliados: valores "em definição" e o aviso "Os ganhos dependem das vendas realizadas".
- Compra de demonstração: deixar claro que nada é cobrado e **não pedir dados de cartão**, porque alguém pode digitar dados reais.
- Links curtos e parâmetros UTM não podem quebrar.

## 10. Regras técnicas (não visuais)

- **TypeScript em tudo.** Nenhum arquivo `.js`, `.jsx`, `.mjs` ou `.cjs` escrito por nós. Nada de `any`.
- As telas nunca leem os dados de exemplo direto: chamam funções de serviço (`buscarVagas()`, `buscarCursoPorSlug(slug)` etc.). Quando o backend existir, só os serviços mudam.
- Marque o que é temporário com `// MOCK:` e o que depende do dono com `// DECISÃO EM ABERTO:`.
- Nomes em português, código simples de ler e comentários só para explicar o porquê.
- Não decidir sozinho nenhum item em aberto, não criar funcionalidades que não foram pedidas e não instalar bibliotecas sem pedir.
- **Atenção à escolha da stack:** a compra simulada, o link curto `/s/[codigo]` e os cookies httpOnly dos afiliados rodavam no servidor do Next.js. Se o novo front não tiver servidor próprio (ex.: React + Vite puro), essa lógica precisa ir para a API.

## 11. Decisões em aberto

A lista fica em `decisoes-em-aberto.md`, com o que o dono já decidiu e o que surgiu depois. A desta seção foi para lá em 05/12/2026; desde então, a hospedagem e o banco ganharam uma solução provisória (Vercel e Render, no plano gratuito).

## 12. Como rodar o backend

Requisitos: JDK 21 ou mais novo e o Keycloak 26 extraído na pasta `keycloak`, ao lado da pasta da API (`ProjetoClaudio/keycloak`). O banco é o PostgreSQL 17 portátil em `ProjetoClaudio/postgres` (`contexto/06-como-rodar-e-testar.md`, "Banco desta máquina"). Sem ele preparado, a API usa um H2 na pasta `dados/`, e o Keycloak, o H2 dele. Na máquina de desenvolvimento, o Java não está no PATH (veja `contexto/06-como-rodar-e-testar.md`).

1. `caminho-remoto-api\keycloak\iniciar-keycloak.cmd` (porta 8180). Console em http://localhost:8180, usuário `admin` e senha `admin`, só nesta máquina. No Keycloak publicado, a senha é outra (`contexto/07-pendencias.md`, "Cuidados").
2. Na pasta da API: `iniciar-api.cmd` (porta 8080), que liga o banco, acha o JDK e passa a opção por causa do Avast. É o mesmo que `./mvnw spring-boot:run -Dspring-boot.run.jvmArguments="-Djavax.net.ssl.trustStoreType=Windows-ROOT"`.
3. Suba o front na porta 3000 (`npm run dev`), ou mude os endereços da seção 3.4. Para ver o site sem a API, use a API falsa (`npm run api-falsa`, em `ferramentas/README.md`).

- A chave do Jooble Brasil fica na variável `JOOBLE_API_KEY`. Sem ela, a API sobe normalmente e `/vagas` devolve uma lista vazia.
- Abrir `http://localhost:8080` direto mostra 401: é normal.
- Testes da API: `./mvnw test`. Eles não precisam do Keycloak, de internet nem de banco instalado (usam um H2 na memória).

## Apêndice: dados de exemplo

**Configuração dos afiliados** (`// DECISÃO EM ABERTO:` todos os valores são de exemplo)

| Item | Valor |
| --- | --- |
| Percentual do afiliado | 30% do preço do curso |
| Taxa da plataforma | 10% (só aparece no texto) |
| Prazo de atribuição | 30 dias |
| Tamanho do código do link | 6 caracteres |
| Cookie do afiliado | `afiliado_id`, 1 ano |
| Cookie de atribuição | `link_de_afiliado`, 30 dias |

**Cursos** (todos com autor "Equipe Caminho Remoto")

| Slug | Título | Área | Nível | Horas | Aulas | Preço | Competências |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `atendimento-ao-cliente-remoto` | Atendimento ao Cliente Remoto | Atendimento | Primeiro emprego | 12 | 26 | R$ 197,00 | Atendimento ao cliente, Comunicação escrita, Ferramentas de helpdesk |
| `assistente-administrativo-digital` | Assistente Administrativo Digital | Administrativo | Júnior | 16 | 28 | R$ 247,00 | Planilhas, Organização administrativa, Comunicação escrita |
| `dados-para-iniciantes` | Dados para Iniciantes | Dados | Júnior | 20 | 30 | R$ 297,00 | Planilhas, Análise de dados básica, Visualização de dados |

Resumo, descrição, módulos e aprendizados completos estão em `data/cursos.ts` do front antigo.

**Aluna de exemplo:** Maria Exemplo (maria@exemplo.com.br). Matrículas: Atendimento ao Cliente Remoto (100%) e Assistente Administrativo Digital (45%). Certificado `CR-2026-000123`, de Atendimento ao Cliente Remoto, emitido em 21/10/2026.

**Vídeos** (todos "em breve")

| Id | Título | Área | Curso |
| --- | --- | --- | --- |
| `EXEMPLO0001` | Como funciona um atendimento remoto? | Atendimento | `atendimento-ao-cliente-remoto` |
| `EXEMPLO0002` | Como organizar uma rotina de trabalho em casa? | Administrativo | `assistente-administrativo-digital` |
| `EXEMPLO0003` | Por onde começar a estudar análise de dados? | Dados | `dados-para-iniciantes` |

**Modelos do kit para Shorts**

- Título: "O que estudar para trabalhar de casa em [área]"
- Título: "3 coisas que vagas remotas de [área] costumam pedir"
- Descrição: "Neste vídeo eu mostro o que costuma aparecer nas vagas home office de [área] e um curso para estudar esses temas. Link: [seu link curto]"
- Comentário fixado: "O curso que comentei no vídeo está aqui: [seu link curto]"
- Hashtags: "#homeoffice #trabalhoremoto #vagasremotas #qualificacao #shorts"