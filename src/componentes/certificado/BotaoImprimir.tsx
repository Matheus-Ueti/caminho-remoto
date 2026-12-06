'use client'

import { Botao } from '@/componentes/ui/Botao'

/** "Baixar PDF": abre a impressão do navegador, onde dá para salvar o certificado em PDF. */
export function BotaoImprimir() {
  return (
    <Botao icone="baixar" tamanho="medio" onClick={() => window.print()}>
      Baixar PDF
    </Botao>
  )
}
