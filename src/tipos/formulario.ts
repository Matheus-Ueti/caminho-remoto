/** Resposta de um formulário enviado ao servidor: erros por campo e o que a pessoa digitou, para não perder. */
export interface EstadoDoFormulario {
  erros: Record<string, string | undefined>
  valores: Record<string, string>
}

export const FORMULARIO_VAZIO: EstadoDoFormulario = { erros: {}, valores: {} }
