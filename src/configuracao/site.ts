// DECISÃO EM ABERTO: nome final do projeto ("Caminho Remoto" ou "Trampo Remoto"). O nome fica só aqui.
export const NOME_DO_SITE = 'Caminho Remoto'

export const DESCRICAO_DO_SITE =
  'Vagas de trabalho remoto do Brasil todo e cursos para estudar o que essas vagas costumam pedir.'

/** Endereço deste front. A API só aceita chamadas e redirecionamentos de http://localhost:3000. */
export const ENDERECO_DO_SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

/** O catálogo de vagas é trocado pela API a cada 6 horas. */
export const HORAS_ENTRE_ATUALIZACOES_DAS_VAGAS = 6
