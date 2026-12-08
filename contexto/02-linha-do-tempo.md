# Linha do tempo (05/12/2026)

## 1. Leitura do handoff

Foi lido todo o material de `D:\Downloads\caminho-remoto-handoff`:

- `CLAUDE.md`: regras do projeto.
- `docs/contexto-funcional.md`, `docs/plano-proposto.md` e `docs/decisoes-em-aberto.md`.
- `docs/design/guia-visual.md` e `docs/design/telas.md`.
- As 12 telas em `docs/design/telas-fonte/*.dc.html`, com o CSS, os textos e os estados de cada uma.
- A imagem de referência e as imagens prontas de `public/assets/`.

Também foram consultados, só para leitura:

- O front antigo (`ProjetoClaudio\caminho-remoto`), de onde vieram os textos completos dos cursos e a lógica dos afiliados.
- A API (`ProjetoClaudio\caminho-remoto-api`), para conferir CORS, rotas, o `/auth/eu` e o realm do Keycloak.

## 2. Perguntas ao dono

O handoff pedia aprovação do plano antes de criar a estrutura. Foram feitas quatro perguntas de uma vez:

| Pergunta | Resposta |
| --- | --- |
| Estilo | CSS Modules |
| Lint | Biome |
| Tema do Keycloak | FreeMarker + CSS |
| As cinco perguntas do plano | Seguir o que o design mostra, marcando cada ponto com `// DECISÃO EM ABERTO:` |

No meio do trabalho, o dono pediu: "Lembre se sempre de manter uma arquitetura de pastas completamente organizada".

## 3. Construção

1. A pasta foi criada e o handoff copiado para dentro dela (`CLAUDE.md`, `docs/`, `ferramentas/`, `public/assets/`).
2. As dependências aprovadas foram instaladas: `next`, `react`, `react-dom`, `typescript`, os tipos e o `@biomejs/biome`.
3. Configuração: `tsconfig.json` estrito (incluindo `noUncheckedIndexedAccess`), `next.config.ts`, `biome.json`, `.gitignore` e `.env.example`.
4. Base do código: CSS global (cores, papéis, animações), tipos por assunto, configuração, utilitários, dados de exemplo e memória do servidor.
5. Serviços: vagas e login (API de verdade), filtros de vagas, cursos, vídeos, aluno, perfil, currículo, pontos, afiliados e compras.
6. Ações de servidor dos formulários (afiliados e compra).
7. Componentes: peças gerais (`ui/`), estrutura (cabeçalho, rodapé, colagem, bordas), sessão, área do aluno e um grupo por assunto.
8. Rotas: grupo público `(site)`, grupo `(area-do-aluno)` e os redirecionamentos.
9. Tema de login do Keycloak em `tema-keycloak/`.
10. Documentação: `README.md`, `CLAUDE.md` e `docs/` atualizados.

## 4. Testes e correções

Os testes foram feitos com uma API falsa na porta 8080 (vagas de exemplo e login simulado) e o build de produção na porta 3000. Como a janela do navegador não aceitava redimensionar, o celular foi simulado com iframes de 390 e 360 px.

Problemas encontrados e corrigidos:

| Problema | Correção |
| --- | --- |
| Opção `recommended` do Biome obsoleta e padrões de pasta antigos | `biome migrate` (virou `preset`) e padrões `!pasta` |
| Biome pedia o elemento `<search>` em vez de `role="search"` | O formulário de busca agora fica dentro de `<search>` |
| Página inexistente respondia 200 em vez de 404 | Um `loading.tsx` em todo o grupo fazia a resposta sair em partes antes do `notFound()`. Agora ele existe só em `/vagas/[id]` |
| Data da comissão aparecia no dia seguinte (venda gravada em UTC) | Datas formatadas no horário de Brasília; datas sem hora lidas ao meio-dia em UTC |
| Nome do site quebrando linha no cabeçalho do celular | Fonte de 19 px até 420 px e menos espaço em "Entrar" |
| "Olá, Ana" quebrando linha no celular logado | Saudação sem quebra de linha |
| Campo com erro perdia a borda vermelha ao receber o foco | Borda vermelha mantida com o foco |
| Coluna de filtros: "PJ" quebra de linha | Mantido, porque o CSS do design faz o mesmo na largura de 260 px |

## 5. GitHub

