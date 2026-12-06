import { AvisoDeExemplo } from '@/componentes/ui/AvisoDeExemplo'

/** Aviso no alto das telas da área do aluno, enquanto cursos, pontos e perfil forem dados de exemplo. */
export function AvisoDaAreaDoAluno() {
  return (
    <AvisoDeExemplo atraso={1}>
      <strong>Dados de exemplo.</strong> Seu nome e seu e-mail vêm do login. Os cursos, os pontos,
      os certificados e o perfil desta área ainda são de exemplo e nada do que você mudar fica
      guardado.
    </AvisoDeExemplo>
  )
}
