import Image from 'next/image'
import { MarcaDoSite } from '@/componentes/estrutura/MarcaDoSite'
import { Carimbo } from '@/componentes/ui/Carimbo'
import { Fita } from '@/componentes/ui/Fita'
import type { CertificadoComCurso } from '@/tipos/aluno'
import { formatarDataLonga } from '@/utilitarios/formatacao'
import estilos from './FolhaDoCertificado.module.css'

/** O certificado em si: papel creme com moldura dupla, nome à mão, competências e a roseta. */
export function FolhaDoCertificado({ certificado, curso, nomeDoAluno }: CertificadoComCurso) {
  return (
    <div className={estilos.envoltorio}>
      <Fita tipo={1} largura={130} rotacao={-24} topo={8} esquerda="2%" atrasada />
      <Fita tipo={1} largura={130} rotacao={22} topo={8} direita="2%" atrasada />
      <article
        aria-label="Certificado de conclusão"
        className={`papel-creme entrada atraso-1 ${estilos.papel}`}
      >
        <div className={estilos.moldura}>
          <div className={estilos.topo}>
            <MarcaDoSite pequena />
            {/* MOCK: certificado de exemplo. */}
            <Carimbo rotacao={6} />
          </div>
          <p className={estilos.tipo}>CERTIFICADO DE CONCLUSÃO</p>
          <p className={estilos.frase}>Certificamos que</p>
          <p className={estilos.nome}>{nomeDoAluno}</p>
          <p className={estilos.frase}>concluiu o curso</p>
          <h2 className={estilos.curso}>{curso.titulo}</h2>
          <p className={estilos.carga}>
            com carga horária de {curso.duracaoEmHoras} horas, em{' '}
            {formatarDataLonga(certificado.emitidoEm)}.
          </p>
          <p className={estilos.rotuloDasCompetencias}>Competências comprovadas</p>
          <div className={estilos.competencias}>
            {curso.competencias.map((competencia) => (
              <span key={competencia} className={estilos.competencia}>
                {competencia}
              </span>
            ))}
          </div>
          <div className={estilos.rodape}>
            <div className={estilos.coluna}>
              <p className={estilos.assinatura}>{curso.autor}</p>
              <p className={estilos.cargo}>Coordenação dos cursos</p>
            </div>
            <div className={estilos.coluna}>
              <p className={estilos.rotuloDoCodigo}>Código do certificado</p>
              <p className={estilos.codigo}>{certificado.codigo}</p>
            </div>
            <div className={estilos.roseta}>
              <Image
                src="/assets/roseta.webp"
                alt=""
                width={132}
                height={132}
                className={`${estilos.imagemDaRoseta} carimbo-atrasado`}
              />
            </div>
          </div>
        </div>
      </article>
    </div>
  )
}
