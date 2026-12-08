# Pendências e próximos passos

A lista oficial de decisões em aberto é `docs/decisoes-em-aberto.md`. No código, cada ponto está marcado com `// DECISÃO EM ABERTO:`. Para achar todos: busque esse texto, ou `// MOCK:` para o que é temporário.

## Decisões do dono que continuam em aberto

- Ganho dos afiliados: percentuais, prazo de atribuição e saque. Hoje são exemplos: 30%, 10% e 30 dias, em `src/configuracao/afiliados.ts`.
- Profissões do MVP e se os cursos são só da plataforma.
- Regra para ligar vaga e curso. Hoje a vaga sugere sempre o primeiro curso, com o selo "Exemplo".
- Banco de dados, servidor de e-mail, hospedagem e meio de pagamento.
- Nome final ("Caminho Remoto" ou "Trampo Remoto"). Está só em `src/configuracao/site.ts`.
- Pontos: regras, valores e para que servem.
- Dados pessoais (LGPD): campos, política de privacidade, "baixar meus dados" e "excluir conta".
- Onde guardar o arquivo do currículo (a foto de perfil fica no banco da API desde 06/12/2026).
- "Baixar currículo em PDF" e "Adicionar ao LinkedIn" no MVP.
- As cinco perguntas do plano, resolvidas de forma provisória seguindo o design (veja `03-decisoes.md`).
- Textos dos termos de uso, da política de privacidade e das páginas institucionais.
- Hospedagem definitiva. Hoje é provisória: site na Vercel; API, Keycloak e o banco do Keycloak no Render, no plano gratuito.
- **O banco do Keycloak e da API vence em 05/01/2027.** É o Postgres gratuito do Render, que dura 30 dias e é apagado 14 dias depois, com as contas e as fotos de perfil. Antes disso: um plano pago do banco no Render ou outro Postgres (só muda o `render.yaml` da API: as variáveis `KC_DB_*` do Keycloak e `BANCO_*` da API).
- Domínio próprio para o site.
- **A API e o Keycloak do site publicado dormem** depois de 15 minutos sem visitas e levam cerca de 1 minuto para acordar. Desde 07/12/2026, o site guarda a última lista de vagas e a mostra nesse tempo: era a saída recomendada, e o dono pediu para arrumar. Continua em aberto o login, que ainda espera o Keycloak e a API acordarem. As saídas para ele:
  1. um acesso automático a cada 10 minutos para a API e o Keycloak não dormirem. É grátis, mas os dois ligados o mês todo passam das 750 horas mensais do plano gratuito do Render, que são somadas por conta (a conta já tem outro serviço gratuito);
  2. o plano pago do Render, US$ 7 por mês por serviço: não dorme e sobe mais rápido.

## Surgidas na construção

- Serviço de busca de CEP.
- Formulários de adicionar e editar experiência, formação e idioma no currículo (não desenhados).
- Botão "Mostrar senha" no tema do Keycloak (precisa de JavaScript).
- Usar o console de conta do Keycloak em "Abrir conta de login".
- "Baixar PDF" do certificado pela impressão do navegador ou gerando o PDF.
- Comportamentos da seção 7 do contexto, mantidos como estavam:
  - a compra não cria matrícula;
  - todo acesso ao link curto conta como clique;
  - uma venda de outro curso conta como venda do link, mas não gera comissão.

## Depende de mudança na API (repositório `caminho-remoto-api`)

- Guardar perfil, endereço, currículo e pontos (hoje o `/auth/eu` devolve só id, nome e e-mail; a foto de perfil já é guardada).
- Afiliados, links, cliques, vendas e comissões em banco, com o afiliado reconhecido pelo login.
- Cursos, matrículas e certificados vindos da API.
- Pagamento real.
- Se o front mudar de porta ou de domínio: `autenticacao.front.origem` na API e `post.logout.redirect.uris` no Keycloak.

Quando cada item da API existir, a mudança no front fica nos serviços:

| Dado | Arquivo | Detalhe |
| --- | --- | --- |
| Cursos | `servicos/cursos.ts` | |
| Aluno, certificados | `servicos/aluno.ts` | do navegador, com `credentials: 'include'` |
| Perfil | `servicos/perfil.ts` | do navegador |
| Foto de perfil | `servicos/fotoDePerfil.ts` | já é de verdade, do navegador |
| Currículo | `servicos/curriculo.ts` | do navegador |
| Pontos | `servicos/pontos.ts` | do navegador |
| Afiliados | `servicos/afiliados.ts` | |
| Compra | `servicos/compras.ts` | |

## Não testado

