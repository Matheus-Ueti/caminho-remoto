// MOCK: mostra sempre a aluna de exemplo, até a API guardar matrículas e certificados.
// As telas da área do aluno chamam estas funções no navegador: quando forem para a API,
// elas vão precisar do cookie de sessão, que só o navegador tem.
import { alunaDeExemplo } from '@/dados-mock/aluno'
import { buscarCursos } from '@/servicos/cursos'
import type { CertificadoComCurso, ResumoDoAluno } from '@/tipos/aluno'
import type { Curso } from '@/tipos/curso'

export async function buscarResumoDoAluno(): Promise<ResumoDoAluno> {
  const cursos = await buscarCursos()
  const acharCurso = (slug: string): Curso | undefined =>
    cursos.find((curso) => curso.slug === slug)

  const matriculas = alunaDeExemplo.matriculas.flatMap((matricula) => {
    const curso = acharCurso(matricula.cursoSlug)
    return curso ? [{ curso, progressoEmPorcentagem: matricula.progressoEmPorcentagem }] : []
  })

  const certificados = alunaDeExemplo.certificados.flatMap((certificado) => {
    const curso = acharCurso(certificado.cursoSlug)
    return curso ? [{ certificado, curso, nomeDoAluno: alunaDeExemplo.nome }] : []
  })

  const competenciasComprovadas = [
    ...new Set(certificados.flatMap((item) => item.curso.competencias)),
  ]

  return { matriculas, certificados, competenciasComprovadas }
}

// DECISÃO EM ABERTO: se a página do certificado é pública. Por enquanto é (opção do design),
// para a pessoa poder mandar o link.
export async function buscarCertificadoPorCodigo(
  codigo: string,
): Promise<CertificadoComCurso | undefined> {
  const { certificados } = await buscarResumoDoAluno()
  return certificados.find((item) => item.certificado.codigo === codigo)
}
