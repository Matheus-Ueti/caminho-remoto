// API falsa, só para ver e testar o front sem a API Java e sem o Keycloak. Não faz parte do site.
// Responde na porta 8080 as mesmas rotas que o front usa: /vagas, /vagas/{id}, /auth/eu,
// /oauth2/authorization/keycloak (login simulado) e /auth/sair.
//
// Uso (precisa de Node 22.18 ou mais novo, que roda TypeScript direto):
//   npm run api-falsa
// Estados para testar (Git Bash: VARIAVEL=1 npm run api-falsa; PowerShell: $env:VARIAVEL='1'; npm run api-falsa):
//   LOGADO=1          já começa com a pessoa de teste logada
//   FORA_DO_AR=1      /vagas responde erro 500 (aviso "Não conseguimos carregar as vagas agora")
//   CATALOGO_VAZIO=1  /vagas responde lista vazia (aviso "As vagas estão sendo atualizadas")
//   PORTA=8099 e ORIGEM_DO_FRONT=http://localhost:3099: outra porta e outro endereço do site
//   (usados pelos testes no navegador, para não brigar com o site e a API que estão rodando)
import { createServer } from 'node:http'

interface Vaga {
  id: string
  titulo: string
  empresa: string
  local: string
  salario: string
  resumo: string
  link: string
  atualizadaEm: string
}

// Vagas de exemplo do design (docs/design/telas-fonte/Vagas.dc.html), no formato da API.
const VAGAS_DE_EXEMPLO: Array<[string, string, string, string, string]> = [
  [
    'Atendente de Suporte ao Cliente',
    'Conecta Atendimento',
    'Brasil',
    'R$ 2.100/mês',
    'Atendimento a clientes por chat, e-mail e telefone, em regime home office. Contratação CLT. Pede ensino médio completo, boa comunicação escrita e familiaridade com computador.',
  ],
  [
    'Assistente Administrativo Júnior',
    'Empresa não informada',
    'São Paulo, SP',
    '',
    'Apoio à rotina administrativa, organização de documentos e planilhas. Contrato PJ.',
  ],
  [
    'Analista de Dados Júnior',
    'Nuvem Análises',
    'Brasil',
    'R$ 3.400/mês',
    'Análise de dados de vendas, relatórios e painéis. Regime CLT, 100% remoto.',
  ],
  [
    'Operador de Chat (Atendimento)',
    'Rede Bem Atender',
    'Curitiba, PR',
    '',
    'Atendimento por chat e WhatsApp em turnos de 6 horas.',
  ],
  [
    'Auxiliar Financeiro',
    'Contábil Norte',
    'Belém, PA',
    'R$ 1.950/mês',
    'Contas a pagar e a receber, conciliação bancária. CLT.',
  ],
  [
    'Assistente de Vendas Interno',
    'Loja Digital Sul',
    'Porto Alegre, RS',
    '',
    'Atendimento a clientes da loja online e acompanhamento de pedidos. PJ.',
  ],
  [
    'Estágio em Atendimento ao Cliente',
    'Banco Exemplo',
    'Belo Horizonte, MG',
    'R$ 1.200/mês (bolsa)',
    'Estágio para estudantes de nível superior, 6 horas por dia.',
  ],
  [
    'Analista de Suporte Técnico Pleno',
    'SoftAjuda',
    'Brasil',
    'R$ 4.500/mês',
    'Suporte técnico a clientes de software. CLT, com benefícios.',
  ],
  [
    'Assistente de RH',
    'Empresa não informada',
    'Recife, PE',
    '',
    'Recrutamento, agenda de entrevistas e cadastro de colaboradores. CLT.',
  ],
  [
    'Digitador(a)',
    'Dados Certos',
    'Salvador, BA',
    'R$ 1.600/mês',
    'Digitação e conferência de cadastros. Contrato PJ.',
  ],
  [
    'Atendente de SAC por WhatsApp',
    'Farmácia Online Exemplo',
    'Rio de Janeiro, RJ',
    'R$ 1.900/mês',
    'Atendimento ao cliente pelo WhatsApp. CLT.',
  ],
  [
    'Assistente Administrativo',
    'Escritório Modelo',
    'Campinas, SP',
    'R$ 2.000/mês',
    'Rotinas de escritório, e-mails e agenda. CLT.',
  ],
  [
    'Analista de Dados Pleno',
    'Varejo em Números',
    'Brasil',
    '',
    'Modelagem de dados e indicadores para o varejo. PJ.',
  ],
  [
    'Representante de Atendimento Bilíngue',
    'Global Help',
    'Brasil',
    'R$ 3.000/mês',
    'Atendimento em português e inglês. CLT.',
  ],
  [
    'Auxiliar de Cobrança',
    'Recupera Já',
    'Goiânia, GO',
    '',
    'Contato com clientes para negociação de débitos. CLT.',
  ],
  [
    'Estágio em Dados',
    'Startup Exemplo',
    'Florianópolis, SC',
    'R$ 1.400/mês (bolsa)',
    'Estágio em análise de dados com planilhas e SQL.',
  ],
  [
    'Assistente Financeiro Júnior',
    'Contas em Dia',
    'São Paulo, SP',
    'R$ 2.300/mês',
    'Apoio ao financeiro, lançamentos e relatórios. CLT.',
  ],
  [
    'Atendente de E-commerce',
    'Moda Virtual',
    'Fortaleza, CE',
    '',
    'Atendimento a clientes da loja virtual. PJ.',
  ],
  [
    'Agente de Suporte Júnior',
    'Plataforma Educa',
    'Brasil',
    'R$ 2.400/mês',
    'Suporte a alunos de cursos online. CLT.',
  ],
  [
    'Assistente de Marketing Digital',
    'Agência Exemplo',
    'Belo Horizonte, MG',
    '',
    'Publicações em redes sociais e relatórios simples. PJ.',
  ],
  [
    'Operador de Telemarketing Receptivo',
    'Central Atende',
    'Brasil',
    'R$ 1.700/mês',
    'Atendimento receptivo por telefone. CLT.',
  ],
  [
    'Analista Administrativo Pleno',
    'Logística Exemplo',
    'Curitiba, PR',
    'R$ 3.800/mês',
    'Processos administrativos e controle de contratos. CLT.',
  ],
  [
    'Assistente de Atendimento ao Aluno',
    'Escola Online Exemplo',
    'Brasil',
    '',
    'Atendimento a alunos por e-mail e chat. PJ.',
  ],
  [
    'Auxiliar Administrativo',
    'Empresa não informada',
    'Manaus, AM',
    'R$ 1.800/mês',
    'Arquivo, digitação e apoio ao escritório. CLT.',
  ],
]

