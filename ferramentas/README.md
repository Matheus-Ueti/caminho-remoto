# Ferramentas

`gerar_assets.py` desenha todas as imagens de `public/assets/`: texturas de papel, bordas rasgadas, cartões, fitas, selos, ícones e a colagem do topo, inteira e em camadas. Ele não faz parte do site. Use só se precisar ajustar ou recriar alguma imagem.

## Como rodar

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
