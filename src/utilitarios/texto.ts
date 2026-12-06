// Depois do normalize('NFD'), cada acento vira uma marca separada (\p{M}), que é removida.
const MARCAS_DE_ACENTO = /\p{M}/gu

/** "Estágio Júnior" vira "estagio junior": sem acento e em minúsculas, para comparar textos. */
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(MARCAS_DE_ACENTO, '').toLowerCase().trim()
}

/** "Maria Exemplo" vira "Maria". Quando o nome é um e-mail, usa a parte antes do @. */
export function primeiroNome(nome: string): string {
  const semEmail = nome.includes('@') ? (nome.split('@')[0] ?? nome) : nome
  return semEmail.trim().split(/\s+/)[0] ?? semEmail
}

/** Letra do avatar redondo do cabeçalho. */
export function inicial(nome: string): string {
  return primeiroNome(nome).charAt(0).toUpperCase()
}

/** Tira o "https://" para o link curto caber melhor na tela. */
export function enderecoSemProtocolo(endereco: string): string {
  return endereco.replace(/^https?:\/\//, '')
}
