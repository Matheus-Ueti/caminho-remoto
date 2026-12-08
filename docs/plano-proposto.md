# Plano do front (aprovado)

Proposto em 05/12/2026, junto com o design, e **aprovado pelo dono no mesmo dia**, com estas escolhas: **CSS Modules**, **Biome** e o **tema do Keycloak em FreeMarker + CSS**. Para as perguntas do fim deste arquivo, a resposta foi seguir o que o design mostra, como solução provisória (veja `decisoes-em-aberto.md`).

Na construção, o código foi para `src/` e as rotas foram separadas em dois grupos: `(site)` para as páginas públicas e `(area-do-aluno)` para as que precisam de login. A organização das pastas está no `README.md`.

Todas as rotas da tabela abaixo existem desde 05/12/2026. As telas sem desenho ainda precisam ser mostradas ao dono (`design/telas.md`).

## Stack

- **Next.js 16 (App Router), React 19 e TypeScript estrito**, na porta 3000. Requer Node 20.9 ou mais novo.
- **Por que Next.js:** a compra simulada, o link curto `/s/[codigo]` e os cookies httpOnly dos afiliados rodam no servidor do front. Sem servidor próprio (React + Vite puro), essa lógica teria que ir para a API (seção 10 do contexto).
- **Estilo:** o design usa muito CSS próprio (`border-image` para o papel rasgado, `@keyframes`, animação por rolagem). A sugestão é **CSS Modules** nos componentes mais um CSS global com as cores, as classes de papel e as animações. Isso não instala nada. Tailwind é a alternativa, mas é uma biblioteca a mais. *Decidido: CSS Modules.*
- **Fontes:** `next/font/google` com Figtree, Courier Prime e Caveat (já vem no Next).
- **Ícones:** SVG inline com traço, como no design. Sem biblioteca de ícones.
- **Validação de formulários:** escrita à mão em TypeScript, com mensagens em português. Sem biblioteca.
- **Lint:** o gerador do Next cria `eslint.config.mjs` (e `postcss.config.mjs` se usar Tailwind), o que quebra a regra de não ter `.mjs`. A sugestão é usar o **Biome**, configurado em `biome.json`, com a regra que bloqueia `any`. É uma biblioteca, então *precisa do ok do dono*. Use `next.config.ts`. *Decidido: Biome.*

## Rotas

| Rota | Tela do design | Situação |
| --- | --- | --- |
| `/` | `Main.dc.html` | Desenhada |
| `/vagas` | `Vagas.dc.html` | Desenhada. Busca, filtros e página ficam no endereço: `?busca=&pagina=&contrato=&nivel=&uf=&salario=` |
| `/vagas/[id]` | `Vaga.dc.html` | Desenhada, incluindo o estado de vaga que saiu do catálogo |
| `/cursos` | não desenhada | Lista de cursos; seguir os cartões de curso da página inicial |
| `/cursos/[slug]` | não desenhada | Precisa continuar aceitando os parâmetros UTM |
| `/checkout/[slug]` e `/checkout/[slug]/confirmado` | não desenhadas | Compra simulada, sem dados de cartão |
| `/videos` | não desenhada | Seguir os cartões de vídeo da página inicial |
| `/aluno` | `Aluno.dc.html` | Desenhada. A API manda a pessoa para cá depois do login |
| `/perfil` | `MeuPerfil.dc.html` | Desenhada (foto, dados pessoais, endereço, privacidade). As competências e os certificados, que ficavam no `/perfil` do front antigo, passaram para `/pontos`. A foto é guardada no banco da API desde 06/12/2026 |
| `/curriculo` | `Curriculo.dc.html` | Desenhada. Rota nova, aprovada com o plano |
| `/pontos` | `Pontos.dc.html` | Desenhada. Rota nova, aprovada com o plano |
| `/certificados/[codigo]` | `Certificado.dc.html` | Desenhada |
| `/afiliado` | não desenhada | Explica o programa |
| `/afiliado/cadastro` e `/afiliado/novo-link` | não desenhadas | Formulários no mesmo estilo de Meu perfil |
| `/afiliado/kit-shorts` | não desenhada | Modelos de texto com botão de copiar |
| `/afiliado/painel` | `Afiliado.dc.html` | Desenhada |
| `/s/[codigo]` | não tem tela | Rota de servidor: registra o clique e redireciona (seção 5.6) |
| `/entrar` e `/cadastro` | não têm tela | Só redirecionam para o Keycloak |
| Login e cadastro do Keycloak | `Entrar.dc.html`, `Cadastro.dc.html` e `Aviso.dc.html` | Viram um **tema do Keycloak**, não telas do Next |
| 404, erro e carregamento | não desenhadas | Usar o estilo de `Aviso.dc.html` |

