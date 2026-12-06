// MOCK: aluna de exemplo até a API guardar matrículas e certificados. Só `servicos/aluno.ts` lê este arquivo.
import type { Aluno } from '@/tipos/aluno'

export const alunaDeExemplo: Aluno = {
  nome: 'Maria Exemplo',
  email: 'maria@exemplo.com.br',
  matriculas: [
    { cursoSlug: 'atendimento-ao-cliente-remoto', progressoEmPorcentagem: 100 },
    { cursoSlug: 'assistente-administrativo-digital', progressoEmPorcentagem: 45 },
  ],
  certificados: [
    {
      codigo: 'CR-2026-000123',
      cursoSlug: 'atendimento-ao-cliente-remoto',
      emitidoEm: '2026-10-21',
    },
  ],
}
