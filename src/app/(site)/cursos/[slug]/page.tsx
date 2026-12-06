import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { DetalheDoCurso } from '@/componentes/cursos/DetalheDoCurso'
import { Icone } from '@/componentes/ui/Icone'
import { buscarCursoPorSlug } from '@/servicos/cursos'
import { buscarVideosDoCurso } from '@/servicos/videos'
import estilos from './page.module.css'

// O endereço não pode mudar: é o destino dos links de afiliado, que chegam com os parâmetros UTM
// (?utm_source=&utm_medium=afiliado&utm_campaign=...). A página só ignora esses parâmetros.
interface Propriedades {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Propriedades): Promise<Metadata> {
  const curso = await buscarCursoPorSlug((await params).slug)
  return curso
    ? { title: curso.titulo, description: curso.resumo }
    : { title: 'Curso não encontrado' }
}

export default async function PaginaDoCurso({ params }: Propriedades) {
  const curso = await buscarCursoPorSlug((await params).slug)
  if (!curso) notFound()
  const videos = await buscarVideosDoCurso(curso.slug)

  return (
    <div className={`${estilos.pagina} limite-do-site`}>
      <Link href="/cursos" className={estilos.voltar}>
        <Icone nome="seta-esquerda" tamanho={18} espessura={2.2} />
        Ver todos os cursos
      </Link>
      <DetalheDoCurso curso={curso} videos={videos} />
    </div>
  )
}
