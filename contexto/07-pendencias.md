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
- Onde guardar foto e currículo.
- "Baixar currículo em PDF" e "Adicionar ao LinkedIn" no MVP.
- As cinco perguntas do plano, resolvidas de forma provisória seguindo o design (veja `03-decisoes.md`).
- Textos dos termos de uso, da política de privacidade e das páginas institucionais.
- Hospedagem definitiva. Hoje é provisória: site na Vercel; API, Keycloak e o banco do Keycloak no Render, no plano gratuito.
- **O banco do Keycloak vence em 05/01/2027.** É o Postgres gratuito do Render, que dura 30 dias e é apagado 14 dias depois, com as contas. Antes disso: um plano pago do banco no Render ou outro Postgres (só muda o `render.yaml` da API e as variáveis `KC_DB_*`).
- Domínio próprio para o site.
- **A API e o Keycloak do site publicado dormem** depois de 15 minutos sem visitas, e quem chega nesse tempo vê "Não conseguimos carregar as vagas agora" por cerca de 1 minuto (e o login demora). As saídas apresentadas ao dono:
  1. o site guarda a última lista de vagas e mostra ela enquanto a API acorda. É grátis e muda só `servicos/vagas.ts`, mas muda a decisão de buscar as vagas na hora, sem cópia no front (recomendada);
  2. um acesso automático a cada 10 minutos para a API não dormir. É grátis, mas gasta quase todas as 750 horas mensais do plano gratuito do Render, que são somadas por conta (a conta já tem outro serviço gratuito);
  3. o plano pago do Render, US$ 7 por mês: a API nunca dorme e sobe mais rápido.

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

- Guardar perfil, endereço, foto, currículo e pontos (hoje o `/auth/eu` devolve só id, nome e e-mail).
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
| Currículo | `servicos/curriculo.ts` | do navegador |
| Pontos | `servicos/pontos.ts` | do navegador |
| Afiliados | `servicos/afiliados.ts` | |
| Compra | `servicos/compras.ts` | |

## Não testado

- O login completo no site publicado, do começo ao fim, com uma conta de verdade: foi comprovado até o passo da senha (sessão pelo repasse, segredo aceito pelo Keycloak), e o resto é o mesmo código do ensaio local, que passou. Falta o dono entrar uma vez em https://caminho-remoto.vercel.app.
- Celulares de verdade e leitores de tela.
- "Esqueci minha senha" e a confirmação de e-mail, que dependem de um servidor de e-mail.

## Cuidados

- A API e o Keycloak do site publicado rodam no plano gratuito do Render e dormem sem visitas (detalhes em `06-como-rodar-e-testar.md`, "Site publicado"). As sessões ficam na memória da API: quando ela dorme, quem estava logado entra de novo.
- Já existe uma conta de teste `@example.com` no Keycloak publicado, criada em 06/12/2026 por uma rodada do teste do login que falhou. O teste do login contra o site publicado cria uma conta dessas a cada vez. Apague-as pelo console (`https://caminho-remoto-keycloak.onrender.com/admin`, realm `caminho-remoto`, Users).
- O tema de login publicado vem da `main` do front, no build da imagem do Keycloak. Depois de mudar o tema, faça **Manual Deploy** do `caminho-remoto-keycloak` no Render.
- Prévias da Vercel (branches) usam a mesma API e o mesmo Keycloak do site publicado. O login numa prévia volta para o site publicado, não para a prévia.
- A pasta do front antigo, `ProjetoClaudio\caminho-remoto`, ainda tem como `origin` o mesmo endereço do GitHub, que agora guarda este front. Não faça push de lá.
- `docs/design/referencia-inspiracao.png` é a imagem de outra marca usada só como inspiração de estilo e foi junto para o GitHub. Se o repositório for público, avalie tirar.
- A API falsa usa a porta 8080, a mesma da API de verdade. Pare uma antes de subir a outra. (Os testes no navegador usam a 8099 e não brigam com nenhuma das duas.)
- Cada `npm run teste:login` cria uma conta de teste no Keycloak local. Apague as antigas de vez em quando (console › realm `caminho-remoto` › Users).
- O tema de login vive neste repositório e é copiado para o Keycloak. Depois de mudar o tema, copie de novo (`tema-keycloak/README.md`).

## Próximos passos sugeridos

1. Decidir o que fazer com a API e o Keycloak que dormem no plano gratuito (três saídas acima).
2. Antes de 05/01/2027, trocar o banco do Keycloak (o Postgres gratuito vence).
3. "Esqueci minha senha" e confirmação de e-mail no Keycloak publicado: dependem de um servidor de e-mail.
4. Rodar os testes num CI (GitHub Actions) a cada push, se o dono quiser.
5. Mostrar ao dono as telas que não tinham desenho (cursos, curso, compra, vídeos e as de afiliado), como pede `docs/design/telas.md`.
6. Responder as decisões em aberto mais urgentes: a regra que liga vaga e curso e as profissões do MVP.
7. Planejar com a API a troca dos dados de exemplo pelos de verdade, um serviço por vez.
