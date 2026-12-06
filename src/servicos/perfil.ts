// MOCK: perfil de exemplo. Salvar ainda não guarda nada: a API só devolve id, nome e e-mail.
// Depende de mudança na API: guardar perfil e endereço. A foto já é de verdade (servicos/fotoDePerfil.ts).
import { perfilDeExemplo } from '@/dados-mock/perfil'
import type { DadosPessoais, Endereco, Perfil, PerfilCompleto } from '@/tipos/perfil'

export async function buscarPerfil(): Promise<Perfil> {
  return perfilDeExemplo
}

// MOCK: finge que salvou. Nada é enviado nem guardado.
export async function salvarDadosPessoais(_dados: DadosPessoais): Promise<void> {}

// MOCK: finge que salvou. Nada é enviado nem guardado.
export async function salvarEndereco(_endereco: Endereco): Promise<void> {}

// DECISÃO EM ABERTO: qual serviço de CEP usar. Até lá, a busca não acha nada e a pessoa preenche à mão.
export async function buscarEnderecoPorCep(_cep: string): Promise<Partial<Endereco> | undefined> {
  return undefined
}

function preenchido(...valores: string[]): boolean {
  return valores.every((valor) => valor.trim() !== '')
}

/** Itens do checklist "Complete seu perfil" e quanto do perfil já está pronto. */
export function calcularPerfilCompleto(
  perfil: Perfil,
  temCurriculo: boolean,
  temFoto: boolean,
): PerfilCompleto {
  const { dados, endereco } = perfil
  const itens = [
    {
      rotulo: 'Dados pessoais',
      feito: preenchido(dados.nomeCompleto, dados.telefone),
      endereco: '/perfil',
    },
    {
      rotulo: 'Endereço',
      feito: preenchido(endereco.cep, endereco.rua, endereco.numero, endereco.cidade),
      endereco: '/perfil',
    },
    { rotulo: 'Currículo', feito: temCurriculo, endereco: '/curriculo' },
    { rotulo: 'Foto de perfil', feito: temFoto, endereco: '/perfil' },
  ]
  const feitos = itens.filter((item) => item.feito).length
  return { porcentagem: Math.round((feitos / itens.length) * 100), itens }
}