## Serviços (as telas só falam com eles)

- `vagas.ts`: `buscarVagas(busca?)` e `buscarVagaPorId(id)`. A resposta separa quatro casos: vagas encontradas, nenhum resultado, vaga removida (404) e API fora do ar. Desde 07/12/2026, guarda a última lista da API por 30 minutos (cache do Next) e tira dela a busca e a vaga por id.
- `filtrosDeVagas.ts`: detecta contrato (CLT ou PJ) e nível (estágio, júnior, pleno) por palavras no título e no resumo, e o estado pelo campo `local` ("Cidade, UF"; "Brasil" vale para todos). Filtra e pagina de 20 em 20.
- `autenticacao.ts`: `buscarUsuarioLogado()` (no navegador, com `credentials: 'include'`) e os endereços de entrar, criar conta e sair.
- `cursos.ts`, `videos.ts`, `aluno.ts`: `// MOCK:` com os dados do apêndice do contexto.
- `perfil.ts`, `curriculo.ts`, `pontos.ts`: `// MOCK:` até a API guardar esses dados.
- `fotoDePerfil.ts` (06/12/2026): `buscarFotoDePerfil()`, `enviarFotoDePerfil(foto)` e `removerFotoDePerfil()`, de verdade, chamando `/perfil/foto` da API no navegador, com `credentials: 'include'`.
- `compras.ts` e `afiliados.ts`: em memória no servidor do front, como hoje, com a configuração dos afiliados num arquivo só, marcado `// DECISÃO EM ABERTO:`.

## Pontos já combinados

- A proteção das telas da área do aluno roda no navegador, chamando `/auth/eu`. No servidor do Next ela funcionaria em desenvolvimento (cookie não separa por porta), mas quebraria em produção.
- Depois do login, a API sempre manda para `/aluno` (fixo na API). Quem tenta abrir outra tela da área do aluno sem login cai em `/aluno` depois de entrar.
- Os itens da seção 7 do contexto que dependem do dono ficam como estão, marcados com `// DECISÃO EM ABERTO:`.

## Perguntas feitas ao dono

Respondidas em 05/12/2026: seguir o que o design mostra, como solução provisória (`decisoes-em-aberto.md`). Cada ponto continua marcado com `// DECISÃO EM ABERTO:` no código.

1. **Vaga que saiu do catálogo:** mostrar busca e vagas recentes (opção usada no design) ou passar a incluir o título no link da vaga? *Ficou: busca e vagas recentes.*
2. **Área do aluno:** cumprimentar com o nome real de `/auth/eu` e mostrar cursos e certificados com o selo "Exemplo" enquanto forem mock? *Ficou: sim.*
3. **Página do certificado:** pública (para mandar o link) ou só com login? *Ficou: pública.*
4. **Rodapé:** deixar fora "Sobre", "Perguntas frequentes" e "Contato" até existir conteúdo? (O design já está sem eles.) *Ficou: fora.*
5. **Nome:** `caminho-remoto` ou `trampo-remoto`? O design usa "Caminho Remoto", e o nome deve ficar num lugar só. *Ficou: "Caminho Remoto", só em `configuracao/site.ts`. O nome final continua em aberto.*
6. **Onde criar o front:** respondida. É este repositório.
