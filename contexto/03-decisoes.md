# Decisões

## Do dono (05/12/2026)

| Assunto | Decisão |
| --- | --- |
| Plano (`docs/plano-proposto.md`) | Aprovado |
| Estilo | CSS Modules, sem biblioteca |
| Lint | Biome (`biome.json`, com a regra que proíbe `any`) |
| Tema do Keycloak | Tema comum, só FreeMarker e CSS |
| Perguntas do plano | Seguir o design, como solução provisória marcada com `// DECISÃO EM ABERTO:` |
| Organização | Manter a arquitetura de pastas sempre completamente organizada |
| GitHub | Enviar para `Matheus-Ueti/caminho-remoto` |
| Movimento reduzido (06/12/2026) | Versão suave: com `prefers-reduced-motion`, nada se desloca, mas as chegadas esmaecem, a anotação se escreve e o "PASSO" é datilografado. Antes, nada se mexia, e o dono não via as animações no próprio computador |

As perguntas do plano ficaram assim, todas provisórias:

- **Vaga que saiu do catálogo:** busca + vagas mais recentes.
- **Área do aluno:** nome e e-mail reais do `/auth/eu`; o resto é exemplo, com aviso e selo.
- **Certificado:** página pública.
- **Rodapé:** sem "Sobre", "Perguntas frequentes" e "Contato".
- **Nome:** "Caminho Remoto", só em `src/configuracao/site.ts`.

## Técnicas, tomadas na construção

Cada uma segue as regras do `CLAUDE.md`. Nenhuma decide um item em aberto.

### Estrutura

- **Código em `src/` e rotas em dois grupos.** `(site)` para o que é público e `(area-do-aluno)` para o que precisa de login. Cada grupo tem o seu layout, e a proteção fica só no segundo.
- **`/afiliado` no grupo público e `/afiliado/*` na área do aluno.** O design põe o painel de afiliado no menu da área do aluno, e `telas.md` diz que ele precisa de login. A página que explica o programa continua aberta.
- **Um componente por arquivo, com o `.module.css` ao lado,** agrupados por assunto (`componentes/vagas/`, `componentes/perfil/`...). Peças gerais ficam em `componentes/ui/`.
- **Tudo o que é temporário em `src/dados-mock/`,** lido só pelos serviços: os dados de exemplo e a memória do servidor.

### Sessão e login

- **Uma consulta ao `/auth/eu` por troca de página,** num provedor compartilhado (`ProvedorDaSessao`) que o cabeçalho e a proteção da área do aluno usam. Enquanto não há resposta, o cabeçalho não mostra nem "Entrar" nem o nome. Nas trocas seguintes, ele mantém o último estado conhecido, para não piscar.
- **Três estados: logado, deslogado e fora do ar.** "Fora do ar" não é "deslogado": a área do aluno mostra "Não conseguimos confirmar seu login agora" com "Tentar de novo", em vez de mandar a pessoa para uma API que não responde.
- **Sem login, a área do aluno leva direto para o login da API,** com `location.replace`, para a página protegida não ficar no histórico.

### Dados

- **Os dados da área do aluno são carregados no navegador** (`useCarregamento`). Hoje são exemplos, mas quando vierem da API vão precisar do cookie de sessão, que o servidor do front não recebe em produção. Assim, quando a API existir, só os serviços mudam.
- **As vagas são buscadas no servidor do front,** porque `/vagas` é pública e não precisa de cookie.
- **A resposta das vagas separa os casos:** encontradas, nenhum resultado, removida (404) e fora do ar. Na busca, a tela ainda separa "nenhuma vaga com esse texto", "nenhuma vaga com esses filtros" e "catálogo vazio".
- **O curso sugerido na página da vaga é o primeiro do catálogo,** com o selo "Exemplo", até existir a regra que liga vaga e curso. O vídeo da lateral é o da vaga ou, se não houver, o do curso sugerido.

### Busca de vagas

- **Contrato e nível saem de palavras do anúncio:** primeiro o título, depois o resumo, sem acento e com palavras inteiras.
- **O estado sai do fim do campo `local`** ("Cidade, UF"). Sem estado, a vaga vale para o Brasil todo e aparece em qualquer filtro de estado.
- **Filtros e página ficam no endereço,** com o nível como `estagio`, `junior` ou `pleno`. O painel de filtros usa `useOptimistic`, para a escolha aparecer na hora enquanto a lista carrega.
- **Todos os 27 estados no filtro.** O design listava só os presentes nas vagas de exemplo.
- **A busca funciona sem JavaScript:** formulário GET com os filtros em campos escondidos.
- **"Limpar" tira os filtros e mantém a busca,** como no protótipo.
- **Paginação com reticências acima de 7 páginas** (1 … 4 5 6 … 12), para caber no celular.

