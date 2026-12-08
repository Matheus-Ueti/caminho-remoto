# Como rodar e testar

## Antes de tudo

- Node 20.9 ou mais novo para o site. A API falsa precisa de Node 22.18 ou mais novo (roda TypeScript direto). Nesta máquina: Node 26.
- As dependências já foram instaladas. Numa cópia nova do repositório: `npm install`.
- Rode tudo na **raiz do projeto** (onde está o `package.json`), não dentro de `src`.

### PowerShell bloqueando o npm

Se aparecer `npm.ps1 não pode ser carregado porque a execução de scripts foi desabilitada neste sistema`, use `npm.cmd` no lugar de `npm`. Ele faz o mesmo sem passar pelo script bloqueado:

```powershell
npm.cmd run dev
```

Outra saída é rodar os comandos no Prompt de Comando (cmd) ou no Git Bash. Liberar scripts no PowerShell (`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`) também resolve, mas muda uma configuração de segurança do Windows: é escolha de quem usa a máquina.

## Ver o site sem a API (API falsa)

Dois terminais, na raiz do projeto:

```powershell
npm.cmd run api-falsa   # terminal 1: API falsa na porta 8080
npm.cmd run dev         # terminal 2: o site em http://localhost:3000
```

O que dá para ver:

- as 24 vagas de exemplo, com busca, filtros e páginas;
- "Entrar" ou "Criar conta" logam a pessoa de teste (Ana Teste Souza) e levam para a área do aluno; "Sair" desloga;
- o ciclo inteiro do afiliado.

Estados especiais, com variáveis antes de subir a API falsa (detalhes em `ferramentas/README.md`):

- `LOGADO=1`: já começa logado;
- `FORA_DO_AR=1`: vagas com erro;
- `CATALOGO_VAZIO=1`: nenhuma vaga.

Para testar a página expirada e o erro do login, é preciso o Keycloak de verdade com o tema instalado.

## Rodar com a API de verdade

1. Pare a API falsa, se estiver rodando: ela usa a mesma porta 8080.
2. Suba o Keycloak e a API como explica o README do repositório `caminho-remoto-api`, cada um no seu terminal.
3. Sem a chave `JOOBLE_API_KEY`, a API sobe mas devolve lista vazia: o site mostra "As vagas estão sendo atualizadas".
4. `npm.cmd run dev`, e abra http://localhost:3000. A porta precisa ser a 3000.

Nesta máquina, o Java não está no PATH, e a chave não fica salva no Windows. O Keycloak 26.8.2 está em `ProjetoClaudio/keycloak` (baixado em 06/12/2026), com o tema de login em `keycloak/themes/caminho-remoto`. Desde 07/12/2026, os scripts da API acham sozinhos o JDK 25 que o IntelliJ baixou (ele também compila e roda a API, que pede Java 21) e ligam o PostgreSQL desta máquina (seção abaixo). No PowerShell, na pasta `caminho-remoto-api`, cada um no seu terminal:

```powershell
# Terminal 1: Keycloak na porta 8180 (console: admin / admin, só para desenvolvimento)
.\keycloak\iniciar-keycloak.cmd

# Terminal 2: API na porta 8080. A chave só para buscar vagas novas: o Jooble tem limite de pedidos por dia
$env:JOOBLE_API_KEY = "sua-chave-do-jooble-brasil"
.\iniciar-api.cmd
```

O log da API mostra `Vagas atualizadas: 200` quando a chave funciona. O do Keycloak mostra `Listening on: http://localhost:8180`; na primeira vez ele também importa o realm `caminho-remoto`, já com o tema.

Testado em 06/12/2026, sem mudar nada no front:

- vagas reais no início, em `/vagas` (busca, filtros e 10 páginas) e na página de cada vaga;
- criar conta, entrar, senha errada, sair, página expirada e erro, com o tema do site.

Depois de mudar o tema de login, copie a pasta de novo para o Keycloak (comando em `tema-keycloak/README.md`).

## Banco desta máquina (PostgreSQL)

Desde 07/12/2026, o Keycloak e a API desta máquina guardam tudo num PostgreSQL 17 local, como no Render: as contas e as senhas (Keycloak), as fotos de perfil e as vagas guardadas (API).

| O quê | Onde |
| --- | --- |
| Programa (PostgreSQL 17.12 e pgAdmin 9.19) | `ProjetoClaudio/postgres/pgsql` |
| Dados | `ProjetoClaudio/postgres/dados` |
| Log | `ProjetoClaudio/postgres/log/postgres.log` |
| Usuários e senhas | `ProjetoClaudio/postgres/acesso.txt` (fora do Git: não compartilhe) |
| Scripts | `caminho-remoto-api/postgres/` |
| Endereço | `localhost`, porta 5432, banco `keycloak`. Só aceita conexões deste computador |