O dono criou o repositório vazio `Matheus-Ueti/caminho-remoto` e pediu o push. Antes, foi conferido com `git ls-remote` que ele estava vazio. O mesmo endereço era o do front antigo, e a pasta do front antigo ainda aponta para ele.

O primeiro commit (`55d4e9c`) levou 285 arquivos. O segundo (`6f93f88`) trouxe a correção da saudação no celular. O `echo "# caminho-remoto" >> README.md` sugerido pelo GitHub não foi rodado, porque o projeto já tinha um README completo.

## 6. Rodar para ver e esta pasta

O dono pediu para ver o site rodando. Foram subidos o build de produção e a API falsa, agora com login simulado: "Entrar" grava um cookie de sessão e volta para `/aluno`, "Sair" apaga o cookie. A API falsa foi trazida para `ferramentas/api-falsa/`, para continuar existindo. Depois veio o pedido desta pasta de contexto.

## 7. Animações da página inicial (06/12/2026)

O dono pediu: "rode a aplicação, leia as documentações e adicione animações dentro da LP de acordo com a atmosfera do site". Com o site rodando (API falsa e servidor de desenvolvimento), a página inicial ganhou uma colagem que se monta: peças do topo que chegam e ganham profundidade, anotações que se escrevem, cartões que se montam ao entrar na tela e setas que andam no hover. Só CSS, sem biblioteca nova. Detalhes em `docs/design/guia-visual.md` (Animações), as decisões em `03-decisoes.md` e o roteiro de teste em `06-como-rodar-e-testar.md`.

Problemas encontrados no caminho:

| Problema | Correção |
| --- | --- |
| Os cartões da faixa de vídeos nunca animavam: o `view()` media a rolagem da própria faixa | A faixa virou a referência da montagem (`montagem-ao-rolar`) |
| A anotação do "Como funciona" aparecia pela metade ao abrir a página num notebook | A escrita passou a acompanhar o bloco anotação + título |
| As peças da colagem voltavam de repente ao lugar no fim da rolagem | Preenchimento `forwards` na profundidade, dentro do `@supports` |
| Nenhuma animação aparecia no teste | O Windows desta máquina está com movimento reduzido. A regra foi tirada só na aba de teste, e o sistema não foi alterado |

O trabalho foi enviado na branch `animacoes-da-pagina-inicial`, e o dono juntou na `main` pelo PR #1. Ele via as animações no Vercel pelo celular, mas não no computador, por causa do movimento reduzido do Windows. Perguntou se dava para rodar mesmo assim e, entre as opções, escolheu a **versão suave**: com a preferência ligada, nada se desloca, mas as chegadas esmaecem, a anotação se escreve e o "PASSO" é datilografado. A regra mudou no `CLAUDE.md`, no guia visual e em `03-decisoes.md`.

## 8. API de verdade (06/12/2026)

O dono pediu para ligar a API Java (`caminho-remoto-api`) ao site, com a chave da Jooble, e disse que o login podia ficar para depois. O front não precisou mudar: o formato das vagas da API é o mesmo que ele espera, e ele já aponta para `localhost:8080`.

| Problema | Solução |
| --- | --- |
| Java fora do PATH | A API rodou com o JDK 25 que o IntelliJ baixou (`~/.jdks/openjdk-25`) |
| A chave não estava salva no Windows | O dono passou a chave, e ela foi usada só na execução da API, sem ir para arquivo nenhum |
| "Next.js static paths worker exited with code: 3221225794" | O servidor do site tinha perdido o terminal. Ele foi reaberto numa janela própria do PowerShell, assim como a API |
| Login | Não testado: o Keycloak não está instalado |

Resultado: 200 vagas reais no início, em `/vagas` e na página de cada vaga.

## 9. Login de verdade e testes automatizados (06/12/2026)

O dono pediu para enviar a API (o commit `7e4a8e9`, que estava só na máquina, e a correção da pasta do site no README dela) e depois: "tente arrumar a parte de autenticação ... se for preciso altere o projeto". O Keycloak não existia na máquina. Com a autorização do dono, o Keycloak 26.8.2 foi baixado do GitHub oficial (166 MB, soma SHA-1 conferida) e extraído em `ProjetoClaudio/keycloak`. O guia oficial da 26.8 pede o JDK 25, que já estava na máquina.

No meio do trabalho, o dono pediu: "todo e qualquer tipo de testes tipo o jest ou mais algum teste automatizado eu gostaria que voce colocasse dentro do nosso projeto". Entre as opções, escolheu Vitest + Playwright.

