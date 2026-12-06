# Guia visual

Estilo: **colagem de papel rasgado**. Papéis com textura e borda rasgada, fita adesiva segurando cartões, carimbos, adesivos redondos e rabiscos de caneta. Lembra caderno, material escolar e mural de recados, o que combina com estudo e trabalho de casa.

O HTML e o CSS exatos de cada tela estão em `telas-fonte/`. Este guia junta o que se repete.

## Cores

| Uso | Cor |
| --- | --- |
| Fundo da página (sempre com a textura `papel-fundo.webp`) | `#f2eee6` |
| Texto principal, botão principal | `#24282b` |
| Texto secundário | `#474d53` |
| Texto secundário sobre papel colorido | `#33393e` (azul), `#3d4348` (areia), `#31372d` (sálvia) |
| Anotação à mão, carimbo "Exemplo", erro | `#a8402a` |
| Mostarda: destaque, progresso em andamento, selos | `#e4b23d` |
| Etiqueta "pendente" ou "em andamento" | fundo `#f6e3a8`, texto `#4a3610` |
| Item ativo do menu lateral | `#efe3c2` |
| Azul claro: etiqueta "Home office", papel azul | `#c8d8ea`, texto `#22405f` |
| Azul: barra de perfil completo | `#4a7cb2` |
| Etiqueta de contrato (CLT ou PJ) | fundo `#efe1c0`, texto `#5e4210` |
| Sálvia: etiqueta "concluído", competência comprovada | fundo `#dfe8d3`, texto `#2f3d1f` |
| Oliva: barra de curso concluído | `#5c6b40` |
| Kraft: rodapé (com a textura `kraft.webp`) | `#b98a5e`, texto `#1f1a14` |
| Campo com erro | borda `#a8402a` (2 px), fundo `#fff8f4` |
| Alerta de erro | fundo `#f8e1d8`, texto `#6b2414` |
| Foco do teclado | contorno de 2 px em `#2f5f93` |
| Linha da margem do caderno (lista de vagas) | `rgba(197,95,60,.45)` |

## Fontes

- **Figtree** (400 a 800): títulos e texto. Títulos em 800, com letter-spacing negativo (-0.02em a -0.03em).
- **Courier Prime** (700): rótulos datilografados em maiúsculas com espaçamento (`PASSO 1`, carimbo `EXEMPLO`, links do rodapé).
- **Caveat** (600 e 700): anotações à mão acima dos títulos, sempre em `#a8402a` e levemente giradas (-2°).

Tamanhos usados:

- Título da página inicial: `clamp(34px, 3.6vw + 10px, 56px)`.
- Título das páginas internas: `clamp(32px, 3.2vw, 44px)`.
- Títulos de seção: `clamp(30px, 3.4vw, 42px)`.
- Texto: de 15 a 17 px.
- Rótulos: 13 e 14 px.
- Campos: 16 px, para o celular não dar zoom.

## Componentes

### Papel rasgado (cartão)

Feito com `border-image` e uma imagem dividida em nove partes. Funciona em qualquer tamanho sem distorcer a borda:

```css
.papel-branco {
  border: 36px solid transparent;
  border-image: url(/assets/papel-branco.webp) 72 fill / 36px stretch;
}
@media (max-width: 760px) {
  .papel-branco { border-width: 26px; border-image-width: 26px; }
}
```

- Cores disponíveis: `papel-branco`, `papel-creme`, `papel-azul`, `papel-salvia` e `papel-areia`.
- As imagens têm 1040 × 600 (2x), com uns 22 px transparentes em volta (sombra e fibras). O papel visível começa uns 22 px para dentro da borda do elemento, então considere isso nos espaçamentos.
- Cartões grandes ficam levemente girados (`transform: rotate(-0.6deg)`).

### Fita adesiva

`fita-1.webp` (mostrar com ~118 px de largura) e `fita-2.webp` (~96 a 104 px). Fica em posição absoluta no alto do cartão, girada entre 2° e 8°, com `z-index` acima do papel.

### Bordas rasgadas entre seções

`borda-papel-cima.webp`, `borda-papel-baixo.webp` e `borda-kraft.webp` têm 2400 × 120 e se repetem na horizontal (`background-size: 1200px 60px`). Elas ficam metade dentro, metade fora da seção: `top: -26px` no topo da imagem, `bottom: -28px` no pé dela e `top: -34px` no rodapé. O lado do papel some aos poucos e se funde com o fundo.

