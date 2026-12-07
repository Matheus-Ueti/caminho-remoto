import { Suspense } from 'react'
import { CartaoDeCurso } from '@/componentes/cursos/CartaoDeCurso'
import { ComoFunciona } from '@/componentes/inicio/ComoFunciona'
import { ConviteParaCadastro } from '@/componentes/inicio/ConviteParaCadastro'
import secao from '@/componentes/inicio/Secao.module.css'
import { SecaoHeroi } from '@/componentes/inicio/SecaoHeroi'
import { EsqueletoDasVagasRecentes, VagasRecentes } from '@/componentes/inicio/VagasRecentes'
import { Carimbo } from '@/componentes/ui/Carimbo'
import { TituloDeSecao } from '@/componentes/ui/Titulos'
import { CartaoDeVideo } from '@/componentes/videos/CartaoDeVideo'
import { FREQUENCIA_DAS_VAGAS } from '@/configuracao/site'
import { buscarCursos } from '@/servicos/cursos'
import { buscarVideos } from '@/servicos/videos'

export default async function PaginaInicial() {
  const [cursos, videos] = await Promise.all([buscarCursos(), buscarVideos()])

  return (
    <>
      <SecaoHeroi />
      <ComoFunciona />

      <section
        id="vagas"
        aria-labelledby="titulo-vagas"
        className={`${secao.secao} limite-do-site`}
      >
        <TituloDeSecao
          id="titulo-vagas"
          anotacao={`atualizadas ${FREQUENCIA_DAS_VAGAS}`}
          titulo="Vagas home office recentes"
          acao={{ texto: 'Ver todas as vagas', endereco: '/vagas' }}
        />
        <Suspense fallback={<EsqueletoDasVagasRecentes />}>
          <VagasRecentes />
        </Suspense>
      </section>

      <section
        id="cursos"
        aria-labelledby="titulo-cursos"
        className={`${secao.secao} limite-do-site`}
      >
        <TituloDeSecao
          id="titulo-cursos"
          anotacao="com certificado no final"
          titulo="Cursos para começar"
          acao={{ texto: 'Ver todos os cursos', endereco: '/cursos' }}
        />
        <div className={secao.grade}>
          {cursos.map((curso, indice) => (
            <CartaoDeCurso key={curso.slug} curso={curso} indice={indice} montagemAoRolar />
          ))}
        </div>
      </section>

      {/* Sem vídeos, a seção não aparece. */}
      {videos.length > 0 && (
        <section
          id="videos"
          aria-labelledby="titulo-videos"
          className={`${secao.secao} limite-do-site`}
        >
          <TituloDeSecao
            id="titulo-videos"
            anotacao="dicas rápidas, direto dos Shorts"
            titulo="Vídeos curtos"
            junto={<Carimbo rotacao={-4} animacao="rolar" />}
            acao={{ texto: 'Ver todos os vídeos', endereco: '/videos' }}
          />
          {/* A faixa rola para o lado: é ela, e não cada cartão, que marca o ritmo da montagem. */}
          <div className={`${secao.faixa} montagem-ao-rolar`}>
            {videos.map((video, indice) => (
              <CartaoDeVideo key={video.idDoYoutube} video={video} indice={indice} naFaixa />
            ))}
          </div>
        </section>
      )}

      <ConviteParaCadastro />
    </>
  )
}
