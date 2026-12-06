import { EtiquetaDaOrigem } from '@/componentes/afiliado/EtiquetaDaOrigem'
import { BotaoLink } from '@/componentes/ui/Botao'
import { BotaoCopiar } from '@/componentes/ui/BotaoCopiar'
import { Fita } from '@/componentes/ui/Fita'
import { Anotacao } from '@/componentes/ui/Titulos'
import type { LinkDeAfiliado } from '@/tipos/afiliado'
import { enderecoSemProtocolo } from '@/utilitarios/texto'
import estilos from './Painel.module.css'

interface Propriedades {
  link: LinkDeAfiliado
  linkCurto: string
  tituloDoCurso: string
}

/** O link curto que acabou de ser gerado, pronto para copiar. */
export function LinkGerado({ link, linkCurto, tituloDoCurso }: Propriedades) {
  return (
    <section aria-labelledby="titulo-link-gerado" className={estilos.linkGerado}>
      <Fita tipo={2} largura={100} rotacao={-4} topo={2} esquerda={30} />
      <div role="status" className={`papel-salvia entrada ${estilos.cartaoDoLinkGerado}`}>
        <Anotacao reta>pronto!</Anotacao>
        <h2 id="titulo-link-gerado" className={estilos.titulo}>
          Seu link curto
        </h2>
        <p className={estilos.linkGrande}>{enderecoSemProtocolo(linkCurto)}</p>
        <p className={estilos.detalhesDoLink}>
          {tituloDoCurso} · <EtiquetaDaOrigem origem={link.origem} />
          {link.idDoVideo && ` · Vídeo: ${link.idDoVideo}`}
        </p>
        <div className={estilos.acoesDoTopo}>
          <BotaoCopiar
            texto={linkCurto}
            rotulo="Copiar link"
            variante="principal"
            tamanho="medio"
          />
          <BotaoLink href="/afiliado/painel" variante="secundario" tamanho="medio">
            Ver no painel
          </BotaoLink>
        </div>
      </div>
    </section>
  )
}
