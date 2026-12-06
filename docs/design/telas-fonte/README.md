# Arquivos-fonte das telas

Cópia de 05/12/2026 das telas feitas na ferramenta de design do claude.ai. Elas **não são código do site**: servem de referência exata de estrutura, textos, CSS e estados. Reescreva cada tela em componentes React + TypeScript seguindo o plano.

## Como ler o formato `.dc.html`

- `<helmet><style>`: o CSS global da tela (classes de papel, animações, regras de celular). O resto do estilo está inline em cada elemento.
- `{{ nome }}`: um valor que vem do método `renderVals()`, no script do fim do arquivo.
- `<sc-if value="{{ condicao }}">`: mostra o bloco só quando a condição é verdadeira.
- `<sc-for list="{{ lista }}" as="item">`: repete o bloco para cada item da lista.
- `onClick="{{ funcao }}"`, `onChange`, `onSubmit`: eventos ligados a funções do `renderVals()`.
- `data-props` (no `<script>`): os estados de teste da tela, como erro, vazio ou logado (veja `../telas.md`).
- `href="Outra.dc.html"`: navegação entre telas no protótipo. No site, troque pela rota real (veja `../plano-proposto.md`).
- `../../../public/assets/...`: as imagens, já apontando para a pasta `public/assets/` deste repositório.
- `canvas.json`: a posição de cada tela no quadro do design e as anotações que acompanhavam as telas.

`Vagas.dc.html` tem a lógica completa de busca, filtros e paginação no script do fim do arquivo. É um bom ponto de partida para o serviço `filtrosDeVagas.ts`.
