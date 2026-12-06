const juntador = new Intl.ListFormat('pt-BR', { style: 'long', type: 'conjunction' })

/** ["Planilhas", "Comunicação escrita"] vira "planilhas e comunicação escrita". */
export function juntarEmFrase(itens: string[]): string {
  return juntador.format(itens.map((item) => item.charAt(0).toLowerCase() + item.slice(1)))
}