| Passo | Resultado |
| --- | --- |
| Tema copiado para `keycloak/themes` e `"loginTheme"` no realm (API) | As quatro telas abriram com o visual do site, sem erro de template |
| Criar conta, entrar, senha errada, sair, página expirada, erro | Tudo funcionou sem mudar a API nem o front |
| Borda vermelha dos campos com erro não aparecia | Regra de erro do tema mais específica |
| Links do rodapé do cartão com 18 px de altura | Área de toque de 44 px |
| Testes de unidade (Vitest) | 112 testes, em `testes/unidade/` |
| Testes no navegador (Playwright) | 20 testes com a API falsa, mais o login real |
| O `next build` reescrevia o `tsconfig.json` ao usar outra pasta de build | As pastas de tipos do build dos testes entraram no `tsconfig` |

Na API, a branch `login-com-o-front-novo` tem a correção do README e o tema no realm. No front, a branch `login-e-testes` saiu da `movimento-reduzido-suave`, que ainda não tinha sido juntada.

## 10. Site publicado com as vagas de verdade (06/12/2026)

O dono perguntou se a autenticação estava funcionando. Estava, nesta máquina: o teste do login real passou de novo. Depois pediu: "dentro do vercel coloque a api com a variavel de ambiente ... a parte da api jogar as vagas de emprego eu quero que vc coloque la". O login no site publicado ficou para depois.

Só a variável não bastava. O site da Vercel busca as vagas pelo servidor dela, que não alcança o `localhost:8080` desta máquina, e a Vercel não roda Java. Foram apresentadas duas saídas: hospedar a API Java ou buscar as vagas direto no Jooble pela Vercel. O dono escolheu **hospedar a API Java**, no Render, no plano gratuito.

| Passo | Resultado |
| --- | --- |
| `Dockerfile`, `.dockerignore` e porta lida da variável `PORT`, na branch `hospedagem-no-render` da API | Os 12 testes da API passaram, e o `.jar` subiu na porta 8098 pela variável `PORT` |
| Serviço `caminho-remoto-api` no Render: Docker, região Virginia, plano Free, health check `/vagas` e publicação a cada push | O dono entrou na conta do Render e colou a chave do Jooble. O Claude preencheu o resto |
| Primeiro deploy, antes da chave | API no ar com 0 vagas. Com a chave, o log mostrou "Vagas atualizadas: 200" |
| `NEXT_PUBLIC_API_URL` na Vercel (Production e Preview) e redeploy | A Vercel pediu um código enviado por e-mail. O dono digitou, e o deploy ficou pronto |
| Primeira visita ao site publicado | "Não conseguimos carregar as vagas agora": a API tinha dormido e leva cerca de 1 minuto para acordar, mais que os 8 s que o site espera |
| Visita com a API acordada | 200 vagas em `/vagas` e 6 na página inicial |

Ficou em aberto o que fazer com a API que dorme. As três saídas estão em `07-pendencias.md`.

Situação das branches no fim do dia: no front, PR #2 (`movimento-reduzido-suave`) e PR #3 (`login-e-testes`) abertos; na API, as branches `login-com-o-front-novo` e `hospedagem-no-render` enviadas, sem PR.

## 11. Login no site publicado (06/12/2026, noite)

O dono juntou os PRs e pediu: "va testando e completando ate a autenticação dar certo, se for preciso crie um dockerfile para subir em um banco ... faça as coisas sem a minha permissao".

O problema principal não era o Keycloak, era o cookie: com o site em `vercel.app` e a API em `onrender.com`, o navegador não manda o cookie da sessão (`JSESSIONID`, `SameSite=Lax`) nas chamadas que o site faz à API. A saída escolhida foi a Vercel repassar `/api/...` para a API: para o navegador, tudo é do próprio site.

| Passo | Resultado |
| --- | --- |
| API: endereço do site, do Keycloak, de retorno do login e cookie só em HTTPS por variável; realm com marcadores `${VAR:padrão}` | Os padrões continuam os desta máquina. Os 12 testes da API passaram |
| Front: `API_URL` (servidor) e `NEXT_PUBLIC_API_URL=/api` (navegador), com o `rewrites` no `next.config.ts` | — |
| Ensaio nesta máquina: Keycloak em modo de produção (8181), API (8097) e build de produção do site (3098), com o teste do login real | Duas falhas, corrigidas (abaixo). Depois, o teste passou inteiro |
| Keycloak com a memória do plano gratuito | Cerca de 430 MB, dentro dos 512 MB |
| `keycloak/Dockerfile`, `keycloak/iniciar-no-render.sh` e `render.yaml` na API | PR #2 da API. O Blueprint criou o banco Postgres, o Keycloak e o grupo com o segredo, todas as senhas geradas pelo Render |
| Variáveis da API no Render e da Vercel | Preenchidas pelo Claude: só endereços. O segredo veio do grupo gerado pelo Render |

