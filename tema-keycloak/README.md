# Tema de login do Keycloak

As telas **Entrar**, **Criar conta** e **Aviso** do design (`docs/design/telas-fonte/Entrar.dc.html`, `Cadastro.dc.html` e `Aviso.dc.html`) viram um tema do Keycloak. O fluxo de login continua o mesmo: o front leva para a API, a API leva para o Keycloak, e os tokens nunca chegam ao navegador.

Decisão de 05/12/2026: **tema comum, só FreeMarker e CSS**, sem biblioteca e sem JavaScript.

> Não foi testado num Keycloak de verdade: o Keycloak não estava instalado na máquina onde o tema foi feito. Confira as quatro telas depois de instalar.

## O que tem aqui

```
caminho-remoto/login/
├── theme.properties                 herda do tema "base"; endereço do site e dos termos
├── template.ftl                     layout de todas as telas: colagem ao fundo e cartão de papel
├── login.ftl                        Entrar (com o erro "E-mail ou senha incorretos")
├── register.ftl                     Criar conta (e-mail já cadastrado, senhas diferentes)
├── login-page-expired.ftl           Aviso: a página expirou
├── error.ftl                        Aviso: algo deu errado
├── messages/messages_pt_BR.properties   mensagens no tom do site
└── resources/
    ├── css/caminho-remoto.css       o visual (cópia das regras do site)
    └── img/                         cópias de public/assets usadas pelo tema
```

As telas que não foram desenhadas (trocar senha, termos, informações) usam os modelos do tema `base` do próprio Keycloak, já dentro do layout de papel.

## Como instalar (desenvolvimento)

1. Copie a pasta `caminho-remoto` para a pasta `themes` do Keycloak (no ambiente de desenvolvimento, `ProjetoClaudio/keycloak/themes/caminho-remoto`).
2. Suba o Keycloak como de costume (`keycloak/iniciar-keycloak.cmd`, no repositório da API). No modo `start-dev`, o Keycloak não guarda o tema em cache: mudanças nos arquivos aparecem ao recarregar a página.
3. No console do Keycloak (http://localhost:8180), abra o realm **caminho-remoto** › **Realm settings** › **Themes** e escolha **caminho-remoto** em **Login theme**.

Para o realm já nascer com o tema, dá para incluir `"loginTheme": "caminho-remoto"` em `keycloak/realm-caminho-remoto.json`, no repositório da API. Essa mudança é na API e ainda não foi feita.

## Ajustes

- **Endereço do site:** `enderecoDoSite` em `theme.properties` (usado em "Voltar para o site" e "Entrar de novo"). Em produção, troque pelo endereço do front.
- **Termos e privacidade:** quando as páginas existirem, preencha `enderecoDosTermos` e `enderecoDaPrivacidade`. Enquanto estiverem vazios, a frase do cadastro fica sem link.
- **"Esqueci minha senha":** aparece sozinho quando o realm liberar a troca de senha (`resetPasswordAllowed`), o que depende de um servidor de e-mail.
- **Imagens:** as de `resources/img` são cópias de `public/assets`. Se uma imagem mudar no site, copie de novo.

## Em aberto

- **"Mostrar senha":** o botão do design precisa de JavaScript, e o tema combinado é só FreeMarker e CSS. Ficou de fora até o dono decidir.
- **Termos de uso e política de privacidade:** os textos ainda não existem.