### Afiliados e compra

- **Memória no `globalThis`,** para não zerar quando o Next recarrega arquivos em desenvolvimento.
- **Código do link com 6 caracteres sem letras parecidas** (sem 0/o, 1/l/i), fácil de falar num vídeo.
- **Link curto mostrado sem o `http://`,** e copiado completo.
- **"Aprovar (teste)" é um formulário com ação de servidor,** e cada afiliado só aprova as próprias comissões.
- **A compra não pede dados de cartão:** Pix ou Cartão são só uma escolha. A confirmação avisa que a compra ainda não libera o curso na área do aluno.

### Telas e visual

- **Funções desenhadas que ainda não existem usam o `BotaoEmBreve`** (enviar foto, baixar PDF do currículo, excluir conta...): o clique avisa que ainda não está disponível, em vez de fingir que funcionou.
- **"Baixar PDF" do certificado abre a impressão do navegador,** como no front antigo, com CSS de impressão que esconde cabeçalho, rodapé e botões.
- **Menu do celular aberto:** não havia desenho. Virou um cartão de papel que desce do cabeçalho e fecha ao trocar de página ou apertar Esc.
- **O convite "Crie sua conta grátis" some para quem está logado.** No lugar fica só o espaço antes do rodapé.
- **O aviso "As candidaturas acontecem no site original de cada vaga" fica no rodapé de todas as páginas,** e não só no início.
- **404 e erro no estilo do Aviso do login:** colagem ao fundo e cartão branco.

### CSS

- **CSS global só para cores, papéis rasgados e todas as animações.** O CSS Modules renomeia os `@keyframes` de cada arquivo, então as animações não podem ficar nos módulos.
- **Quando um componente ajusta outro,** a regra usa duas classes (ex.: `.cabecalho .soNoComputador`). Assim ela vence, venha o CSS do outro componente antes ou depois.
- **Chips de 36 px têm a área de toque estendida até 44 px** por um `::after`. O desenho continua igual e a regra de acessibilidade é cumprida.
- **Imagens com `next/image`,** que no celular entrega versões menores dos ícones de 640 px.

### Animações da página inicial (06/12/2026)

- **Presas à rolagem, e não a um tempo.** É o mesmo jeito que o site já usava para papéis, fitas e carimbos (`animation-timeline: view()`). Não precisa de JavaScript nem de biblioteca, e a cena anda junto com o dedo, como um stop-motion.
- **O cartão inteiro é a referência da cena** (`view-timeline: --montagem`), e não cada peça. Assim o papel, a fita, o recorte e o carimbo seguem uma ordem fixa. Com a referência em cada peça, um carimbo pequeno no alto do cartão bateria antes de o papel terminar de cair.
- **Na faixa de vídeos, a referência é a faixa.** Ela rola para o lado, e um `view()` lá dentro media essa rolagem: as animações dos cartões de vídeo nunca rodavam. Esse problema já existia antes desta mudança.
- **A escrita do título acompanha o bloco anotação + título.** Presa só à anotação, ela aparecia pela metade ("do jeito mais si") ao abrir a página numa tela de notebook, com o "Como funciona" no pé da tela.
- **A profundidade da colagem só fica parada no fim dentro do `@supports`.** Fora dele, a animação dura 0 s e, sem preenchimento, não muda nada. Com preenchimento, as peças ficariam deslocadas nos navegadores sem suporte.

### Datas, status e detalhes

- **Datas sempre no horário de Brasília.** Momentos com fuso (ex.: a hora de uma venda) viram a data de Brasília; datas sem hora valem pelo dia escrito.
- **`loading.tsx` só em `/vagas/[id]`.** Em todo o grupo, ele fazia as páginas inexistentes responderem 200 em vez de 404.
- **"Abrir conta de login" leva ao console de conta do Keycloak,** pela variável `NEXT_PUBLIC_CONTA_DE_LOGIN_URL`. Ainda precisa do ok do dono (está em `07-pendencias.md`).

### Tema do Keycloak

- **Herda do tema `base`, com o próprio `template.ftl`,** cuja macro aceita os mesmos parâmetros do `base`. Assim, as telas não desenhadas também ficam com o visual de papel.
- **Sem JavaScript.** O botão "Mostrar senha" ficou de fora.
- **Endereço do site e dos termos em `theme.properties`.** Sem endereço dos termos, a frase do cadastro fica sem link.
- **Mensagens de erro reescritas no tom do site,** em `messages_pt_BR.properties`.

### Ferramentas

- **A API falsa ficou em `ferramentas/api-falsa/`** (`npm run api-falsa`). Ela não é funcionalidade do site: serve para ver e testar sem a API Java e o Keycloak.
