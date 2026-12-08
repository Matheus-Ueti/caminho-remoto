# Decisões em aberto

Nada desta lista pode ser decidido por quem programa. No código, marque cada ponto que depende dela com `// DECISÃO EM ABERTO:`.

## Do documento de contexto (seção 11)

- [ ] Como funciona o ganho por afiliado (percentuais, prazo e saque)
- [ ] Cursos só da plataforma ou também de outros produtores
- [ ] Quais 2 ou 3 profissões entram no MVP
- [ ] Regra para ligar vaga e curso (a página da vaga mostra um curso de exemplo no lugar dela)
- [ ] Banco de dados definitivo. Provisório desde 06/12/2026: o Postgres gratuito do Render, para o Keycloak e para a foto de perfil (área `api`). Na máquina de desenvolvimento, um PostgreSQL 17 portátil desde 07/12/2026
- [ ] Manter o Keycloak ou trocar pelo Spring Authorization Server
- [ ] Servidor de e-mail (libera "Esqueci minha senha" e a confirmação de e-mail)
- [ ] Hospedagem. Provisória desde 06/12/2026, escolhida pelo dono: site na Vercel; API, Keycloak e banco no Render, no plano gratuito. Falta escolher a hospedagem definitiva
- [ ] Meio de pagamento
- [ ] Nome final do projeto e do repositório (`trampo-remoto` ou `caminho-remoto`)

## Decidido pelo dono em 05/12/2026

- [x] Aprovar o plano em `plano-proposto.md`
- [x] Estilo: **CSS Modules** (sem biblioteca)
- [x] Lint: **Biome** (`biome.json`, com a regra que proíbe `any`)
- [x] Tema do Keycloak: **tema comum, FreeMarker e CSS** (`tema-keycloak/`)
- [x] As cinco perguntas do fim de `plano-proposto.md`: **seguir o que o design mostra**, como solução provisória. Cada ponto continua marcado com `// DECISÃO EM ABERTO:` no código:
  - vaga que saiu do catálogo: busca + vagas mais recentes (`componentes/vagas/VagaRemovida.tsx`);
  - área do aluno: nome e e-mail reais do `/auth/eu`, o resto com o selo "Exemplo" (`componentes/area-do-aluno/AvisoDaAreaDoAluno.tsx`);
  - página do certificado: pública (`app/(site)/certificados/[codigo]`);
  - rodapé sem "Sobre", "Perguntas frequentes" e "Contato" (`componentes/estrutura/Rodape.tsx`);
  - nome "Caminho Remoto" num lugar só (`configuracao/site.ts`).

## Decidido pelo dono em 06/12/2026

- [x] Movimento reduzido: **versão suave**. Com `prefers-reduced-motion`, nada se desloca, mas as chegadas esmaecem e os textos se revelam (`design/guia-visual.md`)
- [x] Testes automatizados no projeto: **Vitest e Playwright** (`testes/`)
- [x] Vagas no site publicado: **hospedar a API Java no Render** (plano gratuito) e apontar a Vercel para ela
- [x] Login no site publicado: o dono pediu para fazer funcionar sem esperar a aprovação dele. Ficou **Keycloak e banco Postgres no Render** (plano gratuito) e **a Vercel repassando `/api` para a API** (`contexto/06-como-rodar-e-testar.md`, "Site publicado")
- [x] Foto de perfil: **guardar no banco**, no Postgres do Render que já existia para o Keycloak, numa área só da API (`api`). Bibliotecas aprovadas na API: `spring-boot-starter-jdbc`, o driver do PostgreSQL e o H2

## Decidido pelo dono em 07/12/2026

- [x] Ícone de início no cabeçalho; o nome do site deixou de ser link
- [x] Banco nesta máquina que o dono possa ver e gerenciar: **PostgreSQL 17 portátil, com o pgAdmin** (`contexto/06-como-rodar-e-testar.md`, "Banco desta máquina")
- [x] API dormindo no site publicado ("se puder arrumar eu aceito"): feito com a saída recomendada, **o site guarda a última lista de vagas** (`contexto/03-decisoes.md`)

## Surgidas na publicação (06/12/2026)

- [ ] A API e o Keycloak no plano gratuito do Render dormem sem visitas e levam cerca de 1 minuto para acordar. As vagas já não esperam (07/12/2026), mas o login ainda espera. Saídas para o login: um acesso automático a cada 10 minutos ou o plano pago (detalhes em `contexto/07-pendencias.md`)
- [ ] Domínio próprio para o site (hoje `caminho-remoto.vercel.app`)
- [ ] Banco do Keycloak e da API: o Postgres gratuito do Render vence em 05/01/2027 e é apagado 14 dias depois, com as contas e as fotos de perfil. Antes disso: um plano pago do banco no Render ou outro Postgres

## Surgidas durante o design (05/12/2026)

**Área do aluno**
- [ ] Pontos: regras, valores, níveis, selos e para que os pontos servem. Hoje o texto diz que eles "mostram o seu progresso", para não parecer promessa de ganho
- [ ] Dados pessoais (LGPD): quais campos pedir de verdade (endereço completo ou só cidade e estado? CPF?), política de privacidade, consentimento no cadastro, "baixar meus dados" e "excluir conta"
- [ ] Onde guardar o arquivo do currículo (a foto de perfil já fica no banco da API)
- [ ] "Baixar currículo em PDF" e "Adicionar ao LinkedIn": confirmar se entram no MVP
- [ ] Afiliado reconhecido pelo login (como no design) em vez do cookie: depende de mudança na API

**Vagas**
- [ ] Aceitar a detecção de contrato e nível por palavras do anúncio (pode errar ou faltar)
- [ ] Aceitar o estado tirado do campo `local`, com "Brasil" valendo para todos

**Conteúdo**
- [ ] Textos dos termos de uso e da política de privacidade (o cadastro aponta para eles)
- [ ] Conteúdo das páginas institucionais e canal de contato

## Surgidas durante a construção do front (05/12/2026)

- [ ] Serviço de busca de CEP (ex.: ViaCEP). Hoje "Buscar CEP" avisa que a busca ainda não existe e a pessoa preenche à mão (`servicos/perfil.ts`)
- [ ] Formulários de adicionar e editar experiência, formação e idioma no currículo: não foram desenhados. Hoje os botões avisam que ainda não estão disponíveis
- [ ] Botão "Mostrar senha" no tema do Keycloak: precisa de JavaScript, e o tema combinado é só FreeMarker e CSS
- [ ] "Abrir conta de login" leva ao console de conta do Keycloak (`NEXT_PUBLIC_CONTA_DE_LOGIN_URL`). Confirmar se as pessoas devem usar essa tela para trocar e-mail e senha
- [x] Ativar o tema no realm: feito. O `keycloak/realm-caminho-remoto.json` da API já traz `"loginTheme": "caminho-remoto"`, também no Keycloak publicado
- [ ] "Baixar PDF" do certificado abre a impressão do navegador (como no front antigo). Confirmar se basta ou se o PDF deve ser gerado

## Depende de mudança na API

- Perfil, endereço, currículo e pontos guardados na API (hoje `/auth/eu` devolve só id, nome e e-mail; a foto de perfil já é guardada)
- Afiliados guardados em banco e reconhecidos pelo login
- Cursos, matrículas e certificados vindos da API
- Pagamento real
