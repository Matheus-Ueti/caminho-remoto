import { Suspense } from 'react'
import { CartaoDeCurso } from '@/componentes/cursos/CartaoDeCurso'
import { BotaoLink } from '@/componentes/ui/Botao'
import { Fita } from '@/componentes/ui/Fita'
import { Icone } from '@/componentes/ui/Icone'
import { BotaoCompartilhar } from '@/componentes/vagas/BotaoCompartilhar'
import { EtiquetasDaVaga } from '@/componentes/vagas/EtiquetasDaVaga'
import { OutrasVagas } from '@/componentes/vagas/OutrasVagas'
import { CartaoDeVideo } from '@/componentes/videos/CartaoDeVideo'
import { NOME_DO_SITE } from '@/configuracao/site'
import { buscarCursoSugeridoParaVaga } from '@/servicos/cursos'
import { temSalario } from '@/servicos/filtrosDeVagas'
import { buscarVideosDaVaga, buscarVideosDoCurso } from '@/servicos/videos'
import type { Vaga } from '@/tipos/vaga'
import { formatarDataCurta } from '@/utilitarios/formatacao'
import estilos from './DetalheDaVaga.module.css'

/** Página de uma vaga ativa: o anúncio, o aviso de que a candidatura é no site original e o que estudar. */
export async function DetalheDaVaga({ vaga }: { vaga: Vaga }) {
  // DECISÃO EM ABERTO: regra para ligar vaga e curso. O curso e o vídeo da lateral são exemplos.
  const curso = await buscarCursoSugeridoParaVaga(vaga)
  const videos = [
    ...(await buscarVideosDaVaga(vaga.id)),
    ...(curso ? await buscarVideosDoCurso(curso.slug) : []),
  ]
  const video = videos[0]

  return (
    <div className={estilos.colunas}>
      <div className={estilos.principal}>
        <article className={estilos.anuncio}>
          <Fita tipo={1} largura={120} rotacao={-5} topo={4} esquerda={40} />
          <div className={`papel-branco entrada ${estilos.cartaoPrincipal}`}>
            <div className={estilos.etiquetas}>
              <EtiquetasDaVaga vaga={vaga} textoRemoto="100% remota" />
            </div>
            <h1 className={estilos.titulo}>{vaga.titulo}</h1>
            <ul className={estilos.informacoes}>
              <li>
                <Icone nome="predio" tamanho={16} />
                {vaga.empresa}
              </li>
              <li>
                <Icone nome="local" tamanho={16} />
                {vaga.local}
              </li>
              {vaga.atualizadaEm && (
                <li>
                  <Icone nome="relogio" tamanho={16} />
                  Atualizada em {formatarDataCurta(vaga.atualizadaEm)}
                </li>
              )}
            </ul>
            {temSalario(vaga) && <p className={estilos.salario}>{vaga.salario}</p>}
            <div className={estilos.botoes}>
              <BotaoLink href={vaga.link} novaAba tamanho="grande" iconeDepois="externo">
                Candidatar-se no site da vaga
              </BotaoLink>
              <BotaoCompartilhar titulo={vaga.titulo} />
            </div>
            <p className={estilos.avisoDoSite}>
              <Icone nome="info" tamanho={18} espessura={2.2} />
              <span>
                Você vai para o site original do anúncio. <strong>A candidatura é feita lá</strong>,
                não aqui no {NOME_DO_SITE}.
              </span>
            </p>
          </div>
        </article>

        <section aria-labelledby="titulo-sobre-vaga" className={`papel-branco ${estilos.sobre}`}>
          <h2 id="titulo-sobre-vaga" className={estilos.subtitulo}>
            Sobre a vaga
          </h2>
          <p className={estilos.resumo}>{vaga.resumo}</p>
          <p className={estilos.nota}>
            Este é um resumo do anúncio. O texto completo está no site da vaga.
          </p>
        </section>

        <Suspense fallback={null}>
          <OutrasVagas titulo="Outras vagas recentes" quantidade={3} excetoId={vaga.id} />
        </Suspense>
      </div>

      <aside className={estilos.lateral}>
        {curso && (
          <section aria-labelledby="titulo-estudar">
            <CartaoDeCurso
              curso={curso}
              indice={1}
              compacto
              nivelDoTitulo="h2"
              idDoTitulo="titulo-estudar"
            />
          </section>
        )}
        {video && (
          <section aria-label="Vídeo sobre esta área">
            <CartaoDeVideo
              video={video}
              indice={0}
              formato="paisagem"
              nivelDoTitulo="h2"
              apoio="Vídeo curto sobre esta área"
            />
          </section>
        )}
      </aside>
    </div>
  )
}
