# Decisões

## Do dono (05/12/2026)

| Assunto | Decisão |
| --- | --- |
| Plano (`docs/plano-proposto.md`) | Aprovado |
| Estilo | CSS Modules, sem biblioteca |
| Lint | Biome (`biome.json`, com a regra que proíbe `any`) |
| Tema do Keycloak | Tema comum, só FreeMarker e CSS |
| Perguntas do plano | Seguir o design, como solução provisória marcada com `// DECISÃO EM ABERTO:` |
| Organização | Manter a arquitetura de pastas sempre completamente organizada |
| GitHub | Enviar para `Matheus-Ueti/caminho-remoto` |
| Movimento reduzido (06/12/2026) | Versão suave: com `prefers-reduced-motion`, nada se desloca, mas as chegadas esmaecem, a anotação se escreve e o "PASSO" é datilografado. Antes, nada se mexia, e o dono não via as animações no próprio computador |
| Login (06/12/2026) | Arrumar o login, mudando o projeto se preciso. O dono autorizou baixar o Keycloak 26.8.2 do GitHub oficial para `ProjetoClaudio/keycloak` |
| Testes automatizados (06/12/2026) | Todo teste automatizado fica no projeto. Bibliotecas escolhidas: **Vitest** (com Testing Library e jsdom) e **Playwright** |
| Vagas no site publicado (06/12/2026) | **Hospedar a API Java no Render**, no plano gratuito, e apontar a Vercel para ela. A outra opção, buscar as vagas direto no Jooble pela Vercel, foi descartada: repetiria no front o que a API já faz, e o login vai precisar da API hospedada de qualquer jeito |
| Login no site publicado (06/12/2026) | "Va testando e completando ate a autenticação dar certo ... faça as coisas sem a minha permissao". Feito com o Keycloak e um banco Postgres no Render (plano gratuito) e a Vercel repassando `/api` para a API. O domínio próprio continua em aberto |
| Vagas (06/12/2026) | "Nao precisa atualizar a api a cada 6 horas, pode ser a cada uma semana e meia". Para valer de verdade no Render (a API começa do zero cada vez que acorda), as vagas passaram a ficar guardadas no banco da API |
| Foto de perfil (06/12/2026) | Guardar a foto no banco de dados. Escolhido: o Postgres do Render que já existia para o Keycloak, numa área só da API (`api`). Bibliotecas aprovadas na API: `spring-boot-starter-jdbc`, o driver do PostgreSQL e o H2 |
| Ícone de início (07/12/2026) | "Ao invés da tela de início ser clicar em cima do Caminho Remoto, quero que você crie um ícone de início". A casinha no cabeçalho leva ao início, e o nome do site deixou de ser link |
| API dormindo no site publicado (07/12/2026) | "Arrume a api lá dentro da aplicação no Render ... se puder arrumar eu aceito" e "a api não tá retornando lá no vercel, tente arrumar isso". Feito com a saída recomendada de `07-pendencias.md`: o site guarda a última lista de vagas. As outras duas (acesso automático e plano pago) continuam possíveis para o login |
| Banco nesta máquina (07/12/2026) | "Arrume um banco isolado que eu tenha acesso, e consiga gerenciar login, senha etc. Baixe ele no meu computador ... tenha acesso total". Feito com o PostgreSQL 17 portátil e o pgAdmin, sem instalar serviço (a conta do Windows não é administradora) |

As perguntas do plano ficaram assim, todas provisórias:

- **Vaga que saiu do catálogo:** busca + vagas mais recentes.
- **Área do aluno:** nome e e-mail reais do `/auth/eu`; o resto é exemplo, com aviso e selo.
- **Certificado:** página pública.
- **Rodapé:** sem "Sobre", "Perguntas frequentes" e "Contato".
- **Nome:** "Caminho Remoto", só em `src/configuracao/site.ts`.

## Técnicas, tomadas na construção

Cada uma segue as regras do `CLAUDE.md`. Nenhuma decide um item em aberto.

