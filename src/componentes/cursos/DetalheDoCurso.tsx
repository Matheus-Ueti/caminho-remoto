import cores from '@/componentes/cursos/CoresDoPapel.module.css'
import { corDoCurso } from '@/componentes/cursos/corDoCurso'
import { BotaoLink } from '@/componentes/ui/Botao'
import { Carimbo } from '@/componentes/ui/Carimbo'
import { Fita } from '@/componentes/ui/Fita'
import { Icone } from '@/componentes/ui/Icone'
import { CartaoDeVideo } from '@/componentes/videos/CartaoDeVideo'
import { contarAulas } from '@/servicos/cursos'
import type { Curso } from '@/tipos/curso'
import type { VideoShort } from '@/tipos/video'
import { contar, formatarPreco } from '@/utilitarios/formatacao'
import estilos from './DetalheDoCurso.module.css'

interface Propriedades {
  curso: Curso
  videos: VideoShort[]
}

/** Página do curso: resumo rápido, compra, conteúdo, o que o certificado comprova e os vídeos ligados. */
export function DetalheDoCurso({ curso, videos }: Propriedades) {
  const cor = corDoCurso(curso)
  const totalDeAulas = contarAulas(curso)

  return (
    <div className={estilos.pagina}>
      <article className={estilos.topo}>
        <Fita tipo={1} largura={120} rotacao={-4} topo={4} esquerda={40} />
        <div className={`papel-${cor} ${cores[cor]} entrada ${estilos.cartaoPrincipal}`}>
          <div className={estilos.linhaDoTopo}>
            <span className={estilos.area}>{curso.area}</span>
            {/* MOCK: os cursos ainda são de exemplo. */}
            <Carimbo animacao="abrir" escuro={cor === 'salvia'} />
          </div>
          <h1 className={estilos.titulo}>{curso.titulo}</h1>
          <p className={estilos.resumo}>{curso.resumo}</p>
          <ul className={estilos.resumoRapido} aria-label="Resumo do curso">
            <li>
              <Icone nome="relogio" tamanho={18} />
              {curso.duracaoEmHoras} horas
            </li>
            <li>
              <Icone nome="livro" tamanho={18} />
              {contar(totalDeAulas, 'aula', 'aulas')}
            </li>
            <li>
              <Icone nome="pessoa" tamanho={18} />
              {curso.nivel}
            </li>
            <li>
              <Icone nome="medalha" tamanho={18} />
              Certificado incluso
            </li>
          </ul>
          <div className={estilos.compra}>
            <p className={estilos.preco}>{formatarPreco(curso.preco)}</p>
            <BotaoLink href={`/checkout/${curso.slug}`} tamanho="grande" iconeDepois="seta-direita">
              Comprar curso
            </BotaoLink>
            <p className={estilos.notaDaCompra}>Compra de demonstração: nada é cobrado.</p>
          </div>
        </div>
      </article>

      <div className={estilos.colunas}>
        <div className={estilos.principal}>
          <section aria-labelledby="titulo-sobre-curso" className={`papel-branco ${estilos.bloco}`}>
            <h2 id="titulo-sobre-curso" className={estilos.subtitulo}>
              Sobre o curso
            </h2>
            <p className={estilos.texto}>{curso.descricao}</p>
            <p className={estilos.autor}>Curso criado por {curso.autor}.</p>
          </section>

          <section
            aria-labelledby="titulo-aprendizados"
            className={`papel-branco ${estilos.bloco}`}
          >
            <h2 id="titulo-aprendizados" className={estilos.subtitulo}>
              O que você vai aprender
            </h2>
            <ul className={estilos.lista}>
              {curso.aprendizados.map((aprendizado) => (
                <li key={aprendizado}>
                  <span className={estilos.marca} aria-hidden="true">
                    <Icone nome="check" tamanho={14} espessura={3} />
                  </span>
                  {aprendizado}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="titulo-conteudo" className={`papel-branco ${estilos.bloco}`}>
            <h2 id="titulo-conteudo" className={estilos.subtitulo}>
              Conteúdo do curso
            </h2>
            <ol className={estilos.modulos}>
              {curso.modulos.map((modulo, indice) => (
                <li key={modulo.titulo} className={estilos.modulo}>
                  <span>
                    <span className={estilos.numeroDoModulo}>MÓDULO {indice + 1}</span>
                    <span className={estilos.nomeDoModulo}>{modulo.titulo}</span>
                  </span>
                  <span className={estilos.aulas}>
                    {contar(modulo.quantidadeDeAulas, 'aula', 'aulas')}
                  </span>
                </li>
              ))}
            </ol>
            <p className={estilos.totalDeAulas}>
              Total: {contar(totalDeAulas, 'aula', 'aulas')} em {curso.duracaoEmHoras} horas
            </p>
          </section>
        </div>

        <aside className={estilos.lateral}>
          <section aria-labelledby="titulo-comprova" className={`papel-salvia ${estilos.bloco}`}>
            <h2 id="titulo-comprova" className={estilos.subtitulo}>
              O certificado comprova
            </h2>
            <p className={estilos.apoioDaLateral}>O certificado sai quando você termina o curso.</p>
            <div className={estilos.competencias}>
              {curso.competencias.map((competencia) => (
                <span key={competencia} className={estilos.competencia}>
                  <Icone nome="check" tamanho={14} espessura={3} />
                  {competencia}
                </span>
              ))}
            </div>
          </section>

          {videos.map((video, indice) => (
            <section key={video.idDoYoutube} aria-label="Vídeo sobre o curso">
              <CartaoDeVideo video={video} indice={indice} nivelDoTitulo="h2" />
            </section>
          ))}
        </aside>
      </div>
    </div>
  )
}
