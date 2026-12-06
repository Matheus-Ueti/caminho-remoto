// MOCK: currículo de exemplo até a API guardar arquivos e currículos.
// DECISÃO EM ABERTO: onde guardar o arquivo do currículo (a foto de perfil já fica no banco da API).
import type { Curriculo } from '@/tipos/curriculo'

export const curriculoDeExemplo: Curriculo = {
  arquivo: {
    nome: 'curriculo-maria-exemplo.pdf',
    formato: 'PDF',
    tamanhoEmKb: 182,
    enviadoEm: '2026-11-15',
  },
  resumo:
    'Trabalhei com atendimento ao público em loja e estou me preparando para atuar com atendimento remoto. Gosto de resolver problemas e me comunico bem por escrito.',
  experiencias: [
    {
      id: 'experiencia-1',
      cargo: 'Atendente de loja',
      empresa: 'Loja Exemplo',
      modalidade: 'presencial',
      periodo: 'mar/2021 a jun/2024',
      descricao: 'Atendimento no balcão e pelo WhatsApp, trocas e controle de estoque.',
    },
  ],
  formacoes: [
    {
      id: 'formacao-1',
      titulo: 'Ensino médio completo',
      instituicao: 'Escola Estadual Exemplo',
      conclusao: '2016',
    },
  ],
  habilidades: ['Pacote Office', 'Digitação'],
  idiomas: [{ idioma: 'Inglês', nivel: 'Básico' }],
  linkedin: '',
}
