import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { BotaoImprimir } from '@/componentes/certificado/BotaoImprimir'
import { FolhaDoCertificado } from '@/componentes/certificado/FolhaDoCertificado'
import { BotaoCopiar } from '@/componentes/ui/BotaoCopiar'
import { BotaoEmBreve } from '@/componentes/ui/BotaoEmBreve'
import { Selo } from '@/componentes/ui/Selo'
import { CabecalhoDePagina } from '@/componentes/ui/Titulos'
import { ENDERECO_DO_SITE } from '@/configuracao/site'
import { buscarCertificadoPorCodigo } from '@/servicos/aluno'
import { buscarPontos } from '@/servicos/pontos'
import { formatarDataCurta } from '@/utilitarios/formatacao'
import estilos from './page.module.css'

// DECISÃO EM ABERTO: se a página do certificado é pública ou só com login. Por enquanto é pública
// (opção do design), para a pessoa poder mandar o link.
interface Propriedades {
  params: Promise<{ codigo: string }>
}

const buscarCertificado = cache(buscarCertificadoPorCodigo)

export async function generateMetadata({ params }: Propriedades): Promise<Metadata> {
  const encontrado = await buscarCertificado((await params).codigo)
  return {
    title: encontrado ? `Certificado: ${encontrado.curso.titulo}` : 'Certificado não encontrado',
  }
}

export default async function PaginaDoCertificado({ params }: Propriedades) {
  const encontrado = await buscarCertificado((await params).codigo)
  if (!encontrado) notFound()
  const { certificado, curso } = encontrado
  const pontos = await buscarPontos()

  return (
    <div className={estilos.pagina}>
      <nav aria-label="Você está em" className={`${estilos.trilha} nao-imprimir`}>
        <Link href="/pontos">Pontos e certificados</Link> <span aria-hidden="true">›</span>{' '}
        Certificado
      </nav>

      <CabecalhoDePagina anotacao="parabéns pela conquista" titulo="Seu certificado">
        <div className={`${estilos.acoes} nao-imprimir`}>
          <BotaoImprimir />
          <BotaoCopiar
            texto={`${ENDERECO_DO_SITE}/certificados/${certificado.codigo}`}
            rotulo="Copiar link"
            tamanho="medio"
          />
          {/* DECISÃO EM ABERTO: "Adicionar ao LinkedIn" entra no MVP? */}
          <BotaoEmBreve tamanho="medio" motivo="Adicionar ao LinkedIn ainda não está disponível.">
            Adicionar ao LinkedIn
          </BotaoEmBreve>
        </div>
      </CabecalhoDePagina>

      <FolhaDoCertificado {...encontrado} />

      <div className={`${estilos.informacoes} nao-imprimir`}>
        <section
          aria-labelledby="titulo-sobre-certificado"
          className={`papel-branco ${estilos.bloco}`}
        >
          <h2 id="titulo-sobre-certificado" className={estilos.subtitulo}>
            Sobre este certificado
          </h2>
          <dl className={estilos.dados}>
            <dt>Curso</dt>
            <dd>
              <Link href={`/cursos/${curso.slug}`}>{curso.titulo}</Link>
            </dd>
            <dt>Carga horária</dt>
            <dd>{curso.duracaoEmHoras} horas</dd>
            <dt>Emitido em</dt>
            <dd>{formatarDataCurta(certificado.emitidoEm)}</dd>
            <dt>Código</dt>
            <dd className={estilos.codigo}>{certificado.codigo}</dd>
          </dl>
        </section>

        {/* MOCK: pontos de exemplo, com regras ainda em definição. */}
        <section
          aria-labelledby="titulo-pontos-do-certificado"
          className={`papel-branco ${estilos.bloco} ${estilos.pontos}`}
        >
          <Selo cor="mostarda" tamanho={92} animacao="rolar">
            <span className={estilos.valorDoSelo}>+{pontos.pontosPorCertificado}</span>
          </Selo>
          <div>
            <h2 id="titulo-pontos-do-certificado" className={estilos.subtitulo}>
              Você ganhou {pontos.pontosPorCertificado} pontos
            </h2>
            <p className={estilos.textoDosPontos}>
              E desbloqueou o selo Primeiro certificado. (Exemplo)
            </p>
            <Link href="/pontos" className={estilos.verPontos}>
              Ver meus pontos →
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
