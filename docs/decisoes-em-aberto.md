# Decisões em aberto

Nada desta lista pode ser decidido por quem programa. No código, marque cada ponto que depende dela com `// DECISÃO EM ABERTO:`.

## Do documento de contexto (seção 11)

- [ ] Como funciona o ganho por afiliado (percentuais, prazo e saque)
- [ ] Cursos só da plataforma ou também de outros produtores
- [ ] Quais 2 ou 3 profissões entram no MVP
- [ ] Regra para ligar vaga e curso (a página da vaga mostra um curso de exemplo no lugar dela)
- [ ] Banco de dados definitivo
- [ ] Manter o Keycloak ou trocar pelo Spring Authorization Server
- [ ] Servidor de e-mail (libera "Esqueci minha senha" e a confirmação de e-mail)
- [ ] Hospedagem
- [ ] Meio de pagamento
- [ ] Nome final do projeto e do repositório (`trampo-remoto` ou `caminho-remoto`)

## Decidido pelo dono em 05/12/2026

- [x] Aprovar o plano em `plano-proposto.md`
- [x] Estilo: **CSS Modules** (sem biblioteca)
- [x] Lint: **Biome** (`biome.json`, com a regra que proíbe `any`)
- [x] Tema do Keycloak: **tema comum, FreeMarker e CSS** (`tema-keycloak/`)
- [x] As cinco perguntas do fim de `plano-proposto.md`: **seguir o que o design mostra**, como solução provisória. Cada ponto continua marcado com `// DECISÃO EM ABERTO:` no código:
  - vaga que saiu do catálogo: busca + vagas mais recentes (`componentes/vagas/VagaRemovida.tsx`);
  - área do aluno: nome e e-mail reais do `/auth/eu`, o resto com o selo "Exemplo" (`componentes/area-do-aluno/AvisoDaAreaDoAluno.tsx`);
  - página do certificado: pública (`app/(site)/certificados/[codigo]`);
  - rodapé sem "Sobre", "Perguntas frequentes" e "Contato" (`componentes/estrutura/Rodape.tsx`);
  - nome "Caminho Remoto" num lugar só (`configuracao/site.ts`).

## Surgidas durante o design (05/12/2026)

**Área do aluno**
- [ ] Pontos: regras, valores, níveis, selos e para que os pontos servem. Hoje o texto diz que eles "mostram o seu progresso", para não parecer promessa de ganho
- [ ] Dados pessoais (LGPD): quais campos pedir de verdade (endereço completo ou só cidade e estado? CPF?), política de privacidade, consentimento no cadastro, "baixar meus dados" e "excluir conta"
- [ ] Onde guardar foto e currículo (armazenamento de arquivos na API)
- [ ] "Baixar currículo em PDF" e "Adicionar ao LinkedIn": confirmar se entram no MVP
- [ ] Afiliado reconhecido pelo login (como no design) em vez do cookie: depende de mudança na API

**Vagas**
- [ ] Aceitar a detecção de contrato e nível por palavras do anúncio (pode errar ou faltar)
- [ ] Aceitar o estado tirado do campo `local`, com "Brasil" valendo para todos

**Conteúdo**
- [ ] Textos dos termos de uso e da política de privacidade (o cadastro aponta para eles)
- [ ] Conteúdo das páginas institucionais e canal de contato

## Surgidas durante a construção do front (05/12/2026)

- [ ] Serviço de busca de CEP (ex.: ViaCEP). Hoje "Buscar CEP" avisa que a busca ainda não existe e a pessoa preenche à mão (`servicos/perfil.ts`)
- [ ] Formulários de adicionar e editar experiência, formação e idioma no currículo: não foram desenhados. Hoje os botões avisam que ainda não estão disponíveis
- [ ] Botão "Mostrar senha" no tema do Keycloak: precisa de JavaScript, e o tema combinado é só FreeMarker e CSS
- [ ] "Abrir conta de login" leva ao console de conta do Keycloak (`NEXT_PUBLIC_CONTA_DE_LOGIN_URL`). Confirmar se as pessoas devem usar essa tela para trocar e-mail e senha
- [ ] Ativar o tema no realm: incluir `"loginTheme": "caminho-remoto"` em `keycloak/realm-caminho-remoto.json` (repositório da API)
- [ ] "Baixar PDF" do certificado abre a impressão do navegador (como no front antigo). Confirmar se basta ou se o PDF deve ser gerado

## Depende de mudança na API

- Perfil, endereço, foto, currículo e pontos guardados na API (hoje `/auth/eu` devolve só id, nome e e-mail)
- Afiliados guardados em banco e reconhecidos pelo login
- Cursos, matrículas e certificados vindos da API
- Pagamento real
