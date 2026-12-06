/** Short do YouTube mostrado no site. */
export interface VideoShort {
  /** O código depois de `/shorts/` no endereço. */
  idDoYoutube: string
  titulo: string
  area: string
  cursoSlug?: string
  vagaId?: string
  /** Vídeo ainda não gravado: não toca. */
  emBreve?: boolean
}
