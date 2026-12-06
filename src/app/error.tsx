'use client'

import { TelaDeAviso } from '@/componentes/estrutura/TelaDeAviso'
import { Botao, BotaoLink } from '@/componentes/ui/Botao'

interface Propriedades {
  reset: () => void
}

export default function PaginaDeErro({ reset }: Propriedades) {
  return (
    <TelaDeAviso
      selo={{ cor: 'azul', icone: 'alerta' }}
      titulo="Algo deu errado"
      texto="Não conseguimos mostrar esta página agora. O problema é do nosso lado. Tente de novo daqui a pouco."
    >
      <Botao tamanho="medio" onClick={reset}>
        Tentar de novo
      </Botao>
      <BotaoLink href="/" variante="secundario" tamanho="medio">
        Voltar para o início
      </BotaoLink>
    </TelaDeAviso>
  )
}