### Estrutura

- **Código em `src/` e rotas em dois grupos.** `(site)` para o que é público e `(area-do-aluno)` para o que precisa de login. Cada grupo tem o seu layout, e a proteção fica só no segundo.
- **`/afiliado` no grupo público e `/afiliado/*` na área do aluno.** O design põe o painel de afiliado no menu da área do aluno, e `telas.md` diz que ele precisa de login. A página que explica o programa continua aberta.
- **Um componente por arquivo, com o `.module.css` ao lado,** agrupados por assunto (`componentes/vagas/`, `componentes/perfil/`...). Peças gerais ficam em `componentes/ui/`.
- **Tudo o que é temporário em `src/dados-mock/`,** lido só pelos serviços: os dados de exemplo e a memória do servidor.

### Sessão e login

- **Uma consulta ao `/auth/eu` por troca de página,** num provedor compartilhado (`ProvedorDaSessao`) que o cabeçalho e a proteção da área do aluno usam. Enquanto não há resposta, o cabeçalho não mostra nem "Entrar" nem o nome. Nas trocas seguintes, ele mantém o último estado conhecido, para não piscar.
- **Três estados: logado, deslogado e fora do ar.** "Fora do ar" não é "deslogado": a área do aluno mostra "Não conseguimos confirmar seu login agora" com "Tentar de novo", em vez de mandar a pessoa para uma API que não responde.
- **Sem login, a área do aluno leva direto para o login da API,** com `location.replace`, para a página protegida não ficar no histórico.

### Dados

- **Os dados da área do aluno são carregados no navegador** (`useCarregamento`). Hoje são exemplos, mas quando vierem da API vão precisar do cookie de sessão, que o servidor do front não recebe em produção. Assim, quando a API existir, só os serviços mudam.
- **As vagas são buscadas no servidor do front,** porque `/vagas` é pública e não precisa de cookie.
- **A resposta das vagas separa os casos:** encontradas, nenhum resultado, removida (404) e fora do ar. Na busca, a tela ainda separa "nenhuma vaga com esse texto", "nenhuma vaga com esses filtros" e "catálogo vazio".
- **O curso sugerido na página da vaga é o primeiro do catálogo,** com o selo "Exemplo", até existir a regra que liga vaga e curso. O vídeo da lateral é o da vaga ou, se não houver, o do curso sugerido.

### Busca de vagas

- **Contrato e nível saem de palavras do anúncio:** primeiro o título, depois o resumo, sem acento e com palavras inteiras.
- **O estado sai do fim do campo `local`** ("Cidade, UF"). Sem estado, a vaga vale para o Brasil todo e aparece em qualquer filtro de estado.
- **Filtros e página ficam no endereço,** com o nível como `estagio`, `junior` ou `pleno`. O painel de filtros usa `useOptimistic`, para a escolha aparecer na hora enquanto a lista carrega.
- **Todos os 27 estados no filtro.** O design listava só os presentes nas vagas de exemplo.
- **A busca funciona sem JavaScript:** formulário GET com os filtros em campos escondidos.
- **"Limpar" tira os filtros e mantém a busca,** como no protótipo.
- **Paginação com reticências acima de 7 páginas** (1 … 4 5 6 … 12), para caber no celular.

### Afiliados e compra

- **Memória no `globalThis`,** para não zerar quando o Next recarrega arquivos em desenvolvimento.
- **Código do link com 6 caracteres sem letras parecidas** (sem 0/o, 1/l/i), fácil de falar num vídeo.
- **Link curto mostrado sem o `http://`,** e copiado completo.
- **"Aprovar (teste)" é um formulário com ação de servidor,** e cada afiliado só aprova as próprias comissões.
- **A compra não pede dados de cartão:** Pix ou Cartão são só uma escolha. A confirmação avisa que a compra ainda não libera o curso na área do aluno.

### Telas e visual

