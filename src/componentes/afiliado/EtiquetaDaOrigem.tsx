import { type CorDaEtiqueta, Etiqueta } from '@/componentes/ui/Etiqueta'
import { NOMES_DAS_ORIGENS } from '@/configuracao/afiliados'
import type { OrigemDaDivulgacao } from '@/tipos/afiliado'

const CORES: Record<OrigemDaDivulgacao, CorDaEtiqueta> = {
  youtube_shorts: 'coral',
  instagram: 'lilas',
  whatsapp: 'verde',
  outro: 'cinza',
}

/** Onde o link é divulgado: YouTube Shorts, Instagram, WhatsApp ou outro. */
export function EtiquetaDaOrigem({ origem }: { origem: OrigemDaDivulgacao }) {
  return <Etiqueta cor={CORES[origem]}>{NOMES_DAS_ORIGENS[origem]}</Etiqueta>
}
