# Caminho Remoto

Front da plataforma que junta **vagas de emprego home office**, **cursos de qualificação** para essas vagas e um **programa de afiliados** que divulga os cursos. Visual de colagem de papel rasgado, pensado primeiro para o celular.

Feito com **Next.js 16 (App Router), React 19 e TypeScript estrito**, estilo em **CSS Modules** e lint com **Biome**. A API (Java + Spring Boot) e o Keycloak ficam no repositório `caminho-remoto-api`.

## Como rodar

Precisa de Node 20.9 ou mais novo. Rode os comandos na raiz do projeto (onde está o `package.json`).

```bash
npm install
npm run dev
```

O site abre em http://localhost:3000. A porta precisa ser a 3000: é a única que a API aceita.

> **PowerShell:** se aparecer "npm.ps1 não pode ser carregado porque a execução de scripts foi desabilitada", use `npm.cmd` no lugar de `npm` (ex.: `npm.cmd run dev`), ou rode no Prompt de Comando ou no Git Bash.

Para as vagas e o login funcionarem, suba antes a API (porta 8080) e o Keycloak (porta 8180), como explica o README da API. Nesta máquina, os dois guardam os dados num PostgreSQL local (`contexto/06-como-rodar-e-testar.md`, "Banco desta máquina"). Sem a API, o site abre do mesmo jeito e mostra o aviso de que as vagas não carregaram.

**Para só ver o site, sem a API:** rode `npm run api-falsa` num terminal e `npm run dev` em outro. A API falsa responde na porta 8080 com as vagas de exemplo do design, um login simulado e a foto de perfil guardada na memória (detalhes em `ferramentas/README.md`).

Os endereços padrão estão em `.env.example`. Só crie um `.env.local` se a API ou o front rodarem em outro lugar.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Site em modo de desenvolvimento |
| `npm run build` | Gera a versão de produção |
| `npm run start` | Roda a versão de produção |
| `npm run typecheck` | Confere os tipos do TypeScript |
| `npm run lint` | Confere o código e a formatação (Biome) |
| `npm run format` | Corrige a formatação e a ordem dos imports |
| `npm run teste` | Testes de unidade (Vitest) |
| `npm run teste:assistir` | Testes de unidade, rodando de novo a cada arquivo salvo |
| `npm run teste:navegador` | Testes no navegador (Playwright), com a API falsa e um build próprio nas portas 3099 e 8099 |
| `npm run teste:login` | Teste do login real (precisa do Keycloak, da API e do site rodando) |
| `npm run api-falsa` | API falsa na porta 8080, para ver o site sem a API Java |

## Organização das pastas

```
caminho-remoto/
├── contexto/                  tudo o que foi feito na criação do projeto: decisões, arquitetura, testes
├── docs/                      handoff: contexto funcional, plano, decisões em aberto e o design
├── ferramentas/               API falsa para ver o site sem a API e o script das imagens
├── public/assets/             imagens prontas do design (papéis, fitas, selos, colagem)
├── tema-keycloak/             tema das telas de login, em FreeMarker + CSS
├── testes/                    testes automatizados: unidade/ (Vitest), navegador/ e login-real/ (Playwright)
└── src/
    ├── app/                   só rotas (App Router)
    │   ├── (site)/            páginas públicas: cabeçalho, conteúdo e rodapé
    │   ├── (area-do-aluno)/   precisa de login: proteção no navegador e menu lateral
    │   ├── entrar/, cadastro/ só redirecionam para o login do Keycloak
    │   └── s/[codigo]/        link curto de afiliado
    ├── componentes/           componentes React, cada um com o seu .module.css ao lado
    │   ├── ui/                peças gerais: botão, etiqueta, carimbo, fita, selo, campos
    │   ├── estrutura/         cabeçalho, rodapé, colagem do topo, bordas rasgadas
    │   ├── sessao/            quem está logado (pergunta o /auth/eu a cada página)
    │   ├── area-do-aluno/     proteção, menu lateral e carga de dados no navegador
    │   └── inicio/ vagas/ cursos/ videos/ compra/ aluno/ perfil/ curriculo/ pontos/ certificado/ afiliado/
    ├── servicos/              a única porta para os dados: as telas só chamam estas funções
    ├── acoes/                 ações de servidor dos formulários (afiliados e compra)
    ├── dados-mock/            dados de exemplo e memória do servidor (somem com a API)
    ├── configuracao/          nome do site, endereços e regras dos afiliados num lugar só
    ├── tipos/                 tipos do TypeScript, um arquivo por assunto
    ├── utilitarios/           formatação, textos, listas e validação de formulários
    └── estilos/globais.css    cores, papéis rasgados, animações e regras gerais
```