const VAGAS: Vaga[] = VAGAS_DE_EXEMPLO.map(([titulo, empresa, local, salario, resumo], indice) => ({
  id: `jooble-${1000 + indice}`,
  titulo,
  empresa,
  local,
  salario,
  resumo,
  link: 'https://example.com/vaga-de-exemplo',
  atualizadaEm: new Date().toISOString().slice(0, 10),
}))

const PORTA = Number(process.env.PORTA ?? 8080)
const ORIGEM_DO_FRONT = process.env.ORIGEM_DO_FRONT ?? 'http://localhost:3000'
const COMECA_LOGADO = process.env.LOGADO === '1'
const FORA_DO_AR = process.env.FORA_DO_AR === '1'
const CATALOGO_VAZIO = process.env.CATALOGO_VAZIO === '1'
const PESSOA_DE_TESTE = {
  id: 'id-de-teste',
  nome: 'Ana Teste Souza',
  email: 'ana.teste@example.com',
}

const servidor = createServer((pedido, resposta) => {
  // Mesmas regras de CORS da API de verdade: só o endereço do front, com cookies.
  resposta.setHeader('Access-Control-Allow-Origin', ORIGEM_DO_FRONT)
  resposta.setHeader('Access-Control-Allow-Credentials', 'true')
  resposta.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (pedido.method === 'OPTIONS') {
    resposta.writeHead(204).end()
    return
  }

  const endereco = new URL(pedido.url ?? '/', `http://localhost:${PORTA}`)
  const responder = (status: number, corpo: unknown) => {
    resposta.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(corpo))
  }
  const redirecionar = (destino: string, cookie: string) => {
    resposta.writeHead(302, { 'Set-Cookie': cookie, Location: destino }).end()
  }
  const logado = COMECA_LOGADO || /(?:^|;\s*)sessao-de-teste=1/.test(pedido.headers.cookie ?? '')

  if (endereco.pathname === '/vagas') {
    if (FORA_DO_AR) return responder(500, { erro: 'fora do ar' })
    if (CATALOGO_VAZIO) return responder(200, [])
    const busca = (endereco.searchParams.get('busca') ?? '').toLowerCase()
    return responder(
      200,
      VAGAS.filter((vaga) => vaga.titulo.toLowerCase().includes(busca)),
    )
  }

  const pedidoDeVaga = /^\/vagas\/(.+)$/.exec(endereco.pathname)
  if (pedidoDeVaga) {
    if (FORA_DO_AR) return responder(500, { erro: 'fora do ar' })
    const id = decodeURIComponent(pedidoDeVaga[1] ?? '')
    const vaga = VAGAS.find((item) => item.id === id)
    return vaga ? responder(200, vaga) : responder(404, { erro: 'vaga fora do catálogo' })
  }

  // Login simulado no lugar do Keycloak: grava um cookie de sessão e volta para /aluno,
  // como a API de verdade faz com o JSESSIONID.
  if (endereco.pathname === '/oauth2/authorization/keycloak') {
    return redirecionar(
      `${ORIGEM_DO_FRONT}/aluno`,
      'sessao-de-teste=1; Path=/; HttpOnly; SameSite=Lax',
    )
  }

  if (endereco.pathname === '/auth/sair') {
    return redirecionar(
      `${ORIGEM_DO_FRONT}/`,
      'sessao-de-teste=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax',
    )
  }

  if (endereco.pathname === '/auth/eu') {
    return logado ? responder(200, PESSOA_DE_TESTE) : responder(401, {})
  }

  responder(401, {})
})

servidor.listen(PORTA, () => {
  console.log(`API falsa em http://localhost:${PORTA}`)
  console.log(
    `Logado ao começar: ${COMECA_LOGADO ? 'sim' : 'não'} · fora do ar: ${FORA_DO_AR ? 'sim' : 'não'}`,
  )
})
