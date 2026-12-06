// Conferências dos formulários, com mensagens que dizem o que fazer.
// As mesmas funções rodam no navegador (resposta rápida) e no servidor (não dá para confiar só no navegador).
// Cada uma devolve a mensagem de erro, ou `undefined` quando o valor está certo.

const TAMANHO_MINIMO_DO_NOME = 2

// Formato simples de propósito: algo@algo.algo. A confirmação de verdade seria por e-mail.
const FORMATO_DE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// DDD + 8 dígitos (fixo) ou 9 dígitos (celular).
const DIGITOS_DO_TELEFONE = [10, 11]

const DIGITOS_DO_CEP = 8

const FORMATO_DE_DATA = /^(\d{2})\/(\d{2})\/(\d{4})$/

function soDigitos(texto: string): string {
  return texto.replace(/\D/g, '')
}

export function conferirNome(nome: string): string | undefined {
  if (nome.trim().length < TAMANHO_MINIMO_DO_NOME) return 'Digite seu nome.'
  return undefined
}

export function conferirEmail(email: string): string | undefined {
  if (email.trim() === '') return 'Digite seu e-mail.'
  if (!FORMATO_DE_EMAIL.test(email.trim())) return 'Digite um e-mail válido, como nome@email.com.'
  return undefined
}

export function conferirTelefone(telefone: string): string | undefined {
  if (!DIGITOS_DO_TELEFONE.includes(soDigitos(telefone).length)) {
    return 'Digite o telefone com DDD. Ex.: (11) 91234-5678'
  }
  return undefined
}

export function conferirCep(cep: string): string | undefined {
  if (soDigitos(cep).length !== DIGITOS_DO_CEP) return 'Digite os 8 números do CEP. Ex.: 01234-567'
  return undefined
}

/** Campo opcional: vazio está certo. */
export function conferirData(data: string): string | undefined {
  if (data.trim() === '') return undefined
  const partes = FORMATO_DE_DATA.exec(data.trim())
  if (!partes) return 'Digite a data no formato dd/mm/aaaa.'
  const [, dia, mes, ano] = partes.map(Number)
  const valor = new Date(
    `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}T12:00:00`,
  )
  if (Number.isNaN(valor.getTime()) || valor.getDate() !== dia) return 'Essa data não existe.'
  if (valor > new Date()) return 'A data de nascimento não pode ser no futuro.'
  return undefined
}

export function conferirObrigatorio(valor: string, mensagem: string): string | undefined {
  return valor.trim() === '' ? mensagem : undefined
}

/** Lê um campo de texto de um formulário enviado, sem espaços sobrando. */
export function lerTexto(formulario: FormData, campo: string): string {
  return String(formulario.get(campo) ?? '').trim()
}

/** Verdadeiro quando algum campo tem erro. */
export function temErro(erros: Record<string, string | undefined>): boolean {
  return Object.values(erros).some(Boolean)
}
