import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BotaoLink } from '@/componentes/ui/Botao'
import { Icone } from '@/componentes/ui/Icone'
import { Selo } from '@/componentes/ui/Selo'
import { Anotacao } from '@/componentes/ui/Titulos'
import { buscarCursoPorSlug } from '@/servicos/cursos'
import estilos from './page.module.css'

export const metadata: Metadata = {
  title: 'Compra de demonstração confirmada',
  robots: { index: false },
}

interface Propriedades {
  params: Promise<{ slug: string }>
}

export default async function PaginaDaCompraConfirmada({ params }: Propriedades) {
  const curso = await buscarCursoPorSlug((await params).slug)
  if (!curso) notFound()

  return (
    <div className={`${estilos.pagina} limite-do-site`}>
      <div className={`papel-branco entrada ${estilos.cartao}`}>
        <Selo cor="salvia" tamanho={104} animacao="abrir" className={estilos.selo}>
          <Icone nome="check" tamanho={42} espessura={2.4} />
        </Selo>
        <Anotacao reta>tudo certo</Anotacao>
        <h1 className={estilos.titulo}>Compra de demonstração confirmada</h1>
        <p className={estilos.texto}>
          Você escolheu o curso <strong>{curso.titulo}</strong>. Nada foi cobrado: esta compra serve
          só para testar o caminho até o curso.
        </p>
        {/* DECISÃO EM ABERTO: a compra ainda não cria matrícula (seção 7 do contexto). */}
        <p className={estilos.nota}>
          Nesta versão, a compra ainda não libera o curso na sua área do aluno.
        </p>
        <div className={estilos.botoes}>
          <BotaoLink href="/aluno" tamanho="medio">
            Ir para a área do aluno
          </BotaoLink>
          <BotaoLink href={`/cursos/${curso.slug}`} variante="secundario" tamanho="medio">
            Voltar para o curso
          </BotaoLink>
        </div>
      </div>
    </div>
  )
}
