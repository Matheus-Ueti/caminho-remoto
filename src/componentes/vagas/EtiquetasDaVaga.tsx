import { Etiqueta } from '@/componentes/ui/Etiqueta'
import { detectarContrato, detectarNivel } from '@/servicos/filtrosDeVagas'
import type { Vaga } from '@/tipos/vaga'
import estilos from './EtiquetasDaVaga.module.css'

interface Propriedades {
  vaga: Vaga
  /** "100% remota" na página da vaga; "Home office" nas listas. */
  textoRemoto?: string
  comNivel?: boolean
}

/** Etiquetas da vaga. Contrato e nível só aparecem quando a palavra está no título ou no resumo. */
export function EtiquetasDaVaga({ vaga, textoRemoto = 'Home office', comNivel }: Propriedades) {
  const contrato = detectarContrato(vaga)
  const nivel = comNivel ? detectarNivel(vaga) : undefined
  return (
    <div className={estilos.etiquetas}>
      <Etiqueta cor="azul">{textoRemoto}</Etiqueta>
      {contrato && <Etiqueta cor="bege">{contrato}</Etiqueta>}
      {nivel && <Etiqueta cor="salvia">{nivel}</Etiqueta>}
    </div>
  )
}