Regras de onde cada coisa vai:

- **Rota nova:** uma pasta em `src/app/(site)` ou `src/app/(area-do-aluno)`, com `page.tsx` e, se precisar, um `page.module.css`.
- **Dados:** a tela chama uma função de `src/servicos/`. Nenhuma tela lê `src/dados-mock/` direto. Quando a API tiver o dado, só o serviço muda.
- **Estilo:** cores, papéis e animações em `src/estilos/globais.css`; o resto no `.module.css` do componente.
- **Marcações:** `// MOCK:` no que é temporário e `// DECISÃO EM ABERTO:` no que depende do dono.
- **Testes:** em `testes/unidade/`, na mesma pasta que o arquivo testado tem em `src/` (ex.: `testes/unidade/servicos/vagas.test.ts`); telas em `testes/navegador/`, um arquivo por assunto. Os testes precisam de Node 22.12 ou mais novo.

## Rotas

| Rota | Tela | Dados |
| --- | --- | --- |
| `/` | Página inicial | vagas da API; cursos e vídeos de exemplo |
| `/vagas` | Busca de vagas com filtros e páginas no endereço | API |
| `/vagas/[id]` | Vaga ativa ou que saiu do catálogo | API |
| `/cursos`, `/cursos/[slug]` | Lista e página do curso (aceita os parâmetros UTM) | exemplo |
| `/checkout/[slug]`, `.../confirmado` | Compra de demonstração, sem cobrança e sem dados de cartão | memória do servidor |
| `/videos` | Vídeos curtos | exemplo |
| `/afiliado` | Explica o programa de afiliados | configuração |
| `/certificados/[codigo]` | Página do certificado (pública por enquanto) | exemplo |
| `/aluno`, `/perfil`, `/curriculo`, `/pontos` | Área do aluno (precisa de login) | exemplo; nome e e-mail do login; foto de perfil da API |
| `/afiliado/cadastro`, `/painel`, `/novo-link`, `/kit-shorts` | Área do afiliado (precisa de login) | memória do servidor |
| `/s/[codigo]` | Link curto: conta o clique e leva ao curso | memória do servidor |
| `/entrar`, `/cadastro` | Levam para o login e o cadastro do Keycloak | API |

## O que é de verdade e o que é exemplo

- **De verdade:** login, cadastro e saída (Keycloak pela API), as vagas (Jooble pela API) e a foto de perfil (guardada no banco da API). O servidor do site guarda a última lista de vagas por 30 minutos, para continuar mostrando as vagas enquanto a API acorda.
- **No site publicado** (https://caminho-remoto.vercel.app): as vagas e o login vêm da API e do Keycloak hospedados no Render, no plano gratuito. O navegador fala com a API por `/api`, e o site repassa. Detalhes em `contexto/06-como-rodar-e-testar.md`, "Site publicado".
- **Em memória no servidor do front:** afiliados, links, cliques, vendas e comissões. Somem quando o servidor reinicia.
- **Exemplo (com o selo "Exemplo"):** cursos, vídeos, matrículas, certificados, pontos, o resto do perfil e o currículo. Na área do aluno, o nome e o e-mail vêm do login, e a foto, do banco da API.

Botões de funções desenhadas que ainda não existem (baixar PDF do currículo, excluir conta...) avisam que ainda não estão disponíveis, em vez de fingir que funcionaram.

## Documentação

- `contexto/`: o que foi feito, as decisões, a arquitetura, as telas, como testar e as pendências. Comece por `contexto/README.md`.
- `CLAUDE.md`: regras do projeto (código, integração, conteúdo e acessibilidade).
- `docs/contexto-funcional.md`: o que o front faz e como conversa com a API.
- `docs/decisoes-em-aberto.md`: o que já foi decidido e o que ainda depende do dono.
- `docs/design/`: guia visual, lista de telas e o HTML de cada tela.
- `tema-keycloak/README.md`: como instalar o tema das telas de login.