### Colagem do topo (animada)

Seis camadas com o mesmo tamanho (2200 × 1000), empilhadas com `background-size: cover` e a **mesma** `background-position`:

- `heroi-fundo.webp` (fundo);
- `heroi-nuvem-a.webp` e `heroi-nuvem-b.webp`;
- `heroi-raios.webp`;
- `heroi-brilhos.webp`;
- `heroi-capelo.webp`.

Posições usadas: `72% 35%` na página inicial, `70% 40%` no login e `74% 30%` no início do aluno. No celular, a imagem tem altura fixa (340 px na página inicial e 230 px no login), e o cartão branco sobe por cima do pé dela. `heroi-completo.webp` é a colagem inteira numa imagem só, para usos sem animação.

### Selos e carimbos

- **Adesivos redondos:** `selo-mostarda`, `selo-azul`, `selo-salvia` e `selo-cinza` (bloqueado), de 84 a 108 px, com um ícone SVG ou um texto em Caveat por cima.
- **Carimbo "EXEMPLO":** Courier Prime 12 px 700, `letter-spacing: .14em`, cor `#a8402a`, borda de 2 px na mesma cor, raio de 6 px, girado -5°.
- **Roseta** (`roseta.webp`): o selo do certificado.

### Botões

- **Pílula** (raio 999 px), altura de 44 a 52 px.
- **Principal:** fundo `#24282b`, texto branco.
- **Secundário:** borda de 2 px `#24282b`, fundo transparente.
- **Perigoso:** borda e texto `#a8402a`.
- **Botão só com ícone:** círculo de 44 px com `aria-label`.

### Etiquetas

Raio de 999 px, 12 px, peso 800. A cor indica o significado (veja a tabela de cores).

### Campos de formulário

- **Normal:** altura de 48 a 50 px, borda de 1,5 px `rgba(36,40,43,.3)`, raio de 10 px, fundo `#fffdf8`, fonte de 16 px.
- **Rótulo:** em cima do campo, 14 px, peso 700.
- **Erro:** borda de 2 px `#a8402a` e mensagem embaixo com ícone, ligada ao campo por `aria-describedby`.
- **Somente leitura** (e-mail do login): borda tracejada, fundo `#efe9dd` e cadeado.

### Barras de progresso

- **Trilho:** altura de 10 a 14 px, `rgba(36,40,43,.12)`, raio de 999 px.
- **Preenchimento:** mostarda (em andamento), oliva (concluído), azul (perfil) ou `#24282b` (pontos).
- Use sempre `role="progressbar"` com `aria-valuenow`.

### Lista de vagas (folha de caderno)

- **Folha:** papel branco com a linha vermelha da margem a 38 a 40 px da esquerda, desenhada com `linear-gradient`.
- **Linhas:** separadas por traço pontilhado.
- **Hover:** a vaga ganha um fundo de marca-texto (`rgba(241,207,115,.42)` entre 14% e 86% da altura).

### Rodapé

Papel kraft com borda rasgada em cima, links em Courier Prime maiúsculo separados por "•" e o nome dentro de um oval desenhado com borda de 2 px.

### Ícones

SVG inline, traço de 2 a 2,2 px, pontas redondas, cor `currentColor`. Ícones decorativos levam `aria-hidden="true"`.

## Layout

- **Conteúdo:** até 1200 px de largura, com 24 px de margem lateral.
- **Área do aluno:** linha com `flex-wrap`. O menu lateral usa `flex: 1 1 250px; max-width: 290px` e o conteúdo `flex: 999 1 560px; min-width: 0`.
- **Grades de cartões:** `repeat(auto-fit, minmax(min(100%, 300px), 1fr))`.

**Celular (até 760 px):**
- o menu do topo vira um botão;
- o menu lateral da área do aluno vira uma faixa que rola para o lado;
- os filtros de vagas ficam atrás de um botão "Filtros";
- as bordas de papel ficam mais finas (26 px).

## Animações

Estilo stop-motion de papel, só com CSS. Use as propriedades individuais `translate`, `rotate` e `scale`: elas não apagam o `transform: rotate()` que vários cartões já têm.

