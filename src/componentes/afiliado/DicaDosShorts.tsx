import { Fita } from '@/componentes/ui/Fita'
import { Anotacao } from '@/componentes/ui/Titulos'
import estilos from './Afiliado.module.css'

/** Links na descrição dos Shorts nem sempre ficam clicáveis: onde colocar o link curto. */
export function DicaDosShorts() {
  return (
    <section aria-labelledby="titulo-dica" className={estilos.dica}>
      <Fita tipo={1} largura={110} rotacao={3} topo={2} />
      <div className={`papel-azul ${estilos.cartaoDaDica}`}>
        <Anotacao cor="azul">dica</Anotacao>
        <h2 id="titulo-dica" className={estilos.subtitulo}>
          Onde colocar o link nos Shorts
        </h2>
        <p className={estilos.textoDaDica}>
          Links na descrição dos Shorts nem sempre ficam clicáveis. Use o comentário fixado, a bio
          do canal ou fale o link no vídeo.
        </p>
      </div>
    </section>
  )
}