- **Funções desenhadas que ainda não existem usam o `BotaoEmBreve`** (baixar PDF do currículo, excluir conta...): o clique avisa que ainda não está disponível, em vez de fingir que funcionou.
- **"Baixar PDF" do certificado abre a impressão do navegador,** como no front antigo, com CSS de impressão que esconde cabeçalho, rodapé e botões.
- **Menu do celular aberto:** não havia desenho. Virou um cartão de papel que desce do cabeçalho e fecha ao trocar de página ou apertar Esc.
- **O convite "Crie sua conta grátis" some para quem está logado.** No lugar fica só o espaço antes do rodapé.
- **O aviso "As candidaturas acontecem no site original de cada vaga" fica no rodapé de todas as páginas,** e não só no início.
- **404 e erro no estilo do Aviso do login:** colagem ao fundo e cartão branco.

### CSS

- **CSS global só para cores, papéis rasgados e todas as animações.** O CSS Modules renomeia os `@keyframes` de cada arquivo, então as animações não podem ficar nos módulos.
- **Quando um componente ajusta outro,** a regra usa duas classes (ex.: `.cabecalho .soNoComputador`). Assim ela vence, venha o CSS do outro componente antes ou depois.
- **Chips de 36 px têm a área de toque estendida até 44 px** por um `::after`. O desenho continua igual e a regra de acessibilidade é cumprida.
- **Imagens com `next/image`,** que no celular entrega versões menores dos ícones de 640 px.

### Animações da página inicial (06/12/2026)

- **Presas à rolagem, e não a um tempo.** É o mesmo jeito que o site já usava para papéis, fitas e carimbos (`animation-timeline: view()`). Não precisa de JavaScript nem de biblioteca, e a cena anda junto com o dedo, como um stop-motion.
- **O cartão inteiro é a referência da cena** (`view-timeline: --montagem`), e não cada peça. Assim o papel, a fita, o recorte e o carimbo seguem uma ordem fixa. Com a referência em cada peça, um carimbo pequeno no alto do cartão bateria antes de o papel terminar de cair.
- **Na faixa de vídeos, a referência é a faixa.** Ela rola para o lado, e um `view()` lá dentro media essa rolagem: as animações dos cartões de vídeo nunca rodavam. Esse problema já existia antes desta mudança.
- **A escrita do título acompanha o bloco anotação + título.** Presa só à anotação, ela aparecia pela metade ("do jeito mais si") ao abrir a página numa tela de notebook, com o "Como funciona" no pé da tela.
- **A profundidade da colagem só fica parada no fim dentro do `@supports`.** Fora dele, a animação dura 0 s e, sem preenchimento, não muda nada. Com preenchimento, as peças ficariam deslocadas nos navegadores sem suporte.

### Datas, status e detalhes

- **Datas sempre no horário de Brasília.** Momentos com fuso (ex.: a hora de uma venda) viram a data de Brasília; datas sem hora valem pelo dia escrito.
- **`loading.tsx` só em `/vagas/[id]`.** Em todo o grupo, ele fazia as páginas inexistentes responderem 200 em vez de 404.
- **"Abrir conta de login" leva ao console de conta do Keycloak,** pela variável `NEXT_PUBLIC_CONTA_DE_LOGIN_URL`. Ainda precisa do ok do dono (está em `07-pendencias.md`).

### Tema do Keycloak

- **Herda do tema `base`, com o próprio `template.ftl`,** cuja macro aceita os mesmos parâmetros do `base`. Assim, as telas não desenhadas também ficam com o visual de papel.
- **Sem JavaScript.** O botão "Mostrar senha" ficou de fora.
- **Endereço do site e dos termos em `theme.properties`.** Sem endereço dos termos, a frase do cadastro fica sem link.
- **Mensagens de erro reescritas no tom do site,** em `messages_pt_BR.properties`.
- **Testado no Keycloak 26.8.2 (06/12/2026).** O realm da API passou a nascer com o tema (branch `login-com-o-front-novo` da API). O teste corrigiu a borda dos campos com erro (a regra `.cr-cartao input[type=...]` pesava mais) e a área de toque dos links do rodapé do cartão.

