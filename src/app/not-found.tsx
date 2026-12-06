import type { Metadata } from 'next'
import { TelaDeAviso } from '@/componentes/estrutura/TelaDeAviso'
import { BotaoLink } from '@/componentes/ui/Botao'

export const metadata: Metadata = {
  title: 'Página não encontrada',
}

export default function PaginaNaoEncontrada() {
  return (
    <TelaDeAviso
      selo={{ cor: 'mostarda', icone: 'busca' }}
      titulo="Página não encontrada"
      texto="O endereço pode ter mudado ou ter sido digitado errado. Que tal procurar uma vaga?"
    >
      <BotaoLink href="/vagas" tamanho="medio">
        Ver vagas
      </BotaoLink>
      <BotaoLink href="/" variante="secundario" tamanho="medio">
        Ir para o início
      </BotaoLink>
    </TelaDeAviso>
  )
}
