// MOCK: perfil de exemplo até a API guardar perfil e endereço (hoje `/auth/eu` devolve só id, nome e e-mail).
// Nome e e-mail não ficam aqui: vêm do login.
// DECISÃO EM ABERTO: quais dados pessoais pedir de verdade (LGPD).
import type { Perfil } from '@/tipos/perfil'

export const perfilDeExemplo: Perfil = {
  dados: {
    nomeCompleto: 'Maria Exemplo da Silva',
    apelido: 'Maria',
    nascimento: '14/03/1999',
    telefone: '(11) 91234-5678',
    escolaridade: 'medio-completo',
  },
  endereco: {
    cep: '01234-567',
    rua: 'Rua das Flores',
    numero: '123',
    complemento: 'Apto 12',
    bairro: 'Jardim Exemplo',
    cidade: 'São Paulo',
    estado: 'SP',
  },
}
