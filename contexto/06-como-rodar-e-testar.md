# Como rodar e testar

## Antes de tudo

- Node 20.9 ou mais novo para o site. A API falsa precisa de Node 22.18 ou mais novo (roda TypeScript direto). Nesta máquina: Node 26.
- As dependências já foram instaladas. Numa cópia nova do repositório: `npm install`.
- Rode tudo na **raiz do projeto** (onde está o `package.json`), não dentro de `src`.

### PowerShell bloqueando o npm

Se aparecer `npm.ps1 não pode ser carregado porque a execução de scripts foi desabilitada neste sistema`, use `npm.cmd` no lugar de `npm`. Ele faz o mesmo sem passar pelo script bloqueado:

```powershell
npm.cmd run dev
```

Outra saída é rodar os comandos no Prompt de Comando (cmd) ou no Git Bash. Liberar scripts no PowerShell (`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`) também resolve, mas muda uma configuração de segurança do Windows: é escolha de quem usa a máquina.

## Ver o site sem a API (API falsa)

Dois terminais, na raiz do projeto:

```powershell
npm.cmd run api-falsa   # terminal 1: API falsa na porta 8080
npm.cmd run dev         # terminal 2: o site em http://localhost:3000
```

O que dá para ver:

- as 24 vagas de exemplo, com busca, filtros e páginas;
- "Entrar" ou "Criar conta" logam a pessoa de teste (Ana Teste Souza) e levam para a área do aluno; "Sair" desloga;
- o ciclo inteiro do afiliado.

Estados especiais, com variáveis antes de subir a API falsa (detalhes em `ferramentas/README.md`):

- `LOGADO=1`: já começa logado;
- `FORA_DO_AR=1`: vagas com erro;
- `CATALOGO_VAZIO=1`: nenhuma vaga.

Para testar a página expirada e o erro do login, é preciso o Keycloak de verdade com o tema instalado.

## Rodar com a API de verdade

1. Pare a API falsa, se estiver rodando: ela usa a mesma porta 8080.
2. Suba o Keycloak e a API como explica o README do repositório `caminho-remoto-api`. O Keycloak precisa ficar na pasta `ProjetoClaudio/keycloak`, e ela não existe hoje nesta máquina.
3. Sem a chave `JOOBLE_API_KEY`, a API sobe mas devolve lista vazia: o site mostra "As vagas estão sendo atualizadas".
4. `npm.cmd run dev`, e abra http://localhost:3000. A porta precisa ser a 3000.

Nesta máquina, o Java não está no PATH, e a chave não fica salva no Windows. A API roda com o JDK 25 que o IntelliJ baixou: ele compila e roda a API, que pede Java 21. No PowerShell, na pasta `caminho-remoto-api`:

```powershell
$env:JAVA_HOME = "$env:USERPROFILE\.jdks\openjdk-25"
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
$env:JOOBLE_API_KEY = "sua-chave-do-jooble-brasil"
.\mvnw.cmd spring-boot:run
```

O log mostra `Vagas atualizadas: 200` quando a chave funciona. Testado em 06/12/2026: as vagas reais aparecem no início, em `/vagas` (busca, filtros e 10 páginas) e na página de cada vaga, sem mudar nada no front. O login ainda não funciona, porque falta o Keycloak: "Entrar" leva a `localhost:8180`, e o navegador mostra erro.

Para o tema de login, veja `tema-keycloak/README.md`.

## Checagens antes de terminar uma mudança

```powershell
npm.cmd run typecheck   # tipos
npm.cmd run lint        # Biome: código e formatação
npm.cmd run format      # corrige a formatação e a ordem dos imports
npm.cmd run build       # build de produção
```

## Roteiro de teste usado (05/12/2026)

Feito com a API falsa e o build de produção, no computador e em larguras de celular (390 e 360 px, simuladas com iframes).

**Início**
- [x] Colagem animada, cartão de papel, busca e sugestões.
- [x] "Como funciona", vagas recentes com as etiquetas detectadas (Home office, CLT, PJ), cursos com "Exemplo", vídeos "em breve", convite e rodapé kraft.

**Vagas**
- [x] Lista em folha de caderno, contagem e paginação (24 vagas: páginas 1 e 2).
- [x] Filtros CLT + SP + "com salário": o endereço vira `?contrato=CLT&uf=SP&salario=1`, aparecem os chips removíveis e as vagas "Brasil" continuam na lista.
- [x] Busca sem resultado ("piloto de avião"): aviso com sugestões.
- [x] Vaga ativa: etiquetas, botões, aviso da candidatura, curso e vídeo de exemplo na lateral.
- [x] Vaga removida (`/vagas/jooble-9999`): aviso, busca e vagas recentes.

**Celular**
- [x] Colagem com altura fixa e cartão por cima.
- [x] Botão "Filtros" abrindo o painel.
- [x] Menu do topo abrindo como cartão.
- [x] Menu lateral do aluno como faixa que rola para o lado.

