// MOCK: pontos de exemplo.
// DECISÃO EM ABERTO: regras, valores, níveis, selos e para que os pontos servem.
// Por isso o texto diz só que os pontos "mostram o seu progresso", para não parecer promessa de ganho.
import type { Pontos } from '@/tipos/pontos'

export const pontosDeExemplo: Pontos = {
  total: 130,
  pontosPorCertificado: 100,
  niveis: [
    { numero: 1, nome: 'Começando', pontosMinimos: 0 },
    { numero: 2, nome: 'Aprendendo', pontosMinimos: 100 },
    { numero: 3, nome: 'Praticando', pontosMinimos: 300 },
    { numero: 4, nome: 'Dominando', pontosMinimos: 600 },
  ],
  conquistas: [
    {
      titulo: 'Boas-vindas',
      icone: 'casa',
      conquistada: true,
      detalhe: 'Conta criada',
      cor: 'azul',
    },
    {
      titulo: 'Primeiro certificado',
      icone: 'estrela',
      conquistada: true,
      detalhe: '21/10/2026',
      cor: 'mostarda',
    },
    {
      titulo: 'Currículo enviado',
      icone: 'arquivo',
      conquistada: true,
      detalhe: '15/11/2026',
      cor: 'salvia',
    },
    {
      titulo: 'Perfil completo',
      icone: 'pessoa',
      conquistada: false,
      detalhe: 'Falta a foto',
      cor: 'azul',
    },
    {
      titulo: '3 certificados',
      icone: 'medalha',
      conquistada: false,
      detalhe: '1 de 3',
      cor: 'mostarda',
    },
    {
      titulo: '30 horas de estudo',
      icone: 'relogio',
      conquistada: false,
      detalhe: '19 de 30 horas',
      cor: 'salvia',
    },
  ],
  regras: [
    { acao: 'Concluir um curso e receber o certificado', pontos: 100 },
    { acao: 'Completar o perfil', pontos: 30 },
    { acao: 'Enviar o currículo', pontos: 20 },
    { acao: 'Criar sua conta', pontos: 10 },
  ],
  historico: [
    { data: '2026-11-15', descricao: 'Enviou o currículo', pontos: 20 },
    { data: '2026-10-21', descricao: 'Certificado: Atendimento ao Cliente Remoto', pontos: 100 },
    { data: '2026-09-02', descricao: 'Criou a conta', pontos: 10 },
  ],
}