```css
@keyframes deriva   { 50% { translate: 26px 0; } }                       /* nuvens */
@keyframes piscar   { 50% { opacity: .25; } }                            /* raios e estrelinhas */
@keyframes boiar    { 0% { translate: 0 0 } 25% { translate: 4px -8px }
                      50% { translate: 0 -13px } 75% { translate: -4px -6px } } /* capelo */
@keyframes cair     { from { opacity: 0; translate: 0 30px; rotate: var(--giro-da-queda, -1.5deg); } } /* cartões */
@keyframes colar    { from { opacity: 0; scale: 1.3; } }                 /* fitas */
@keyframes encher   { from { scale: 0 1; } }                             /* barras, com transform-origin: 0 50% */
@keyframes carimbar { from { opacity: 0; scale: 1.6; rotate: -14deg; } } /* selos e roseta */
@keyframes surgir   { from { opacity: 0; translate: 0 10px; } }          /* linhas da lista de vagas */
@keyframes brilho   { to { background-position: -200% 0; } }             /* esqueleto de carregamento */

/* Página inicial */
@keyframes escrever     { from { clip-path: inset(-.3em 100% -.3em -.2em); } }  /* anotação escrita à mão */
@keyframes datilografar { from { clip-path: inset(0 100% 0 0); } }               /* rótulo "PASSO 1" */
@keyframes chegar       { from { opacity: 0; transform: translate(var(--chegada-x), var(--chegada-y)); } } /* peças da colagem */
@keyframes profundidade { to { transform: translateY(var(--profundidade)); } }   /* colagem em camadas ao rolar */
```

`chegar` e `profundidade` usam `transform` para somar com o `translate` das animações que ficam rodando (`deriva`, `boiar`).

**Colagem do topo:**

| Camada | Animação |
| --- | --- |
| Nuvem A | `deriva 11s ease-in-out infinite` |
| Nuvem B | `deriva 14s ease-in-out -5s infinite reverse` |
| Capelo | `boiar 2.4s steps(1, end) infinite`; o `steps` dá o efeito stop-motion |
| Raios | `piscar 1.8s steps(1, end) infinite` |
| Estrelinhas | `piscar 2.6s steps(1, end) -1.2s infinite` |

**Ao abrir a página:** os cartões visíveis usam `cair .8s cubic-bezier(.2,.8,.2,1) .2s backwards`, com atrasos em degraus (.32s, .44s, .56s, .68s).

**Ao rolar:** os outros cartões caem conforme entram na tela, e as fitas colam logo depois. Isso só vale onde o navegador tem suporte; nos outros, eles só aparecem:

```css
@supports (animation-timeline: view()) {
  .papel:not(.entrada) { animation: cair linear backwards; animation-timeline: view(); animation-range: entry 0% entry 75%; }
  .fita { animation: colar linear backwards; animation-timeline: view(); animation-range: entry 40% entry 95%; }
}
```

**Página inicial: a colagem se monta.** A página inicial tem mais movimento que as outras. Tudo é CSS, e as classes ficam em `estilos/globais.css`:

| Onde | O que acontece | Como |
| --- | --- | --- |
| Colagem do topo | Ao abrir, as nuvens entram pelos lados e o capelo desce, em 3 ou 4 quadros. Ao rolar, as nuvens, as estrelinhas e o capelo sobem mais depressa que o fundo, como recortes em camadas. Os raios ficam parados, presos ao sol | `<ColagemDoTopo animada>` (classe `colagem-animada`) |
| Anotação do cartão do topo | Escreve-se sozinha depois que o cartão pousa (de 0,8 s a 2 s), palavra por palavra, em quadros | `escrita-ao-abrir` em volta de `<EscritaAMao>` |
| Títulos de seção | A anotação se escreve enquanto a anotação e o título entram na tela. O carimbo ao lado do título bate logo depois | `escrita-ao-rolar`, já no `TituloDeSecao` |
| Cartões (passos, vagas, cursos, vídeos e convite) | Cada cartão vira uma cena ao entrar na tela: o papel cai, a fita cola, o ícone recortado é colado e o "PASSO" é datilografado ou o carimbo bate, nessa ordem. Cartões lado a lado pousam com atraso e inclinação diferentes | `montagem-ao-rolar` no cartão, com `estiloDaMontagem(coluna)`; `recorte-colado` e `datilografado` nas peças |
| Capelo do convite | Boia em stop-motion, como o da colagem | `boiando` |