Usuários do banco:

- `postgres`: o administrador, para ver e mexer em tudo;
- `keycloak`: o que o Keycloak e a API usam, com o mesmo nome do Render.

Scripts, na pasta `caminho-remoto-api`:

```powershell
.\postgres\abrir-pgadmin.cmd      # liga o banco, se preciso, e abre o pgAdmin
.\postgres\iniciar-postgres.cmd   # liga o banco, que fica ligado em segundo plano
.\postgres\parar-postgres.cmd     # desliga o banco
.\postgres\preparar-postgres.cmd  # só numa máquina nova: cria o banco, as senhas e o acesso do pgAdmin
```

O `iniciar-keycloak.cmd` e o `iniciar-api.cmd` ligam o banco sozinhos. Depois de reiniciar o Windows, o banco fica desligado até um deles (ou o `iniciar-postgres.cmd`) rodar.

**Ver e gerenciar:**

- **pgAdmin:** o servidor "Caminho Remoto (local)" já está cadastrado e entra sem pedir senha. Em **Databases › keycloak › Schemas**, a área `public` tem as tabelas do Keycloak (as contas ficam em `user_entity`), e a `api`, as da API (`foto_de_perfil`, `vaga` e `busca_de_vagas`). Para consultar, clique com o botão direito no banco › **Query Tool**.
- **Contas, logins e senhas das pessoas:** no console do Keycloak (http://localhost:8180, `admin` / `admin`), realm `caminho-remoto` › **Users**. Lá dá para criar, desativar e apagar contas e trocar senhas (aba **Credentials** › **Reset password**). Não mude senhas direto no banco: o Keycloak guarda só o hash delas.
- **Senha dos usuários do banco:** no pgAdmin, **Login/Group Roles** › o usuário › **Properties** › **Definition**. Depois, atualize o `acesso.txt` e o `%APPDATA%\postgresql\pgpass.conf`, senão o Keycloak, a API e o pgAdmin não entram.
- **Backup:** no pgAdmin, botão direito no banco `keycloak` › **Backup...** (o pgAdmin já traz o `pg_dump`).

**Antes (até 06/12/2026):** o Keycloak guardava as contas no H2 dele (`ProjetoClaudio/keycloak/data/h2`), e a API, no H2 da pasta `dados/`. Os dois continuam lá, sem uso. As 6 contas antigas eram de teste e não foram levadas.

**Numa máquina nova:** baixe o zip do PostgreSQL 17 para Windows em https://www.enterprisedb.com/download-postgresql-binaries, extraia em `ProjetoClaudio/postgres` (para ficar `postgres/pgsql/bin/postgres.exe`) e rode `.\postgres\preparar-postgres.cmd` uma vez. Não precisa ser administrador.

Testado em 07/12/2026: o Keycloak criou as tabelas e importou o realm no PostgreSQL; a API subiu com o perfil `postgres` e criou a área `api`; o `npm run teste:login` passou, com a conta gravada no banco.

Este banco só existe nesta máquina. O site publicado continua com o Postgres do Render.

## Site publicado (Vercel + Render)

Desde 06/12/2026, o site da Vercel (https://caminho-remoto.vercel.app) tem as vagas de verdade e o login. A Vercel não roda Java, então a API e o Keycloak ficam no **Render**, no plano gratuito. O passo a passo está no README da API, seção "Hospedagem (Render)".

| Peça | Endereço | Onde se configura |
| --- | --- | --- |
| Site | https://caminho-remoto.vercel.app | Vercel › Settings › Environment Variables |
| API | https://caminho-remoto-api.onrender.com | Render › `caminho-remoto-api` › Environment (publica a `main`). Depois do merge da foto de perfil, também o `render.yaml` da API |
| Keycloak | https://caminho-remoto-keycloak.onrender.com | `render.yaml` da API (Blueprint `caminho-remoto-login`) |
| Banco do Keycloak e da API | Postgres gratuito do Render, só acesso interno | `render.yaml` da API |

**Por que o navegador fala com `/api`:** o site (`vercel.app`) e a API (`onrender.com`) são sites diferentes, e o navegador não manda o cookie da sessão (`JSESSIONID`, `SameSite=Lax`) de um para o outro nas chamadas do JavaScript. Então o navegador fala só com o site, em `/api/...`, e o Next repassa para a API (`rewrites` em `next.config.ts`, ligado por `API_URL`). Para o navegador, a sessão é do próprio site. O Keycloak também devolve a pessoa para `https://caminho-remoto.vercel.app/api/login/oauth2/code/keycloak`.

Variáveis na Vercel (Production e Preview, tipo Config):

| Variável | Valor |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | `/api` |
| `API_URL` | `https://caminho-remoto-api.onrender.com` (só o servidor do site usa: as vagas e o repasse) |
| `NEXT_PUBLIC_SITE_URL` | `https://caminho-remoto.vercel.app` |
| `NEXT_PUBLIC_CONTA_DE_LOGIN_URL` | `https://caminho-remoto-keycloak.onrender.com/realms/caminho-remoto/account` |

- As variáveis `NEXT_PUBLIC_` entram no site na hora do build: depois de mudar, publique de novo. O "Redeploy" do painel da Vercel pede um código enviado por e-mail ao dono; um push na `main` publica sem pedir nada.
- Na API do Render: `JOOBLE_API_KEY`, `ENDERECO_DO_SITE`, `KEYCLOAK_ENDERECO`, `ENDERECO_DE_RETORNO_DO_LOGIN`, `COOKIE_SO_EM_HTTPS=true` e o grupo `caminho-remoto-login` (com o `KEYCLOAK_CLIENT_SECRET`, gerado pelo Render e usado também pelo Keycloak).
- A senha do console do Keycloak publicado (`/admin`, usuário `admin`) foi gerada pelo Render: está em Environment, no serviço `caminho-remoto-keycloak`.
- Testar o login publicado, desta máquina:
  ```bash
  SITE=https://caminho-remoto.vercel.app API=https://caminho-remoto.vercel.app/api \
  KEYCLOAK=https://caminho-remoto-keycloak.onrender.com/realms/caminho-remoto npm run teste:login
  ```
  Cada execução cria uma conta de teste `@example.com` no Keycloak publicado. Esse teste digita uma senha num site em produção: quem roda é o dono, não o Claude.
- **Plano gratuito:** a API e o Keycloak dormem depois de 15 minutos sem visitas e levam cerca de 1 minuto para acordar (medido em 07/12/2026: 73 s a API e 84 s o Keycloak). Desde 07/12/2026, o site mostra a última lista de vagas guardada nesse tempo, e o pedido em segundo plano acorda a API. "Não conseguimos carregar as vagas agora" só aparece se não houver lista guardada (por exemplo, se o cache da Vercel for limpo). O login ainda demora nesse tempo.
- As sessões ficam na memória da API: quando ela dorme ou é publicada de novo, quem estava logado precisa entrar outra vez (a conta continua no Keycloak).
- A API publica sozinha a cada push na `main` dela; o Keycloak, só quando a pasta `keycloak/` muda. Cada publicação reinicia o serviço, e quem estiver no meio do login cai de volta no início. Depois de um merge na API, espere o deploy terminar antes de testar o login.
- **O Postgres gratuito do Render vence em 05/01/2027** (30 dias depois de criado) e é apagado 14 dias depois, com as contas do Keycloak. Antes disso, é preciso passar para um plano pago ou para outro banco Postgres. As fotos de perfil ficam no mesmo banco (área `api`) e vão junto.

## Testes automatizados

Precisam de Node 22.12 ou mais novo (o Vitest pede). Nesta máquina: Node 26.

```powershell
npm.cmd run teste            # Vitest: funções, serviços, ações e componentes (uns 5 s)
npm.cmd run teste:assistir   # o mesmo, rodando de novo a cada arquivo salvo
npm.cmd run teste:navegador  # Playwright: telas de verdade, no computador e no celular (uns 90 s)
npm.cmd run teste:login      # Playwright: login real (Keycloak, API e site precisam estar rodando)
```

- **`teste:navegador`** sobe sozinho a API falsa (porta 8099) e um build de produção do site (porta 3099, pasta `.next-testes`), e derruba os dois no fim. Não atrapalha o site, a API e o Keycloak que estiverem rodando. Usa o Google Chrome instalado. Quando um teste falha, a foto, o resumo da página e o rastro ficam em `test-results/`, e o relatório em `playwright-report/` (`npx playwright show-report`).
- **`teste:login`** não sobe nada. Antes de começar, confere se o site (3000), a API (8080) e o Keycloak (8180) respondem, e avisa qual falta. Cada execução cria uma conta nova no realm `caminho-remoto` (e-mail `teste.automatico.…@example.com`). Elas podem ser apagadas no console do Keycloak, em **Users**.
- **Máquina carregada:** com o Keycloak, a API ou um site rodando ao mesmo tempo, os 8 testes paralelos do padrão podem estourar o limite de 30 s. Em 06/12/2026, até testes sem relação com a mudança falharam assim. Rode com menos: `npx playwright test --workers=4`.
- O **`teste:login`** também envia uma foto de perfil grande (3000 × 2000 px), confere que a API guardou um JPG reduzido, sai, entra de novo, vê a foto e a remove.
- Os testes ficam em `testes/`: `unidade/` espelha as pastas de `src/`, `navegador/` tem um arquivo por assunto e `login-real/` tem o login de ponta a ponta.

Para o tema de login, veja `tema-keycloak/README.md`.

## Checagens antes de terminar uma mudança

```powershell
npm.cmd run typecheck        # tipos
npm.cmd run lint             # Biome: código e formatação
npm.cmd run format           # corrige a formatação e a ordem dos imports
npm.cmd run teste            # testes de unidade
npm.cmd run teste:navegador  # testes no navegador, quando a mudança mexe em telas
npm.cmd run build            # build de produção
```

## Roteiro de teste usado (05/12/2026)

Feito com a API falsa e o build de produção, no computador e em larguras de celular (390 e 360 px, simuladas com iframes).

**Início**
- [x] Colagem animada, cartão de papel, busca e sugestões.
- [x] "Como funciona", vagas recentes com as etiquetas detectadas (Home office, CLT, PJ), cursos com "Exemplo", vídeos "em breve", convite e rodapé kraft.

**Vagas**
- [x] Lista em folha de caderno, contagem e paginação (24 vagas: páginas 1 e 2).
- [x] Filtros CLT + SP + "com salário": o endereço vira `?contrato=CLT&uf=SP&salario=1`, aparecem os chips removíveis e as vagas "Brasil" continuam na lista.
- [x] Busca sem resultado ("piloto de avião"): aviso com sugestões.
- [x] Vaga ativa: etiquetas, botões, aviso da candidatura, curso e vídeo de exemplo na lateral.
- [x] Vaga removida (`/vagas/jooble-9999`): aviso, busca e vagas recentes.

**Celular**
- [x] Colagem com altura fixa e cartão por cima.
- [x] Botão "Filtros" abrindo o painel.
- [x] Menu do topo abrindo como cartão.
- [x] Menu lateral do aluno como faixa que rola para o lado.

**404 e área do aluno**
- [x] Página inexistente: 404 com a tela no estilo do Aviso. Curso, certificado e compra inexistentes também respondem 404.
- [x] Área do aluno logada: saudação com o nome do login, menu lateral com pontos "(exemplo)", aviso de dados de exemplo.
- [x] Perfil: telefone inválido mostra o erro em português e recebe o foco; e-mail do login somente leitura.
- [x] Currículo: habilidade nova aparece na prévia; o certificado entra sozinho na formação.
- [x] Pontos e certificado: nível, conquistas, certificado com moldura e roseta.

**Afiliados**
- [x] Painel sem cadastro leva ao cadastro, já preenchido pelo login.
- [x] Gerar link (Dados para Iniciantes, YouTube Shorts, código do Short).
- [x] Link curto leva ao curso com `utm_source`, `utm_medium`, `utm_campaign` e `utm_content`.
- [x] Compra de demonstração confirmada.
- [x] Painel com 1 clique, 1 venda e comissão de R$ 89,10 pendente; "Aprovar (teste)" muda para aprovada.

Não testado (o login e o tema foram testados depois, em 06/12/2026):

- celulares de verdade (iPhone e Android);
- leitores de tela.

## Roteiro de teste das animações da página inicial (06/12/2026)

Feito no Chrome, com o servidor de desenvolvimento e o build de produção, no computador e em 390 × 844 px (iframe). Como o Windows desta máquina está com movimento reduzido, a regra `prefers-reduced-motion` foi tirada só na aba de teste, pelo console. Para ver as animações, use o DevTools: Rendering → "Emulate CSS media feature prefers-reduced-motion" → `no-preference`.

- [x] Ao abrir: as nuvens entram pelos lados, o cartão cai, o capelo desce e a anotação se escreve, terminando em uns 2 s.
- [x] Ao rolar: as nuvens, as estrelinhas e o capelo sobem mais depressa que o fundo e ficam no lugar final depois de 720 px (440 px no celular).
- [x] Títulos de seção: a anotação se escreve enquanto o título entra, e o carimbo de "Vídeos curtos" bate depois.
- [x] Com a página no topo e o "Como funciona" no pé da tela, a anotação aparece inteira.
- [x] Cartões: papel, fita, recorte, "PASSO" datilografado e carimbo, nessa ordem; cartões vizinhos pousam com atraso.
- [x] Faixa de vídeos: os cartões caem e o selo "em breve" carimba (antes, nada se mexia ali).
- [x] Build de produção: o CSS minificado mantém as regras, e as mesmas 89 animações aparecem.
- [x] Com movimento reduzido (primeira versão): nenhuma animação, e tudo no estado final (palavras inteiras, fitas, carimbos e colagem no lugar).
- [x] Versão suave do movimento reduzido, testada com a configuração real do Windows, sem tirar regra nenhuma: o cartão do topo esmaece no lugar e a anotação se escreve; ao rolar, `cair`, `colar` e `carimbar` só mexem na opacidade; a escrita e o "PASSO" continuam; as camadas da colagem ficam sem animação.

## Roteiro de teste do login real (06/12/2026)

Feito no Chrome com o Keycloak 26.8.2, a API Java e o site em desenvolvimento, e depois automatizado em `testes/login-real/login.spec.ts`.

- [x] "Criar conta" abre a tela do tema (o `prompt=create` funciona). Senhas diferentes mostram "As senhas não são iguais." no campo, e o nome e o e-mail continuam preenchidos.
- [x] Conta criada: volta para `/aluno` com "Olá, Ana". O `/auth/eu` devolve nome e e-mail.
- [x] Cookies: a sessão da API fica no `JSESSIONID` (`HttpOnly`, `SameSite=Lax`). Nenhum token fora do Keycloak; o único JWT é o `KEYCLOAK_IDENTITY`, do próprio Keycloak, restrito ao caminho do realm.
- [x] "Sair" volta para `/`, o `/auth/eu` responde 401, e o próximo "Entrar" pede a senha de novo.
- [x] Senha errada: "E-mail ou senha incorretos. Confira e tente de novo.", com o e-mail mantido e os campos com borda vermelha (corrigida neste teste).
- [x] "A página expirou" (passo do login fora de ordem) e "Algo deu errado" (cliente inexistente), com "Entrar de novo" e "Voltar para o site".
- [x] Em 390 px: colagem em cima, cartão embaixo, sem rolagem para o lado e com alvos de toque de 44 px (os links do rodapé do cartão foram corrigidos).
- [x] Sem a pasta do tema no Keycloak, o login funciona com as telas padrão dele.

## Problemas comuns

- **"Port 3000 is in use":** outro servidor ainda está na porta, às vezes um processo antigo do Node. No PowerShell, `Get-NetTCPConnection -LocalPort 3000 -State Listen` mostra o processo (coluna `OwningProcess`), e `Stop-Process -Id <número>` encerra.
- **Área do aluno com "Não conseguimos confirmar seu login agora":** a API (ou a API falsa) não está rodando na porta 8080.
- **Vagas com "Não conseguimos carregar as vagas agora":** mesma causa.
- **Só aparecem esmaecer e escrita, e a colagem fica parada:** o sistema está pedindo movimento reduzido, e o site mostra a versão suave. No Windows, é a opção Configurações → Acessibilidade → Efeitos visuais → "Efeitos de animação". Para ver a versão completa sem mudar o sistema, use o DevTools (Rendering → `prefers-reduced-motion` → `no-preference`).
- **"Next.js static paths worker exited with code: 3221225794":** o servidor de desenvolvimento perdeu o terminal de onde foi aberto (o terminal foi fechado, mas o processo continuou) e não consegue mais abrir os processos de que precisa. Pare o processo da porta 3000 (veja o primeiro item) e rode `npm.cmd run dev` num terminal novo.
- **O Keycloak ou a API não acham o banco:** rode `.\postgres\iniciar-postgres.cmd` na pasta `caminho-remoto-api` e confira se ele diz "ligado". Se não ligar, o motivo está em `ProjetoClaudio/postgres/log/postgres.log`. Outro PostgreSQL instalado pode estar usando a porta 5432.
- **`npm run lint` acusa `␍` em arquivos que você não mexeu:** os arquivos ficaram com CRLF, e o Biome exige LF. Desde 06/12/2026, o `.gitattributes` faz o git gravar sempre LF, mesmo com `core.autocrlf=true`. Numa cópia que já estava com CRLF, `npm.cmd run format` regrava os arquivos com LF, sem mudar o conteúdo.
