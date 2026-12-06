import { corDoCurso } from '@/componentes/cursos/corDoCurso'
import { BotaoLink } from '@/componentes/ui/Botao'
import { Carimbo } from '@/componentes/ui/Carimbo'
import { Fita } from '@/componentes/ui/Fita'
import { Anotacao } from '@/componentes/ui/Titulos'
import { contarAulas } from '@/servicos/cursos'
import type { Curso } from '@/tipos/curso'
import { formatarPreco } from '@/utilitarios/formatacao'
import { juntarEmFrase } from '@/utilitarios/listas'
import estilos from './CartaoDeCurso.module.css'
import cores from './CoresDoPapel.module.css'

const FITAS = [
  { tipo: 1, largura: 112, rotacao: 2 },
  { tipo: 2, largura: 104, rotacao: -3 },
  { tipo: 1, largura: 112, rotacao: -1 },
] as const

const ROTACOES_DO_CARIMBO = [-5, 4, -3]

interface Propriedades {
  curso: Curso
  indice: number
  /** Versão menor, para a lateral da página da vaga, com a anotação "o que estudar". */
  compacto?: boolean
  /** Nível do título: h3 dentro de uma seção, h2 quando o cartão é a própria seção. */
  nivelDoTitulo?: 'h2' | 'h3'
  idDoTitulo?: string
}

/** Cartão de curso com área, carga horária, o que o certificado comprova e o preço. */
export function CartaoDeCurso({
  curso,
  indice,
  compacto,
  nivelDoTitulo: Titulo = 'h3',
  idDoTitulo,
}: Propriedades) {
  const cor = corDoCurso(curso)
  const fita = FITAS[indice % FITAS.length] ?? FITAS[0]
  const rotacao = ROTACOES_DO_CARIMBO[indice % ROTACOES_DO_CARIMBO.length]
  const detalhes = [
    `${curso.duracaoEmHoras} horas`,
    `${contarAulas(curso)} aulas`,
    curso.nivel,
  ].join(' · ')

  return (
    <article className={[estilos.cartao, compacto && estilos.compacto].filter(Boolean).join(' ')}>
      <Fita {...fita} />
      <div className={`papel-${cor} ${cores[cor]} ${estilos.papel}`}>
        <div className={estilos.topo}>
          {compacto ? (
            <Anotacao reta cor="azul">
              o que estudar
            </Anotacao>
          ) : (
            <span className={estilos.area}>{curso.area}</span>
          )}
          {/* MOCK: os cursos ainda são de exemplo. */}
          <Carimbo rotacao={rotacao} escuro={cor === 'salvia'} animado={compacto} />
        </div>
        <Titulo id={idDoTitulo} className={estilos.titulo}>
          {curso.titulo}
        </Titulo>
        <p className={estilos.detalhes}>{detalhes}</p>
        <p className={estilos.comprova}>
          <strong>O certificado comprova:</strong> {juntarEmFrase(curso.competencias)}.
        </p>
        <div className={estilos.pe}>
          <div>
            {!compacto && <span className={estilos.incluso}>Certificado incluso</span>}
            <span className={estilos.preco}>{formatarPreco(curso.preco)}</span>
          </div>
          <BotaoLink href={`/cursos/${curso.slug}`} aria-label={`Ver curso ${curso.titulo}`}>
            Ver curso
          </BotaoLink>
        </div>
      </div>
    </article>
  )
}