Regras da montagem:

- As etapas são partes da entrada do próprio cartão (`animation-range: entry ...`), então a ordem é a mesma em qualquer tamanho de tela.
- Na faixa de vídeos, que rola para o lado, `montagem-ao-rolar` fica na faixa, e não nos cartões. Dentro de uma área que rola para o lado, o `view()` mede essa rolagem, e não a da página, e nada se mexeria.
- A escrita do título termina quando o título acaba de entrar. Assim, ela só fica pela metade enquanto o próprio título ainda está cortado na borda da tela.
- O leitor de tela lê a anotação inteira de uma vez. As palavras soltas ficam com `aria-hidden`.
- Sem suporte a `animation-timeline`, os cartões só aparecem, a anotação do título já vem escrita e a colagem não ganha profundidade.

**Hover:** cartões clicáveis sobem 5 px e giram -0,5°. Botões em pílula sobem 2 px e, ao clicar, encolhem para `scale: .97`. Na página inicial, as setas ("Ver todas as vagas →", "Ver vaga →" e o botão redondo da busca) dão um passo de 3 a 4 px para a frente.

**Movimento reduzido** (obrigatório), na versão suave decidida pelo dono em 06/12/2026: com a preferência ligada, nada se desloca.

- Papéis, fitas, carimbos, linhas da lista e barras de progresso continuam chegando, mas só esmaecendo.
- A anotação ainda se escreve e o "PASSO" ainda é datilografado: os dois só revelam o texto, sem movê-lo.
- O que se mexe sem parar ou acompanha a rolagem fica parado: a colagem do topo (nuvens, raios, estrelinhas, capelo e profundidade), o capelo do convite e o brilho do esqueleto.
- Transições do hover viram troca direta.

```css
@media (prefers-reduced-motion: reduce) {
  /* Os @keyframes de mesmo nome trocam os normais enquanto a preferência estiver ligada. */
  @keyframes cair     { from { opacity: 0; } }
  @keyframes colar    { from { opacity: 0; } }
  @keyframes carimbar { from { opacity: 0; } }
  @keyframes surgir   { from { opacity: 0; } }
  @keyframes encher   { from { opacity: 0; } }
  :is(.colagem-nuvem-a, .colagem-nuvem-b, .colagem-raios, .colagem-brilhos, .colagem-capelo, .boiando, .esqueleto) { animation: none !important; }
  *, *::before, *::after { transition: none !important; }
}
```

O tema do Keycloak (`tema-keycloak/`) continua com a regra antiga, mais rígida (nenhuma animação), que também cumpre esta.

## Imagens (`public/assets/`)

Todas em WebP, desenhadas em 2x.

| Arquivo | Tamanho | Uso |
| --- | --- | --- |
| `papel-fundo.webp`, `kraft.webp` | 1024 × 1024 | Texturas que se repetem (`background-size: 512px`) |
| `papel-branco`, `-creme`, `-azul`, `-salvia`, `-areia` | 1040 × 600 | Cartões com `border-image` |
| `borda-papel-cima`, `borda-papel-baixo`, `borda-kraft` | 2400 × 120 | Bordas rasgadas entre seções |
| `heroi-fundo`, `heroi-nuvem-a`, `heroi-nuvem-b`, `heroi-capelo`, `heroi-raios`, `heroi-brilhos` | 2200 × 1000 | Colagem do topo em camadas |
| `heroi-completo.webp` | 2200 × 1000 | Colagem inteira, sem animação |
| `fita-1`, `fita-2` | 260 × 80 e 220 × 80 | Fita adesiva |
| `selo-mostarda`, `selo-azul`, `selo-salvia`, `selo-cinza` | 240 × 240 | Adesivos redondos |
| `icone-vaga`, `icone-estudo`, `icone-certificado`, `icone-candidatura`, `icone-capelo`, `icone-arquivo` | 640 × 640 | Ícones de papel recortado |
| `avatar-vazio.webp` | 640 × 640 | Pessoa sem foto de perfil |
| `roseta.webp` | 640 × 640 | Selo do certificado |

## Referência de estilo

`referencia-inspiracao.png` é a imagem que inspirou o visual. Ela serviu só para o estilo (papel rasgado, fita, textura, rodapé kraft). Não use a marca, o texto nem o mascote dela.