### Testes (06/12/2026)

- **Pasta `testes/` fora do `src/`,** para não misturar com rotas e componentes: `unidade/` (Vitest, espelhando as pastas de `src/`), `navegador/` (Playwright com a API falsa) e `login-real/` (Playwright com o Keycloak de verdade).
- **Playwright com o Chrome instalado** (`channel: 'chrome'`): não precisa baixar navegador.
- **Testes no navegador em portas próprias** (site 3099, API falsa 8099) e com um build de produção numa pasta separada (`.next-testes`, pela variável `PASTA_DO_BUILD` no `next.config.ts`). Assim eles rodam com o site, a API e o Keycloak de pé, sem trocar o build do site. Para isso, a API falsa passou a aceitar `PORTA` e `ORIGEM_DO_FRONT`.
- **O login real tem configuração própria** (`testes/login-real/playwright.config.ts`) e não sobe nada: confere antes se o site, a API e o Keycloak estão rodando. Cada execução cria uma conta nova no Keycloak local, com e-mail `@example.com`.
- **`vitest.config.mts`:** com `.ts`, o Vite avisa que lê o arquivo como CommonJS, porque o `package.json` não tem `"type": "module"`. O `.mts` é TypeScript e entrou no `tsconfig`.
- **O `tsconfig` já lista as pastas de tipos do build dos testes.** Sem elas, o `next build` reescrevia o arquivo inteiro.

### Hospedagem (06/12/2026)

- **API no Render por Docker.** A Vercel não roda Java. O `Dockerfile` da API compila com a imagem oficial do Maven (`maven:3-eclipse-temurin-21`), em vez do `mvnw`, que precisaria baixar o Maven dentro da imagem. A segunda etapa leva só o JRE 21.
- **`-XX:MaxRAMPercentage=75`:** o plano gratuito tem 512 MB. A JVM usa no máximo 75% disso e deixa o resto para o próprio Java e o sistema.
- **`server.port=${PORT:8080}`:** o Render informa a porta pela variável `PORT`. Nesta máquina, nada muda.
- **Região Virginia:** a mesma das funções da Vercel, que é de onde sai o pedido das vagas.
- **Health check em `/vagas`:** o Render só considera a API no ar quando a rota das vagas responde.
- **Serviço ligado ao GitHub,** pela conexão que a conta do Render já tinha: cada push na branch publica sozinho.
- **`NEXT_PUBLIC_API_URL` como "Config", não "Secret":** é um endereço público, que vai para o navegador de qualquer jeito. Vale em Production e Preview, para as prévias das branches também mostrarem as vagas.
- **Redeploy sem o cache do build:** as variáveis `NEXT_PUBLIC_` entram no site na hora do build.
- **O código de verificação da Vercel e a chave do Jooble foram digitados pelo dono.** O Claude não digita senhas, chaves nem códigos de verificação.

### Login no site publicado (06/12/2026)

- **A Vercel repassa `/api` para a API,** em vez de um domínio próprio com o site e a API embaixo dele. O cookie da sessão (`SameSite=Lax`) não passa entre `vercel.app` e `onrender.com`; com o repasse, ele é do próprio site. Não precisa comprar domínio nem mexer na segurança da API (o cookie continua `Lax` e `HttpOnly`, agora também `Secure`).
- **Keycloak no Render por Docker, com Postgres.** O plano gratuito não tem disco que sobreviva a uma reinicialização: sem banco, as contas sumiriam a cada vez que o Keycloak dorme. O Postgres gratuito do Render é o único banco que dá para criar pelo mesmo `render.yaml`, mas vence em 30 dias.
- **Tudo do Keycloak no `render.yaml` (Blueprint),** com as senhas geradas pelo Render (`generateValue` e `fromDatabase`). Nenhuma senha foi digitada pelo Claude nem fica no repositório.
- **O tema vem do repositório do front** na hora do build da imagem, em vez de uma cópia na API: um lugar só para mudar.
- **Memória do Keycloak:** heap de 192 MB, só o compilador C1 e cache local. Medido perto de 430 MB, dentro dos 512 MB do plano.
- **O realm usa marcadores `${VAR:padrão}`** para o segredo e os endereços. Nesta máquina, os padrões são os de antes; no Render, vêm das variáveis.
- **Variáveis da Vercel e da API como "Config",** porque são endereços públicos. O único segredo (`KEYCLOAK_CLIENT_SECRET`) fica no grupo `caminho-remoto-login` do Render.

