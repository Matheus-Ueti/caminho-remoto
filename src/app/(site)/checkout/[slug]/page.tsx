import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { confirmarCompraDeDemonstracao } from '@/acoes/compras'
import { FormularioDeCompra } from '@/componentes/compra/FormularioDeCompra'
import { AvisoDeExemplo } from '@/componentes/ui/AvisoDeExemplo'
import { Icone } from '@/componentes/ui/Icone'
import { CabecalhoDePagina } from '@/componentes/ui/Titulos'
import { buscarCursoPorSlug, contarAulas } from '@/servicos/cursos'
import { formatarPreco } from '@/utilitarios/formatacao'
import estilos from './page.module.css'

export const metadata: Metadata = {
  title: 'Compra de demonstração',
  robots: { index: false },
}

interface Propriedades {
  params: Promise<{ slug: string }>
}

export default async function PaginaDaCompra({ params }: Propriedades) {
  const curso = await buscarCursoPorSlug((await params).slug)
  if (!curso) notFound()
  const confirmar = confirmarCompraDeDemonstracao.bind(null, curso.slug)

  return (
    <div className={`${estilos.pagina} limite-do-site`}>
      <Link href={`/cursos/${curso.slug}`} className={estilos.voltar}>
        <Icone nome="seta-esquerda" tamanho={18} espessura={2.2} />
        Voltar para o curso
      </Link>

      <CabecalhoDePagina
        anotacao="quase lá"
        titulo="Compra de demonstração"
        texto="Confira o curso e confirme. Esta compra serve só para testar o caminho até o curso."
      />

      <AvisoDeExemplo carimbo="Demonstração">
        <strong>Pagamento de demonstração: nada é cobrado.</strong> Não digite dados de cartão em
        nenhum lugar desta página.
      </AvisoDeExemplo>

      <div className={estilos.colunas}>
        <section
          aria-labelledby="titulo-dados"
          className={`papel-branco entrada atraso-1 ${estilos.formulario}`}
        >
          <h2 id="titulo-dados" className={estilos.subtitulo}>
            Seus dados
          </h2>
          <FormularioDeCompra acao={confirmar} />
        </section>

        <aside
          aria-labelledby="titulo-resumo"
          className={`papel-creme entrada atraso-2 ${estilos.resumo}`}
        >
          <h2 id="titulo-resumo" className={estilos.subtitulo}>
            Resumo
          </h2>
          <p className={estilos.curso}>{curso.titulo}</p>
          <p className={estilos.detalhes}>
            {curso.area} · {curso.nivel}
          </p>
          <ul className={estilos.linhas}>
            <li className={estilos.linha}>
              <span>Carga horária</span>
              <strong>{curso.duracaoEmHoras} horas</strong>
            </li>
            <li className={estilos.linha}>
              <span>Aulas</span>
              <strong>{contarAulas(curso)}</strong>
            </li>
            <li className={estilos.linha}>
              <span>Certificado</span>
              <strong>Incluso</strong>
            </li>
          </ul>
          <p className={estilos.total}>
            <span>Total</span>
            <span>{formatarPreco(curso.preco)}</span>
          </p>
          <p className={estilos.nota}>Valor de exemplo. Nesta demonstração, nada é cobrado.</p>
        </aside>
      </div>
    </div>
  )
}