**404 e área do aluno**
- [x] Página inexistente: 404 com a tela no estilo do Aviso. Curso, certificado e compra inexistentes também respondem 404.
- [x] Área do aluno logada: saudação com o nome do login, menu lateral com pontos "(exemplo)", aviso de dados de exemplo.
- [x] Perfil: telefone inválido mostra o erro em português e recebe o foco; e-mail do login somente leitura.
- [x] Currículo: habilidade nova aparece na prévia; o certificado entra sozinho na formação.
- [x] Pontos e certificado: nível, conquistas, certificado com moldura e roseta.

**Afiliados**
- [x] Painel sem cadastro leva ao cadastro, já preenchido pelo login.
- [x] Gerar link (Dados para Iniciantes, YouTube Shorts, código do Short).
- [x] Link curto leva ao curso com `utm_source`, `utm_medium`, `utm_campaign` e `utm_content`.
- [x] Compra de demonstração confirmada.
- [x] Painel com 1 clique, 1 venda e comissão de R$ 89,10 pendente; "Aprovar (teste)" muda para aprovada.

Não testado:

- login com o Keycloak de verdade e o tema de login;
- celulares de verdade (iPhone e Android);
- leitores de tela.

## Roteiro de teste das animações da página inicial (06/12/2026)

Feito no Chrome, com o servidor de desenvolvimento e o build de produção, no computador e em 390 × 844 px (iframe). Como o Windows desta máquina está com movimento reduzido, a regra `prefers-reduced-motion` foi tirada só na aba de teste, pelo console. Para ver as animações, use o DevTools: Rendering → "Emulate CSS media feature prefers-reduced-motion" → `no-preference`.

- [x] Ao abrir: as nuvens entram pelos lados, o cartão cai, o capelo desce e a anotação se escreve, terminando em uns 2 s.
- [x] Ao rolar: as nuvens, as estrelinhas e o capelo sobem mais depressa que o fundo e ficam no lugar final depois de 720 px (440 px no celular).
- [x] Títulos de seção: a anotação se escreve enquanto o título entra, e o carimbo de "Vídeos curtos" bate depois.
- [x] Com a página no topo e o "Como funciona" no pé da tela, a anotação aparece inteira.
- [x] Cartões: papel, fita, recorte, "PASSO" datilografado e carimbo, nessa ordem; cartões vizinhos pousam com atraso.
- [x] Faixa de vídeos: os cartões caem e o selo "em breve" carimba (antes, nada se mexia ali).
- [x] Build de produção: o CSS minificado mantém as regras, e as mesmas 89 animações aparecem.
- [x] Com movimento reduzido (primeira versão): nenhuma animação, e tudo no estado final (palavras inteiras, fitas, carimbos e colagem no lugar).
- [x] Versão suave do movimento reduzido, testada com a configuração real do Windows, sem tirar regra nenhuma: o cartão do topo esmaece no lugar e a anotação se escreve; ao rolar, `cair`, `colar` e `carimbar` só mexem na opacidade; a escrita e o "PASSO" continuam; as camadas da colagem ficam sem animação.

## Problemas comuns

- **"Port 3000 is in use":** outro servidor ainda está na porta, às vezes um processo antigo do Node. No PowerShell, `Get-NetTCPConnection -LocalPort 3000 -State Listen` mostra o processo (coluna `OwningProcess`), e `Stop-Process -Id <número>` encerra.
- **Área do aluno com "Não conseguimos confirmar seu login agora":** a API (ou a API falsa) não está rodando na porta 8080.
- **Vagas com "Não conseguimos carregar as vagas agora":** mesma causa.
- **Só aparecem esmaecer e escrita, e a colagem fica parada:** o sistema está pedindo movimento reduzido, e o site mostra a versão suave. No Windows, é a opção Configurações → Acessibilidade → Efeitos visuais → "Efeitos de animação". Para ver a versão completa sem mudar o sistema, use o DevTools (Rendering → `prefers-reduced-motion` → `no-preference`).
- **"Next.js static paths worker exited with code: 3221225794":** o servidor de desenvolvimento perdeu o terminal de onde foi aberto (o terminal foi fechado, mas o processo continuou) e não consegue mais abrir os processos de que precisa. Pare o processo da porta 3000 (veja o primeiro item) e rode `npm.cmd run dev` num terminal novo.
- **`npm run lint` acusa `␍` em arquivos que você não mexeu:** os arquivos ficaram com CRLF, e o Biome exige LF. Desde 06/12/2026, o `.gitattributes` faz o git gravar sempre LF, mesmo com `core.autocrlf=true`. Numa cópia que já estava com CRLF, `npm.cmd run format` regrava os arquivos com LF, sem mudar o conteúdo.