### Foto de perfil (06/12/2026)

- **A foto fica no banco, em bytes, e não num serviço de arquivos:** é uma por pessoa e pequena (cerca de 100 KB), e o banco já existia. Um serviço de arquivos seria mais uma conta e mais um segredo.
- **Reduzida no navegador antes de enviar** (640 px no lado maior, JPG com qualidade 0,85, fundo branco no lugar da transparência): o envio fica rápido no celular e ocupa pouco do banco gratuito. A API não redimensiona: abrir a imagem no servidor gasta memória, e o plano gratuito tem 512 MB.
- **A API confere o formato pelos primeiros bytes** (JPG ou PNG) e devolve a foto com esse tipo; o tipo informado pelo navegador não vale. O limite da API é 2 MB, lido sem pôr o arquivo inteiro na memória.
- **A dona da foto vem da sessão** (o `sub` do Keycloak, o mesmo `id` do `/auth/eu`). Não há id no endereço, então ninguém pede a foto de outra pessoa.
- **As tabelas são criadas pela `PreparacaoDoBanco` ao subir, e não pelo `spring.sql.init`:** com o banco fora do ar (por exemplo, depois de 05/01/2027), a API sobe do mesmo jeito e as vagas continuam funcionando.
- **No Render, o perfil `postgres` do Spring** (`application-postgres.properties`) monta o endereço do banco com as variáveis `BANCO_*`. Nesta máquina e nos testes, o padrão é o H2.
- **A API entrou no `render.yaml`** para receber a senha do banco por `fromDatabase`, gerada pelo Render. O Render aplica o Blueprint a um serviço que já existe quando o nome é o mesmo; por isso o `render.yaml` repete as configurações do painel (região, branch, Dockerfile e health check). A chave do Jooble fica com `sync: false`, só no painel.
- **No front, o `ProvedorDaFotoDePerfil` fica dentro da proteção da área do aluno** e carrega a foto uma vez para o menu lateral, o perfil e o "Complete seu perfil". A foto chega como `blob:`, porque o pedido precisa do cookie da sessão.
- **A porcentagem do perfil espera a foto carregar,** para não pular de 75% para 100% na tela.
- **"Remover foto" foi decisão do Claude,** fora do pedido: sem ele, quem enviasse uma foto errada só poderia trocar, nunca apagar. Pode sair se o dono não quiser.
- **"Usar a câmera" é um campo de arquivo com `capture="user"`:** no celular, abre a câmera da frente; no computador, abre a escolha de arquivo.

### Ícone de início (07/12/2026)

- **A casinha é o primeiro item do menu do computador,** num círculo de 44 px, como os botões só com ícone do design, com `aria-label="Início"` e `title`. Na página inicial, fica preenchida de mostarda (`aria-current="page"`), a cor do sublinhado dos outros itens.
- **No celular, "Início" entrou no menu,** como primeiro item e com a casinha. Em 360 px, um botão a mais ao lado do nome, de "Entrar" e do menu não cabia.
- **Entre 761 e 960 px, o menu e o nome ficam mais juntos** (12 px entre os itens e o nome em 19 px). Sem isso, o nome e "Criar conta" quebravam linha. Antes da casinha, já quebravam entre 761 e 815 px.