As duas falhas do ensaio:

1. **A sessão acabava logo depois do login.** Na primeira tentativa, a pessoa caía no início em vez da área do aluno; com o log detalhado da API, deu para ver a sessão criada e encerrada em seguida. O botão "Sair" usava o `<Link>` do Next, que carrega o endereço antes do clique. Com a API em `/api`, dentro do próprio site, isso chamava `/api/auth/sair` sozinho. Agora endereços da API viram `<a>` comum (`BotaoLink`), com teste.
2. **`/entrar` dava erro 500.** O redirecionamento não aceita endereço relativo (`/api/...`). Agora ele é completado com o endereço do próprio site, com teste.

Também no Render: o Keycloak ligava o modo cluster (portas 7800 e 57800), porque `KC_CACHE=local` estava só na etapa do build da imagem. Corrigido no `Dockerfile`.

Verificação no site publicado:

| Passo | Resultado |
| --- | --- |
| Keycloak no Render | Primeira partida em 226 s (criação das tabelas e importação do realm); as seguintes, em cerca de 70 s |
| Repasse `/api` na Vercel | `/api/auth/eu` responde 401 sem login, e `/entrar` leva a `/api/oauth2/authorization/keycloak` |
| Teste do login real contra o site publicado | Falhou na volta para o site: os dois serviços do Render tinham acabado de reiniciar (às 18:58, pelo merge na `main` da API), e a sessão e o código do login ficam na memória |
| Simulação da volta sem senha (código falso, log detalhado ligado por alguns minutos) | O cookie da sessão (`Secure`, `HttpOnly`, `Lax`) atravessa o repasse; a API achou a sessão; o Keycloak aceitou o segredo da API e recusou só o código falso (`invalid_grant`) |

Depois da primeira rodada, o Claude parou de rodar o teste do login contra o site publicado: ele digita uma senha (de uma conta de teste) num site em produção, e isso fica para o dono. A rodada que falhou criou uma conta de teste `@example.com` no Keycloak publicado.

Para não repetir a falha, o Keycloak passou a publicar só quando a pasta `keycloak/` da API muda (`buildFilter` no `render.yaml`).

## 12. Foto de perfil no banco (06/12/2026, noite)

O dono pediu: "na parte de foto eu conseguisse colocar a minha fotinha e segurar essa informação no banco de dados". Antes de começar, o Claude perguntou duas coisas, e o dono escolheu:

- **Onde guardar:** no Postgres do Render que já existia para o Keycloak, numa área (schema) só da API, a `api`. A outra opção era um Postgres gratuito sem prazo (como o Neon), com a conta criada pelo dono.
- **Bibliotecas na API:** `spring-boot-starter-jdbc`, o driver do PostgreSQL e o H2 (o banco desta máquina e dos testes, sem nada para instalar).

| Passo | Resultado |
| --- | --- |
| API: tabela `api.foto_de_perfil` e as rotas `GET`, `PUT` e `DELETE /perfil/foto`, só para quem está logado | A dona da foto vem da sessão, nunca do endereço. JPG ou PNG, conferido pelos primeiros bytes, até 2 MB. 8 testes novos; os 20 da API passaram |
| Front: `CartaoDaFoto` com "Enviar foto", "Usar a câmera", "Trocar foto" e "Remover foto"; a foto no menu lateral e no "Complete seu perfil" | A foto é reduzida no navegador para 640 px, em JPG (cerca de 100 KB), antes de enviar |
| API falsa com a foto na memória, uma por sessão | Os testes no navegador rodam ao mesmo tempo sem ver a foto um do outro |
| Testes: 18 de unidade e 2 no navegador novos; o teste do login real ganhou a foto | 135 de unidade e 22 no navegador passando |
| Ensaio com a API Java e o Keycloak de verdade (API na 8097, Keycloak na 8181 e o site na 3098, repassando `/api`) | Criar conta, enviar uma foto de 3000 × 2000 px, a API guardar um JPG com menos de 300 KB, sair, entrar de novo, a foto continuar lá e ser removida |
| API com o banco fora do ar | Sobe do mesmo jeito: as vagas respondem, e o log avisa que a foto não vai funcionar até o banco voltar |
| `render.yaml`: a API, criada pelo painel, passou a ser descrita lá | Recebe os dados do banco direto do Render (`fromDatabase`), sem ninguém digitar a senha. As configurações repetem as do painel |

