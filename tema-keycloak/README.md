# Tema de login do Keycloak

As telas **Entrar**, **Criar conta** e **Aviso** do design (`docs/design/telas-fonte/Entrar.dc.html`, `Cadastro.dc.html` e `Aviso.dc.html`) viram um tema do Keycloak. O fluxo de login continua o mesmo: o front leva para a API, a API leva para o Keycloak, e os tokens nunca chegam ao navegador.

Decisão de 05/12/2026: **tema comum, só FreeMarker e CSS**, sem biblioteca e sem JavaScript.

Testado em 06/12/2026 no Keycloak 26.8.2, com a API e o site: criar conta (com o erro de senhas diferentes), entrar (com o erro de senha), sair, a página expirada e o erro, no computador e em 390 px. O teste corrigiu a borda vermelha dos campos com erro, que não aparecia, e a área de toque dos links do rodapé do cartão.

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
3. O realm da API já nasce com o tema (`"loginTheme": "caminho-remoto"` em `keycloak/realm-caminho-remoto.json`, na branch `login-com-o-front-novo` da API). Num Keycloak que já tinha o realm antes disso, escolha o tema no console (http://localhost:8180): realm **caminho-remoto** › **Realm settings** › **Themes** › **Login theme**.

Depois de mudar um arquivo do tema aqui, copie a pasta de novo. No PowerShell, na raiz deste projeto:

```powershell
robocopy tema-keycloak\caminho-remoto ..\..\keycloak\themes\caminho-remoto /MIR
```

Sem a pasta no Keycloak, o login continua funcionando, mas com as telas padrão dele.

## Ajustes

- **Endereço do site:** `enderecoDoSite` em `theme.properties` (usado em "Voltar para o site" e "Entrar de novo"). Em produção, troque pelo endereço do front.
- **Termos e privacidade:** quando as páginas existirem, preencha `enderecoDosTermos` e `enderecoDaPrivacidade`. Enquanto estiverem vazios, a frase do cadastro fica sem link.
- **"Esqueci minha senha":** aparece sozinho quando o realm liberar a troca de senha (`resetPasswordAllowed`), o que depende de um servidor de e-mail.
- **Imagens:** as de `resources/img` são cópias de `public/assets`. Se uma imagem mudar no site, copie de novo.

## Em aberto

- **"Mostrar senha":** o botão do design precisa de JavaScript, e o tema combinado é só FreeMarker e CSS. Ficou de fora até o dono decidir.
- **Termos de uso e política de privacidade:** os textos ainda não existem.
