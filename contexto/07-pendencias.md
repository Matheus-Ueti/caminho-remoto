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
- Ativar o tema de login: `"loginTheme": "caminho-remoto"` no realm.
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

- Login e cadastro com o Keycloak de verdade.
- O tema de login num Keycloak de verdade.
- Celulares de verdade e leitores de tela.

## Cuidados

- A pasta do front antigo, `ProjetoClaudio\caminho-remoto`, ainda tem como `origin` o mesmo endereço do GitHub, que agora guarda este front. Não faça push de lá.
- `docs/design/referencia-inspiracao.png` é a imagem de outra marca usada só como inspiração de estilo e foi junto para o GitHub. Se o repositório for público, avalie tirar.
- A API falsa usa a porta 8080, a mesma da API de verdade. Pare uma antes de subir a outra.

## Próximos passos sugeridos

1. Instalar o Keycloak em `ProjetoClaudio/keycloak`, subir a API e testar o login de ponta a ponta.
2. Instalar o tema (`tema-keycloak/README.md`) e conferir as quatro telas de login.
3. Mostrar ao dono as telas que não tinham desenho (cursos, curso, compra, vídeos e as de afiliado), como pede `docs/design/telas.md`.
4. Responder as decisões em aberto mais urgentes: a regra que liga vaga e curso e as profissões do MVP.
5. Planejar com a API a troca dos dados de exemplo pelos de verdade, um serviço por vez.
