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
- Hospedagem definitiva. Hoje é provisória, escolhida pelo dono em 06/12/2026: site na Vercel e API no Render, no plano gratuito.
- **A API do site publicado dorme** depois de 15 minutos sem visitas, e quem chega nesse tempo vê "Não conseguimos carregar as vagas agora" por cerca de 1 minuto. As saídas apresentadas ao dono:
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
- Juntar as branches `login-com-o-front-novo` e `hospedagem-no-render` da API, e trocar a branch do serviço no Render para `main`.
- **Login no site publicado:** hospedar o Keycloak e configurar a API do Render com o endereço dele, o segredo do cliente e `autenticacao.front.origem` com o endereço da Vercel. Cuidado: com o site em `vercel.app` e a API em `onrender.com`, são sites diferentes, e o cookie de sessão (`SameSite=Lax`) não vai junto nos pedidos que o site faz à API. Vai ser preciso um domínio próprio com os dois embaixo dele, ou a Vercel repassando os pedidos à API.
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

- Celulares de verdade e leitores de tela.
- "Esqueci minha senha" e a confirmação de e-mail, que dependem de um servidor de e-mail.

## Cuidados

- A API do site publicado roda no plano gratuito do Render e dorme sem visitas: quem chega depois de 15 minutos parados vê "Não conseguimos carregar as vagas agora" por cerca de 1 minuto (detalhes em `06-como-rodar-e-testar.md`, "Site publicado").
- Na Vercel, só `NEXT_PUBLIC_API_URL` está definida. Sem `NEXT_PUBLIC_SITE_URL`, o link curto de afiliado mostrado no site publicado começa com `http://localhost:3000`.
- O serviço do Render publica a branch `hospedagem-no-render` da API. Depois de juntá-la na `main`, troque a branch em Settings › Build & Deploy do serviço.
- A pasta do front antigo, `ProjetoClaudio\caminho-remoto`, ainda tem como `origin` o mesmo endereço do GitHub, que agora guarda este front. Não faça push de lá.
- `docs/design/referencia-inspiracao.png` é a imagem de outra marca usada só como inspiração de estilo e foi junto para o GitHub. Se o repositório for público, avalie tirar.
- A API falsa usa a porta 8080, a mesma da API de verdade. Pare uma antes de subir a outra. (Os testes no navegador usam a 8099 e não brigam com nenhuma das duas.)
- Cada `npm run teste:login` cria uma conta de teste no Keycloak local. Apague as antigas de vez em quando (console › realm `caminho-remoto` › Users).
- O tema de login vive neste repositório e é copiado para o Keycloak. Depois de mudar o tema, copie de novo (`tema-keycloak/README.md`).

## Próximos passos sugeridos

1. Juntar na `main`: no front, o PR #2 (`movimento-reduzido-suave`) e depois o #3 (`login-e-testes`); na API, `login-com-o-front-novo` e depois `hospedagem-no-render`.
2. Decidir o que fazer com a API que dorme no plano gratuito (três saídas acima).
3. Fazer o login funcionar no site publicado.
4. Rodar os testes num CI (GitHub Actions) a cada push, se o dono quiser.
5. Mostrar ao dono as telas que não tinham desenho (cursos, curso, compra, vídeos e as de afiliado), como pede `docs/design/telas.md`.
6. Responder as decisões em aberto mais urgentes: a regra que liga vaga e curso e as profissões do MVP.
7. Planejar com a API a troca dos dados de exemplo pelos de verdade, um serviço por vez.