### Vagas guardadas no site (07/12/2026)

- **Cache do próprio Next** (`fetch` com `cache: 'force-cache'` e `next.revalidate`), sem biblioteca e sem banco no front.
- **Validade de 30 minutos.** A API só troca as vagas a cada semana e meia. Passada a validade, a lista guardada aparece na hora e o Next pede outra em segundo plano ("stale-while-revalidate"). Só respostas 200 são guardadas: se a API não responder, a lista antiga continua.
- **O limite de 8 s só vale quando não há lista guardada.** No pedido em segundo plano, o Next tira o `signal` (conferido em `next/dist/server/lib/patch-fetch.js`), então esse pedido espera a API acordar.
- **Um item só no cache: o catálogo inteiro** (143 KB, abaixo do limite de 2 MB por item). A busca pelo título e a vaga por id saem dele, com a mesma regra da API: o título em minúsculas contém o texto em minúsculas. Com um item por busca, uma busca nova com a API dormindo ainda falharia.
- **`connection()` antes do pedido,** para `/`, `/vagas` e `/vagas/[id]` continuarem montadas a cada visita. Sem isso, o Next poderia guardar a página inteira, inclusive com o aviso de "fora do ar". Nos testes de unidade, `next/server` é simulado.
- **O login continua esperando o Keycloak e a API acordarem:** cerca de 1 minuto na primeira entrada depois de 15 minutos sem visitas. Só as vagas ficam guardadas.

### Banco nesta máquina (07/12/2026)

- **PostgreSQL, e não outro banco:** é o mesmo do Render, então o Keycloak e a API rodam aqui como lá (perfil `postgres` na API, `KC_DB=postgres` no Keycloak).
- **Versão portátil (zip oficial da EDB), sem instalador e sem serviço do Windows,** porque a conta não é administradora. Fica em `ProjetoClaudio/postgres`, fora dos repositórios, como o Keycloak. A 17 é a linha que o Keycloak 26 suporta, e o zip já traz o pgAdmin 4.
- **Mesmos nomes do Render:** banco `keycloak` e usuário `keycloak`, com as tabelas do Keycloak na área `public` e as da API na área `api`. O administrador do banco é o usuário `postgres`.
- **Só aceita conexões do próprio computador** (`localhost`) e sempre pede senha (`scram-sha-256`). As senhas foram sorteadas pelo gerador seguro do Windows e ficam em `ProjetoClaudio/postgres/acesso.txt`, fora do Git, e no pgpass do Windows (`%APPDATA%\postgresql\pgpass.conf`), que o `psql` e o pgAdmin usam para entrar sem pedir senha.
- **O banco roda numa janela escondida** (`Start-Process -WindowStyle Hidden`). Ligado no mesmo terminal do Keycloak, ele desligaria junto quando o Keycloak recebesse Ctrl+C.
- **Os scripts ficam no repositório da API** (`postgres/` e `iniciar-api.cmd`), ao lado do `iniciar-keycloak.cmd`. O `iniciar-keycloak.cmd` e o `iniciar-api.cmd` ligam o banco sozinhos e, sem o banco preparado, continuam com o H2, como antes.
- **Ordem alfabética do português** (ICU `pt-BR`) e textos em UTF-8.
- **As contas do Keycloak antigo não foram levadas:** as 6 eram de teste (`@example.com`). O H2 continua em `ProjetoClaudio/keycloak/data/h2`, e as fotos e as vagas antigas, em `caminho-remoto-api/dados/`.
- **Logins e senhas das pessoas são gerenciados pelo console do Keycloak,** não direto no banco: o Keycloak guarda só o hash da senha (tabela `credential`). No pgAdmin dá para ver as contas (`user_entity`), as fotos e as vagas.

### Ferramentas

- **A API falsa ficou em `ferramentas/api-falsa/`** (`npm run api-falsa`). Ela não é funcionalidade do site: serve para ver e testar sem a API Java e o Keycloak.