Não deu para testar com um Postgres de verdade nesta máquina (não há Docker). O primeiro teste com o Postgres é o do Render, depois do merge.

Com 8 testes ao mesmo tempo, o `teste:navegador` estourou o tempo em testes que não têm relação com a foto (a máquina estava com o Keycloak e um site rodando). Com 4 (`--workers=4`), os 22 passaram.

O dono também quis ver as contas criadas no site publicado. O Claude não consegue ler esse banco: ele só aceita conexões dos serviços do Render, e o console do Keycloak pede a senha do administrador, que o Claude não digita. O dono tentou `admin` e `admin`, que é só a senha desta máquina. O caminho certo ficou em `07-pendencias.md`, "Cuidados".

## 13. Vagas buscadas a cada semana e meia (06/12/2026, noite)

O dono juntou os PRs da foto de perfil e avisou que o site estava sem nenhuma vaga. Pediu também: "nao precisa atualizar a api a cada 6 horas, pode ser a cada uma semana e meia".

| Passo | Resultado |
| --- | --- |
| Log da API no Render | O Jooble respondeu `429 Daily request limit exceeded`: a chave estourou o limite de pedidos do dia |
| Por quê | As vagas ficavam só na memória. Cada deploy (vários nesse dia) e cada vez que a API acordava no plano gratuito faziam uma busca nova, de até 10 pedidos. O intervalo de 6 horas quase nunca chegava a rodar, porque a API dorme antes |
| Foto de perfil no Render, no mesmo log | Perfil `postgres` ligado, conexão com o Postgres e nenhum aviso da `PreparacaoDoBanco` |
| API: vagas guardadas no banco (`api.vaga` e `api.busca_de_vagas`) | Ao subir ou acordar, usa as guardadas; só busca no Jooble se passou uma semana e meia (`P10DT12H`) ou se não há nenhuma. Acordada, confere de hora em hora |
| API: a chave do Jooble fora das mensagens de erro | O endereço do Jooble leva a chave no fim, e um erro de conexão o mostraria no log do Render |
| API: os testes nunca chamam o Jooble de verdade | `jooble.chave` vazia nos testes, para não gastar o limite |
| Testes da API | 27 passando (7 novos) |
| Front: "atualizadas a cada 6 horas" virou "atualizadas a cada semana e meia" | O texto fica num lugar só (`FREQUENCIA_DAS_VAGAS`, em `configuracao/site.ts`). A lista vazia agora diz "Estamos buscando as vagas de novo. Volte daqui a pouco." |

O site só volta a ter vagas quando o limite do Jooble voltar. A partir daí, a busca fica guardada, e acordar a API não gasta mais pedidos.

## 14. Ícone de início, vagas sem esperar a API e banco nesta máquina (07/12/2026)

O dono pediu: "ao invés da tela de início ser clicar em cima do Caminho Remoto, quero que você crie um ícone de início" e "arrume um banco isolado que eu tenha acesso, e consiga gerenciar login, senha etc. Baixe ele no meu computador se possível e arrume o ambiente ... tenha acesso total". No meio do trabalho vieram mais três pedidos: "arrume a api lá dentro da aplicação no Render ... ela não tá funcionando lá, se puder arrumar eu aceito", "a api não tá retornando lá no vercel, tente arrumar isso" e "vai colocando isso no contexto do docs".

**Ícone de início**

| Passo | Resultado |
| --- | --- |
| A casinha (`casa`, que já existia no `Icone`) num círculo de 44 px, primeiro item do menu do computador, com `aria-label="Início"` | Preenchida de mostarda na página inicial (`aria-current="page"`) |
| No celular, um botão a mais não cabia ao lado do nome, de "Entrar" e do menu em 360 px | "Início", com a casinha, virou o primeiro item do menu do celular |
| O nome "Caminho Remoto" deixou de ser link | `MarcaDoSite` perdeu a opção `link` |
| A 800 px, o nome e "Criar conta" quebravam linha. Antes da casinha, já quebravam entre 761 e 815 px | Entre 761 e 960 px, o menu e o nome ficam mais juntos, e o cabeçalho cabe numa linha a partir de 761 px |
| Testes | 1 novo no computador e 1 no celular |

