# Contexto do projeto

Esta pasta conta tudo o que foi feito no front novo do Caminho Remoto, desde a criação em 05/12/2026: o que foi entregue, como, por quê, como rodar e o que ficou pendente.

Serve para quem continuar o projeto, pessoa ou Claude, entender o estado atual sem precisar refazer a conversa. Os documentos do handoff (o que foi pedido) continuam em `docs/`; esta pasta é o que foi construído a partir deles.

## Ordem de leitura

| Arquivo | O que tem |
| --- | --- |
| [01-o-que-foi-feito.md](01-o-que-foi-feito.md) | Resumo da entrega e o estado atual |
| [02-linha-do-tempo.md](02-linha-do-tempo.md) | O passo a passo da sessão, do handoff ao push |
| [03-decisoes.md](03-decisoes.md) | Decisões do dono e decisões técnicas, com o porquê |
| [04-arquitetura.md](04-arquitetura.md) | Como o código está organizado e como as partes conversam |
| [05-telas.md](05-telas.md) | Cada rota: tela do design, componentes, estados e dados |
| [06-como-rodar-e-testar.md](06-como-rodar-e-testar.md) | Rodar com a API e o Keycloak, rodar sem a API, os testes automatizados e os roteiros de teste |
| [07-pendencias.md](07-pendencias.md) | O que falta decidir, o que depende da API e os próximos passos |

## Em uma frase

Front em Next.js 16 + React 19 + TypeScript estrito, com o visual de colagem de papel rasgado do design, todas as telas desenhadas e as que faltavam, serviços como única porta para os dados (vagas, login e foto de perfil de verdade pela API, o resto com dados de exemplo marcados), tema de login do Keycloak em FreeMarker + CSS, checado com TypeScript, Biome, testes automatizados (Vitest e Playwright) e build de produção, enviado para https://github.com/Matheus-Ueti/caminho-remoto e publicado em https://caminho-remoto.vercel.app, com as vagas e o login vindos da API e do Keycloak hospedados no Render. Nesta máquina, o Keycloak e a API guardam os dados num PostgreSQL local, com o pgAdmin para ver e mexer no banco.
