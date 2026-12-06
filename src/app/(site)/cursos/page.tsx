import type { Metadata } from 'next'
import { CartaoDeCurso } from '@/componentes/cursos/CartaoDeCurso'
import { CartaoDeEstado } from '@/componentes/ui/CartaoDeEstado'
import { CabecalhoDePagina } from '@/componentes/ui/Titulos'
import { buscarCursos } from '@/servicos/cursos'
import estilos from './page.module.css'

export const metadata: Metadata = {
  title: 'Cursos',
  description: 'Cursos curtos, com certificado, sobre o que as vagas home office costumam pedir.',
}

export default async function PaginaDosCursos() {
  const cursos = await buscarCursos()

  return (
    <div className={`${estilos.pagina} limite-do-site`}>
      <CabecalhoDePagina
        anotacao="com certificado no final"
        titulo="Cursos para começar"
        texto="Cursos curtos, no seu ritmo, sobre o que as vagas home office costumam pedir. Todos têm certificado."
      />
      {cursos.length > 0 ? (
        <div className={estilos.grade}>
          {cursos.map((curso, indice) => (
            <CartaoDeCurso key={curso.slug} curso={curso} indice={indice} />
          ))}
        </div>
      ) : (
        <CartaoDeEstado
          imagem="icone-estudo"
          titulo="Os cursos estão a caminho"
          texto="Ainda não há cursos por aqui. Volte em breve."
        />
      )}
    </div>
  )
}
