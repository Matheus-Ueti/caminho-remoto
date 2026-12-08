# Telas

Para cada rota: de onde veio o desenho, os componentes principais, os estados e de onde vêm os dados. Os arquivos de desenho estão em `docs/design/telas-fonte/`.

O cabeçalho de todas as telas tem a casinha que leva ao início (no celular, o item "Início" do menu). O nome do site não é link (07/12/2026).

## Públicas — `src/app/(site)/`

| Rota | Desenho | Componentes | Estados | Dados |
| --- | --- | --- | --- | --- |
| `/` | `Main.dc.html` | `SecaoHeroi`, `ComoFunciona`, `VagasRecentes`, `CartaoDeCurso`, `CartaoDeVideo`, `ConviteParaCadastro` | topo deslogado e logado; vagas carregando, fora do ar ou catálogo vazio; vídeos somem se não houver | 6 primeiras vagas (API); cursos e vídeos de exemplo |
| `/vagas` | `Vagas.dc.html` | `FormularioDeBusca`, `SugestoesDeBusca`, `PainelDeFiltros`, `FiltrosNoCelular`, `ResultadoDaBusca`, `FolhaDeVagas`, `Paginacao` | resultados, nenhum resultado na busca, filtros sem resultado, catálogo vazio, carregando, fora do ar | API, filtrada e paginada no front |
| `/vagas/[id]` | `Vaga.dc.html` | `DetalheDaVaga`, `BotaoCompartilhar`, `OutrasVagas`, `VagaRemovida` | ativa, removida do catálogo (404 da API), fora do ar, carregando | API; curso e vídeo sugeridos de exemplo |
| `/cursos` | sem desenho | `CabecalhoDePagina`, `CartaoDeCurso` | lista, vazio | exemplo |
| `/cursos/[slug]` | sem desenho | `DetalheDoCurso` | curso, inexistente (404) | exemplo; aceita os parâmetros UTM |
| `/checkout/[slug]` | sem desenho | `FormularioDeCompra`, `AvisoDeExemplo` | formulário, erros por campo, enviando | ação `confirmarCompraDeDemonstracao` |
| `/checkout/[slug]/confirmado` | sem desenho | `Selo`, `BotaoLink` | confirmado | exemplo |
| `/videos` | sem desenho | `CartaoDeVideo` | lista, vazio | exemplo |
| `/afiliado` | sem desenho | `ComoFuncionaOPrograma`, `DicaDosShorts` | — | configuração dos afiliados |
| `/certificados/[codigo]` | `Certificado.dc.html` | `FolhaDoCertificado`, `BotaoImprimir`, `BotaoCopiar` | certificado, inexistente (404) | exemplo (pública por enquanto) |

## Área do aluno — `src/app/(area-do-aluno)/`

Todas passam pela proteção: carregando, deslogado (vai para o login), fora do ar (cartão com "Tentar de novo") e logado. Todas têm o menu lateral, com a foto de perfil, que no celular vira uma faixa que rola para o lado.

| Rota | Desenho | Componentes | O que mostra | Dados |
| --- | --- | --- | --- | --- |
| `/aluno` | `Aluno.dc.html` | `InicioDoAluno`, `BannerDoAluno` | saudação com o primeiro nome, resumo em números, continuar curso, meus cursos, checklist do perfil | nome do login; resto de exemplo |
| `/perfil` | `MeuPerfil.dc.html` | `ConteudoDoPerfil`, `CartaoDaFoto`, `FormularioDeDadosPessoais`, `FormularioDeEndereco`, `PrivacidadeEConta` | foto (enviar, usar a câmera, trocar e remover), dados pessoais com validação, e-mail somente leitura, endereço com CEP, privacidade | foto guardada no banco da API; nome e e-mail do login; o resto é exemplo, e nada dele é guardado |
| `/curriculo` | `Curriculo.dc.html` | `ConteudoDoCurriculo`, `ArquivoDoCurriculo`, `PreviaDoCurriculo` | arquivo, montador (resumo com contador, experiências, formação com certificados automáticos, habilidades, idiomas, LinkedIn), prévia que acompanha a digitação | exemplo |
| `/pontos` | `Pontos.dc.html` | `ConteudoDosPontos` | nível e barra até o próximo, conquistas, certificados, competências, regras, histórico | exemplo, "regras em definição" |
| `/afiliado/cadastro` | sem desenho | `FormularioDeCadastroDeAfiliado` | nome e e-mail já preenchidos pelo login | memória do servidor |
| `/afiliado/painel` | `Afiliado.dc.html` | `PainelDoAfiliado`, `EtiquetaDaOrigem` | cliques, vendas, comissões, links com copiar, comissões com "Aprovar (teste)"; estados vazios | memória do servidor |
| `/afiliado/novo-link` | sem desenho | `FormularioDeNovoLink`, `LinkGerado` | formulário e, depois de gerar, o link curto pronto para copiar | memória do servidor |
| `/afiliado/kit-shorts` | sem desenho | `DicaDosShorts`, `BotaoCopiar` | 5 modelos de texto com "Copiar texto" e o selo "Exemplo" | exemplo |

Sem o cookie de afiliado, o painel, o novo link e o cadastro já feito redirecionam conforme o caso. O painel e o novo link levam ao cadastro; o cadastro leva ao painel se a pessoa já for afiliada.

## Redirecionamentos e telas especiais

| Rota | O que faz |
| --- | --- |
| `/entrar` | 307 para `{API}/oauth2/authorization/keycloak` |
| `/cadastro` | 307 para `{API}/oauth2/authorization/keycloak?cadastro=true` |
| `/s/[codigo]` | conta o clique, grava o cookie de atribuição e leva ao curso com os UTM; código inexistente vai para `/` |
| qualquer outra | 404 no estilo do Aviso (`not-found.tsx`) |
| erro inesperado | tela "Algo deu errado" com "Tentar de novo" (`error.tsx`) |

## Tema do Keycloak — `tema-keycloak/caminho-remoto/login/`

| Arquivo | Desenho | Estados |
| --- | --- | --- |
| `login.ftl` | `Entrar.dc.html` | erro "E-mail ou senha incorretos"; "Esqueci minha senha" só com `resetPasswordAllowed` |
| `register.ftl` | `Cadastro.dc.html` | e-mail já cadastrado (com link "Entrar"), senhas diferentes, campos obrigatórios |
| `login-page-expired.ftl` | `Aviso.dc.html` | página expirada |
| `error.ftl` | `Aviso.dc.html` | algo deu errado |
