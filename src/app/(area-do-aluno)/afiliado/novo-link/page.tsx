import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { DicaDosShorts } from '@/componentes/afiliado/DicaDosShorts'
import { FormularioDeNovoLink } from '@/componentes/afiliado/FormularioDeNovoLink'
import { LinkGerado } from '@/componentes/afiliado/LinkGerado'
import { AreaComMenuLateral } from '@/componentes/area-do-aluno/AreaComMenuLateral'
import { CabecalhoDePagina } from '@/componentes/ui/Titulos'
import {
  buscarAfiliadoDoNavegador,
  buscarLinkDoAfiliado,
  montarLinkCurto,
} from '@/servicos/afiliados'
import { buscarCursos } from '@/servicos/cursos'
import estilos from './page.module.css'

export const metadata: Metadata = {
  title: 'Gerar link de divulgação',
}

interface Propriedades {
  searchParams: Promise<{ codigo?: string | string[] }>
}

export default async function PaginaDoNovoLink({ searchParams }: Propriedades) {
  const afiliado = await buscarAfiliadoDoNavegador()
  if (!afiliado) redirect('/afiliado/cadastro')

  const { codigo } = await searchParams
  const cursos = await buscarCursos()
  const linkGerado =
    typeof codigo === 'string' ? buscarLinkDoAfiliado(afiliado.id, codigo) : undefined
  const cursoDoLink = cursos.find((curso) => curso.slug === linkGerado?.cursoSlug)

  return (
    <AreaComMenuLateral>
      <CabecalhoDePagina
        anotacao="um link para cada vídeo"
        titulo="Gerar link de divulgação"
        texto="Escolha o curso e onde vai divulgar. O link curto leva direto para a página do curso."
      />
      {linkGerado && (
        <LinkGerado
          link={linkGerado}
          linkCurto={montarLinkCurto(linkGerado.codigo)}
          tituloDoCurso={cursoDoLink?.titulo ?? 'Curso fora do catálogo'}
        />
      )}
      <section
        aria-labelledby="titulo-novo-link"
        className={`papel-branco entrada atraso-1 ${estilos.formulario}`}
      >
        <h2 id="titulo-novo-link" className={estilos.titulo}>
          {linkGerado ? 'Gerar outro link' : 'Novo link'}
        </h2>
        <FormularioDeNovoLink cursos={cursos.map(({ slug, titulo }) => ({ slug, titulo }))} />
      </section>
      <DicaDosShorts />
    </AreaComMenuLateral>
  )
}