- O login completo no site publicado, do começo ao fim, com uma conta de verdade: foi comprovado até o passo da senha (sessão pelo repasse, segredo aceito pelo Keycloak), e o resto é o mesmo código do ensaio local, que passou. Falta o dono entrar uma vez em https://caminho-remoto.vercel.app.
- A foto de perfil no Postgres do Render: ninguém enviou uma foto no site publicado ainda. Com o PostgreSQL desta máquina, ela passou no teste do login real em 07/12/2026. As vagas guardadas funcionam no Render: em 07/12/2026, a API acordou com as 200 vagas do banco.
- "Usar a câmera" num celular de verdade.
- Celulares de verdade e leitores de tela.
- "Esqueci minha senha" e a confirmação de e-mail, que dependem de um servidor de e-mail.

## Cuidados

- A API e o Keycloak do site publicado rodam no plano gratuito do Render e dormem sem visitas (detalhes em `06-como-rodar-e-testar.md`, "Site publicado"). As sessões ficam na memória da API: quando ela dorme, quem estava logado entra de novo.
- Já existe uma conta de teste `@example.com` no Keycloak publicado, criada em 06/12/2026 por uma rodada do teste do login que falhou. O teste do login contra o site publicado cria uma conta dessas a cada vez. Apague-as pelo console (`https://caminho-remoto-keycloak.onrender.com/admin`, realm `caminho-remoto`, Users).
- **Console do Keycloak publicado:** `https://caminho-remoto-keycloak.onrender.com/admin`, usuário `admin`. A senha não é `admin` (essa é só a desta máquina): é a variável `KC_BOOTSTRAP_ADMIN_PASSWORD`, em **Environment** do serviço `caminho-remoto-keycloak` no Render. Copie pelo botão de copiar, em vez de digitar. As contas ficam no realm `caminho-remoto`, em **Users**. O Claude não entra nesse console, porque não digita senhas.
- **O Jooble tem limite de pedidos por dia.** Em 06/12/2026, a chave estourou o limite (`429 Daily request limit exceeded`), e o site ficou sem vagas. Desde então, a API guarda as vagas no banco e só busca de novo a cada semana e meia. Evite rodar a API desta máquina com a chave à toa: cada partida sem vagas guardadas é uma busca nova.
- **Ao juntar o PR da foto na API,** o Render passou a aplicar o `render.yaml` também na API (variáveis `SPRING_PROFILES_ACTIVE` e `BANCO_*`). Feito em 06/12/2026: no deploy, a API conectou no Postgres sem o aviso "Não foi possível preparar o banco de dados".
- O tema de login publicado vem da `main` do front, no build da imagem do Keycloak. Depois de mudar o tema, faça **Manual Deploy** do `caminho-remoto-keycloak` no Render.
- Prévias da Vercel (branches) usam a mesma API e o mesmo Keycloak do site publicado. O login numa prévia volta para o site publicado, não para a prévia.
- **O PostgreSQL desta máquina** (`ProjetoClaudio/postgres`) só existe aqui: o site publicado continua com o Postgres do Render, que vence em 05/01/2027. As senhas dele estão em `ProjetoClaudio/postgres/acesso.txt`. Não as coloque no Git.
- O banco desta máquina desliga quando o Windows reinicia. O `iniciar-keycloak.cmd` e o `iniciar-api.cmd` ligam de novo.
- A pasta do front antigo, `ProjetoClaudio\caminho-remoto`, ainda tem como `origin` o mesmo endereço do GitHub, que agora guarda este front. Não faça push de lá.
- `docs/design/referencia-inspiracao.png` é a imagem de outra marca usada só como inspiração de estilo e foi junto para o GitHub. Se o repositório for público, avalie tirar.
- A API falsa usa a porta 8080, a mesma da API de verdade. Pare uma antes de subir a outra. (Os testes no navegador usam a 8099 e não brigam com nenhuma das duas.)
- Cada `npm run teste:login` cria uma conta de teste no Keycloak local. Apague as antigas de vez em quando (console › realm `caminho-remoto` › Users).
- O tema de login vive neste repositório e é copiado para o Keycloak. Depois de mudar o tema, copie de novo (`tema-keycloak/README.md`).

## Próximos passos sugeridos

1. Enviar uma foto de perfil no site publicado e entrar uma vez com uma conta de verdade.
2. Decidir se o login também precisa parar de esperar a API e o Keycloak acordarem (as duas saídas acima). As vagas já não esperam.
3. Antes de 05/01/2027, trocar o banco do Keycloak e da API (o Postgres gratuito vence, com as contas e as fotos). O PostgreSQL desta máquina não serve para o site publicado: o computador precisaria ficar ligado e aberto para a internet.
4. "Esqueci minha senha" e confirmação de e-mail no Keycloak publicado: dependem de um servidor de e-mail.
5. Rodar os testes num CI (GitHub Actions) a cada push, se o dono quiser.
6. Mostrar ao dono as telas que não tinham desenho (cursos, curso, compra, vídeos e as de afiliado), como pede `docs/design/telas.md`.
7. Responder as decisões em aberto mais urgentes: a regra que liga vaga e curso e as profissões do MVP.
8. Planejar com a API a troca dos dados de exemplo pelos de verdade, um serviço por vez (o próximo pode ser o resto do perfil, que já tem onde ficar).