**A API "sem conexão" no site publicado**

| Passo | Resultado |
| --- | --- |
| `curl` na API e no Keycloak do Render | Os dois responderam, mas em 73 s e 84 s: estavam dormindo (plano gratuito). O site espera 8 s e mostrava "Não conseguimos carregar as vagas agora". Acordada, a API devolveu as 200 vagas guardadas no banco, e `/api/vagas` na Vercel respondeu em 0,3 s |
| Das três saídas de `07-pendencias.md`, a recomendada, e a única grátis que dá para fazer sem o dono: **o site guarda a última lista de vagas** | `servicos/vagas.ts` pede `/vagas` com `cache: 'force-cache'` e validade de 30 minutos. O Next mostra a lista guardada na hora e, passada a validade, pede outra em segundo plano, sem o limite de 8 s: esse pedido acorda a API e guarda a lista nova. Se a API não responder, a lista antiga continua |
| A busca pelo título e a vaga por id saem da mesma lista, como a API faz | Um item só no cache (143 KB, abaixo do limite de 2 MB por item), em vez de um por busca |
| `connection()` antes do pedido | `/`, `/vagas` e `/vagas/[id]` continuam montadas a cada visita (ƒ no build): o Next não guarda uma página com o aviso de "fora do ar" |
| Testes | 136 de unidade e 24 no navegador passando |

**Banco nesta máquina**

| Passo | Resultado |
| --- | --- |
| A conta do Windows não é administradora, e não há Docker | PostgreSQL portátil (zip oficial da EDB), sem instalar serviço, como o Keycloak em `ProjetoClaudio/keycloak` |
| PostgreSQL 17.12 (a linha que o Keycloak 26 suporta), com o pgAdmin 9.19 junto | Em `ProjetoClaudio/postgres` (386 MB baixados), com a assinatura digital da EnterpriseDB conferida |
| `caminho-remoto-api/postgres/preparar-postgres.cmd`, uma vez | Senhas sorteadas, banco em `postgres/dados` (só `localhost`, sempre com senha, ordem alfabética do português), usuário e banco `keycloak` iguais aos do Render, senhas em `postgres/acesso.txt` e no pgpass do Windows, e o servidor "Caminho Remoto (local)" já cadastrado no pgAdmin |
| `iniciar-postgres.cmd`, `parar-postgres.cmd` e `abrir-pgadmin.cmd` | O banco liga em cerca de 1 s e roda numa janela escondida: não desliga quando o terminal do Keycloak fecha ou recebe Ctrl+C |
| `keycloak/iniciar-keycloak.cmd` e o novo `iniciar-api.cmd` | Com o banco preparado, ligam o banco e usam ele; sem ele, continuam com o H2. Os dois acham sozinhos o JDK 25 do IntelliJ |
| Keycloak no PostgreSQL | Criou as tabelas (101) e importou o realm em 51 s |
| API no PostgreSQL | Subiu com o perfil `postgres` e criou a área `api` (`foto_de_perfil`, `vaga` e `busca_de_vagas`). Sem a chave do Jooble, ficou sem vagas, como esperado |
| `npm run teste:login` com o Keycloak, a API e o site desta máquina | Passou: a conta de teste e o hash da senha ficaram no PostgreSQL |
| As 6 contas do Keycloak antigo (H2) eram todas de teste (`@example.com`) | Não foram levadas. O H2 continua em `keycloak/data/h2` |

Problemas no caminho:

| Problema | Correção |
| --- | --- |
| O `Start-Process -Wait` do PowerShell esperava também o próprio banco, e o preparo nunca terminava | `-PassThru` e `WaitForExit()`, que esperam só o `pg_ctl` |
| No terminal do Claude, o `cmd` não procura scripts na pasta atual | O `iniciar-api.cmd` chama o `mvnw.cmd` pelo caminho completo. No terminal do dono, os dois jeitos funcionam |
| O `next build` com outra pasta de build reescreveu o `tsconfig.json` | Desfeito com `git checkout` (problema conhecido, em `03-decisoes.md`) |
| A conexão do GitHub (MCP) falhou com "Authorization header is badly formatted", e não há GitHub CLI nesta máquina | O envio foi feito pelo `git`, com as credenciais do Windows |
