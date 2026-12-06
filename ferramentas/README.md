# Ferramentas

Nada desta pasta faz parte do site. São ajudas para desenvolver.

| Ferramenta | Para que serve |
| --- | --- |
| `api-falsa/servidor.ts` | Ver e testar o front sem a API Java e sem o Keycloak |
| `gerar_assets.py` | Recriar as imagens de `public/assets/` |

## API falsa

Responde na porta 8080 as mesmas rotas que o front usa, com as 24 vagas de exemplo do design e um login simulado ("Entrar" loga a pessoa de teste Ana Teste Souza e leva para a área do aluno; "Sair" desloga). Também guarda a foto de perfil (`/perfil/foto`) na memória, uma por login. Precisa de Node 22.18 ou mais novo, que roda TypeScript direto.

```bash
npm run api-falsa      # num terminal: API falsa na porta 8080
npm run dev            # em outro terminal: o site na porta 3000
```

Para ver os outros estados das telas, ligue uma variável antes de subir a API falsa (no Git Bash: `FORA_DO_AR=1 npm run api-falsa`; no PowerShell: `$env:FORA_DO_AR='1'; npm run api-falsa`):

| Variável | O que acontece |
| --- | --- |
| `LOGADO=1` | Já começa com a pessoa de teste logada |
| `FORA_DO_AR=1` | As vagas respondem erro: aparece "Não conseguimos carregar as vagas agora" |
| `CATALOGO_VAZIO=1` | Nenhuma vaga: aparece "As vagas estão sendo atualizadas" |

A API de verdade usa a mesma porta 8080. Pare a API falsa antes de subir a API Java.

## Gerar as imagens

`gerar_assets.py` desenha todas as imagens de `public/assets/`: texturas de papel, bordas rasgadas, cartões, fitas, selos, ícones e a colagem do topo, inteira e em camadas. Use só se precisar ajustar ou recriar alguma imagem.

Precisa de Python 3 com `numpy`, `pillow` e `scipy`:

```bash
pip install numpy pillow scipy
python3 ferramentas/gerar_assets.py saida tiles faixas papeis icones heroi aluno camadas
```

Depois de `saida`, escolha os grupos que quer gerar:

| Grupo | O que gera |
| --- | --- |
| `tiles` | texturas `papel-fundo` e `kraft` |
| `faixas` | bordas rasgadas |
| `papeis` | cartões, fitas e `selo-mostarda` |
| `icones` | ícones dos passos e o capelo |
| `heroi` | a colagem inteira, salva como `heroi.webp`. Em `public/assets/` ela se chama `heroi-completo.webp` |
| `aluno` | avatar, roseta, ícone de arquivo e os outros selos |
| `camadas` | a colagem do topo em camadas, para animar |

As cores ficam no começo do script e as formas da colagem nas funções `heroi()` e `heroi_camadas()`. Os sorteios usam sementes fixas, então rodar de novo gera as mesmas imagens.
