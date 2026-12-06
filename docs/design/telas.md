# Telas do design

Cada tela está em `telas-fonte/<arquivo>`. Os textos, as vagas e os dados da "Maria Exemplo" são de exemplo: no site, eles vêm da API ou dos serviços mock.

Algumas telas têm **estados de teste** (os "Tweaks" do design). Eles estão declarados no atributo `data-props` do script no fim de cada arquivo e mostram como a tela fica em cada situação. Todos esses estados precisam existir no site.

## Público

| Tela | Arquivo | Rota | Estados |
| --- | --- | --- | --- |
| Página inicial | `Main.dc.html` | `/` | Topo deslogado e logado (`logado`) |
| Busca de vagas | `Vagas.dc.html` | `/vagas` | Resultados, nenhum resultado, carregando, API fora do ar (`estado`). Os filtros funcionam de verdade no protótipo |
| Página da vaga | `Vaga.dc.html` | `/vagas/[id]` | Vaga ativa ou que saiu do catálogo (`situacao`) |

## Login (tema do Keycloak)

| Tela | Arquivo | Página do Keycloak | Estados |
| --- | --- | --- | --- |
| Entrar | `Entrar.dc.html` | `login.ftl` | Erro de e-mail ou senha (`erro`), link "Esqueci minha senha" (`esqueciSenha`, desligado até existir servidor de e-mail) |
| Criar conta | `Cadastro.dc.html` | `register.ftl` | E-mail já cadastrado e senhas diferentes (`erros`) |
| Aviso | `Aviso.dc.html` | `login-page-expired.ftl` e `error.ftl` | Página expirada ou erro genérico (`tipo`) |

## Área do aluno (precisa de login)

| Tela | Arquivo | Rota | Observações |
| --- | --- | --- | --- |
| Início do aluno | `Aluno.dc.html` | `/aluno` | Resumo, continuar curso, meus cursos, checklist do perfil |
| Meu perfil | `MeuPerfil.dc.html` | `/perfil` | Foto, dados pessoais (com exemplo de erro de validação), endereço com CEP, privacidade. A foto é guardada no banco da API desde 06/12/2026 |
| Currículo | `Curriculo.dc.html` | `/curriculo` | Arquivo, currículo montado na plataforma, prévia do PDF |
| Pontos e certificados | `Pontos.dc.html` | `/pontos` | Nível, conquistas, certificados, competências, regras e histórico (valores de exemplo) |
| Certificado | `Certificado.dc.html` | `/certificados/[codigo]` | Pública, como solução provisória (`decisoes-em-aberto.md`) |
| Painel de afiliado | `Afiliado.dc.html` | `/afiliado/painel` | Cliques, vendas, comissões e links, com os avisos da seção 9 |

## Ainda sem desenho

`/cursos`, `/cursos/[slug]`, `/checkout/[slug]` e a compra confirmada, `/videos`, `/afiliado`, `/afiliado/cadastro`, `/afiliado/novo-link`, `/afiliado/kit-shorts`, e as páginas de 404, erro e carregamento.

Foram montadas em 05/12/2026 com os mesmos componentes (veja `guia-visual.md`). Falta mostrá-las ao dono antes de considerá-las prontas.

## Capturas de tela

Para ter imagens de referência, exporte as telas do design no claude.ai (Compartilhar › Exportar) e salve em `docs/design/capturas/`.
