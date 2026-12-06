import { Fita } from '@/componentes/ui/Fita'
import type { Curriculo, CursoDoCurriculo } from '@/tipos/curriculo'
import estilos from './Curriculo.module.css'

interface Propriedades {
  nome: string
  contato: string
  curriculo: Curriculo
  cursos: CursoDoCurriculo[]
  competencias: string[]
}

/** Como o currículo vai ficar em PDF. Acompanha o que a pessoa digita no montador. */
export function PreviaDoCurriculo({
  nome,
  contato,
  curriculo,
  cursos,
  competencias,
}: Propriedades) {
  const habilidades = [
    ...competencias.map((competencia) => `${competencia} ✓`),
    ...curriculo.habilidades,
  ]
  return (
    <section aria-labelledby="titulo-previa">
      <h2 id="titulo-previa" className={`${estilos.titulo} ${estilos.tituloDaPrevia}`}>
        Prévia do PDF
      </h2>
      <div className={estilos.previa}>
        <Fita tipo={1} largura={120} rotacao={1} topo={2} />
        <div className={`papel-branco ${estilos.folhaDaPrevia}`}>
          <p className={estilos.nomeNaPrevia}>{nome}</p>
          <p className={estilos.contatoNaPrevia}>{contato}</p>
          {curriculo.resumo.trim() && (
            <>
              <p className={estilos.rotuloNaPrevia}>RESUMO</p>
              <p className={estilos.textoNaPrevia}>{curriculo.resumo}</p>
            </>
          )}
          {curriculo.experiencias.length > 0 && (
            <>
              <p className={estilos.rotuloNaPrevia}>EXPERIÊNCIA</p>
              <p className={estilos.textoNaPrevia}>
                {curriculo.experiencias.map((experiencia) => (
                  <span key={experiencia.id} className={estilos.linhaNaPrevia}>
                    <strong>{experiencia.cargo}</strong>, {experiencia.empresa} (
                    {experiencia.periodo})
                  </span>
                ))}
              </p>
            </>
          )}
          <p className={estilos.rotuloNaPrevia}>FORMAÇÃO E CURSOS</p>
          <p className={estilos.textoNaPrevia}>
            {curriculo.formacoes.map((formacao) => (
              <span key={formacao.id} className={estilos.linhaNaPrevia}>
                {formacao.titulo} ({formacao.conclusao})
              </span>
            ))}
            {cursos.map((curso) => (
              <span key={curso.codigoDoCertificado} className={estilos.linhaNaPrevia}>
                {curso.titulo}, {curso.duracaoEmHoras} h (certificado {curso.codigoDoCertificado})
              </span>
            ))}
          </p>
          {habilidades.length > 0 && (
            <>
              <p className={estilos.rotuloNaPrevia}>HABILIDADES</p>
              <p className={estilos.textoNaPrevia}>{habilidades.join(' · ')}</p>
            </>
          )}
          {curriculo.linkedin.trim() && (
            <>
              <p className={estilos.rotuloNaPrevia}>LINKEDIN</p>
              <p className={estilos.textoNaPrevia}>{curriculo.linkedin}</p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
