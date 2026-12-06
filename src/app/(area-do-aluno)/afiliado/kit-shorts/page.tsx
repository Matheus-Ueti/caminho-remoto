import type { Metadata } from 'next'
import { DicaDosShorts } from '@/componentes/afiliado/DicaDosShorts'
import estilos from '@/componentes/afiliado/Painel.module.css'
import { AreaComMenuLateral } from '@/componentes/area-do-aluno/AreaComMenuLateral'
import { BotaoCopiar } from '@/componentes/ui/BotaoCopiar'
import { Carimbo } from '@/componentes/ui/Carimbo'
import { CabecalhoDePagina } from '@/componentes/ui/Titulos'
import { buscarModelosDoKit } from '@/servicos/afiliados'

export const metadata: Metadata = {
  title: 'Kit para Shorts',
}

export default async function PaginaDoKitParaShorts() {
  const modelos = await buscarModelosDoKit()

  return (
    <AreaComMenuLateral>
      <CabecalhoDePagina
        anotacao="ideias prontas para seus vídeos"
        titulo="Kit para Shorts"
        texto="Modelos de texto para copiar e adaptar. Troque o que está entre colchetes pelo seu conteúdo."
      />
      <DicaDosShorts />
      <ul className={estilos.modelos} aria-label="Modelos de texto">
        {modelos.map((modelo, indice) => (
          <li key={modelo.texto}>
            <div className={`papel-branco ${estilos.modelo}`}>
              <div className={estilos.topoDoModelo}>
                <p className={estilos.tipoDoModelo}>{modelo.tipo}</p>
                {/* MOCK: modelos de exemplo. */}
                <Carimbo rotacao={indice % 2 === 0 ? -4 : 3} />
              </div>
              <p className={estilos.textoDoModelo}>{modelo.texto}</p>
              <div>
                <BotaoCopiar texto={modelo.texto} rotulo="Copiar texto" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </AreaComMenuLateral>
  )
}
