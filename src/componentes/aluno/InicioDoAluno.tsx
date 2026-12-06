'use client'

import Image from 'next/image'
import Link from 'next/link'
import { BannerDoAluno } from '@/componentes/aluno/BannerDoAluno'
import { AreaComMenuLateral } from '@/componentes/area-do-aluno/AreaComMenuLateral'
import { AvisoDaAreaDoAluno } from '@/componentes/area-do-aluno/AvisoDaAreaDoAluno'
import { ComDados } from '@/componentes/area-do-aluno/ComDados'
import { temFoto, useFotoDePerfil } from '@/componentes/area-do-aluno/ProvedorDaFotoDePerfil'
import { useCarregamento } from '@/componentes/area-do-aluno/useCarregamento'
import cores from '@/componentes/cursos/CoresDoPapel.module.css'
import { corDoCurso } from '@/componentes/cursos/corDoCurso'
import { useSessao } from '@/componentes/sessao/ProvedorDaSessao'
import { BarraDeProgresso } from '@/componentes/ui/BarraDeProgresso'
import { BotaoLink } from '@/componentes/ui/Botao'
import { Etiqueta } from '@/componentes/ui/Etiqueta'
import { Fita } from '@/componentes/ui/Fita'
import { Icone } from '@/componentes/ui/Icone'
import { buscarResumoDoAluno } from '@/servicos/aluno'
import { buscarCurriculo } from '@/servicos/curriculo'
import { contarAulas } from '@/servicos/cursos'
import { buscarPerfil, calcularPerfilCompleto } from '@/servicos/perfil'
import { buscarPontos, calcularSituacaoDoNivel } from '@/servicos/pontos'
import type { MatriculaComCurso, ResumoDoAluno } from '@/tipos/aluno'
import type { PerfilCompleto } from '@/tipos/perfil'
import { contar } from '@/utilitarios/formatacao'
import { primeiroNome } from '@/utilitarios/texto'
import estilos from './InicioDoAluno.module.css'

const CURSO_CONCLUIDO = 100

async function carregarInicio() {
  const [resumo, pontos, perfil, curriculo] = await Promise.all([
    buscarResumoDoAluno(),
    buscarPontos(),
    buscarPerfil(),
    buscarCurriculo(),
  ])
  const temCurriculo = Boolean(curriculo.arquivo) || curriculo.resumo.trim() !== ''
  return { resumo, pontos, perfil, temCurriculo }
}

function emAndamento(resumo: ResumoDoAluno): MatriculaComCurso[] {
  return resumo.matriculas.filter((matricula) => matricula.progressoEmPorcentagem < CURSO_CONCLUIDO)
}

function fraseDoResumo(resumo: ResumoDoAluno): string {
  const andamento = emAndamento(resumo).length
  const certificados = resumo.certificados.length
  const cursos =
    andamento > 0
      ? `Você tem ${contar(andamento, 'curso em andamento', 'cursos em andamento')}`
      : 'Você não tem cursos em andamento'
  const conquistas =
    certificados > 0
      ? ` e já conquistou ${contar(certificados, 'certificado', 'certificados')}`
      : ''
  return `${cursos}${conquistas}.`
}

/** Início da área do aluno. Os dados são de exemplo; o nome vem do login. */
export function InicioDoAluno() {
  const { sessao } = useSessao()
  const carregamento = useCarregamento(carregarInicio)
  const { foto } = useFotoDePerfil()
  const nome = sessao.situacao === 'logado' ? primeiroNome(sessao.usuario.nome) : ''

  return (
    <>
      <BannerDoAluno
        primeiroNome={nome}
        resumo={carregamento.situacao === 'pronto' ? fraseDoResumo(carregamento.dados.resumo) : ''}
      />
      <AreaComMenuLateral depoisDoBanner>
        <AvisoDaAreaDoAluno />
        <ComDados carregamento={carregamento}>
          {({ resumo, pontos, perfil, temCurriculo }) => (
            <>
              <ResumoEmNumeros
                andamento={emAndamento(resumo).length}
                certificados={resumo.certificados.length}
                pontos={pontos.total}
                nivel={calcularSituacaoDoNivel(pontos).atual.numero}
              />
              <ContinueDeOndeParou matricula={emAndamento(resumo)[0]} />
              <MeusCursos resumo={resumo} />
              {/* Só depois de saber se há foto: sem isso, o cartão apareceria e sumiria em seguida. */}
              {foto.situacao !== 'carregando' && (
                <CompleteSeuPerfil
                  perfil={calcularPerfilCompleto(perfil, temCurriculo, temFoto(foto))}
                />
              )}
            </>
          )}
        </ComDados>
      </AreaComMenuLateral>
    </>
  )
}

interface PropriedadesDosNumeros {
  andamento: number
  certificados: number
  pontos: number
  nivel: number
}

function ResumoEmNumeros({ andamento, certificados, pontos, nivel }: PropriedadesDosNumeros) {
  return (
    <div className={estilos.numeros}>
      <div className={`papel-azul entrada atraso-2 ${estilos.numero}`}>
        <Image
          src="/assets/icone-estudo.webp"
          alt=""
          width={76}
          height={76}
          className={estilos.iconeDoNumero}
        />
        <div>
          <p className={estilos.valor}>{andamento}</p>
          <p className={`${estilos.legenda} ${estilos.legendaAzul}`}>
            {andamento === 1 ? 'curso em andamento' : 'cursos em andamento'}
          </p>
        </div>
      </div>
      <div className={`papel-salvia entrada atraso-3 ${estilos.numero}`}>
        <Image
          src="/assets/icone-certificado.webp"
          alt=""
          width={76}
          height={76}
          className={estilos.iconeDoNumero}
        />
        <div>
          <p className={estilos.valor}>{certificados}</p>
          <p className={`${estilos.legenda} ${estilos.legendaSalvia}`}>
            {certificados === 1 ? 'certificado conquistado' : 'certificados conquistados'}
          </p>
        </div>
      </div>
      <Link href="/pontos" className={`papel-areia entrada atraso-4 ${estilos.numero}`}>
        <Image
          src="/assets/icone-capelo.webp"
          alt=""
          width={76}
          height={76}
          className={estilos.iconeDoNumero}
        />
        <div>
          <p className={estilos.valor}>{pontos}</p>
          <p className={`${estilos.legenda} ${estilos.legendaAreia}`}>pontos · Nível {nivel} →</p>
        </div>
      </Link>
    </div>
  )
}

function ContinueDeOndeParou({ matricula }: { matricula?: MatriculaComCurso }) {
  if (!matricula) return null
  const { curso, progressoEmPorcentagem } = matricula
  return (
    <section aria-labelledby="titulo-continuar">
      <h2 id="titulo-continuar" className={estilos.subtitulo}>
        Continue de onde parou
      </h2>
      <div className={estilos.continuar}>
        <Fita tipo={1} largura={116} rotacao={-2} />
        <div className={`papel-branco ${estilos.cartaoContinuar}`}>
          <div className={estilos.capa}>
            <Image src="/assets/icone-vaga.webp" alt="" width={96} height={96} />
          </div>
          <div className={estilos.infoContinuar}>
            <p className={estilos.area}>{curso.area}</p>
            <h3 className={estilos.tituloDoCurso}>{curso.titulo}</h3>
            <p className={estilos.detalhes}>
              {curso.duracaoEmHoras} horas · {contarAulas(curso)} aulas · {curso.nivel}
            </p>
            <div className={estilos.progresso}>
              <BarraDeProgresso
                valor={progressoEmPorcentagem}
                cor="mostarda"
                rotulo="Progresso do curso"
              />
              <span className={estilos.porcentagem}>{progressoEmPorcentagem}%</span>
            </div>
          </div>
          {/* Ainda não existe tela de aulas: "Continuar" leva à página do curso. */}
          <BotaoLink href={`/cursos/${curso.slug}`} tamanho="medio" iconeDepois="seta-direita">
            Continuar
          </BotaoLink>
        </div>
      </div>
    </section>
  )
}

function MeusCursos({ resumo }: { resumo: ResumoDoAluno }) {
  return (
    <section aria-labelledby="titulo-meus-cursos">
      <div className={estilos.cabecaDaSecao}>
        <h2 id="titulo-meus-cursos" className={estilos.subtitulo}>
          Meus cursos
        </h2>
        <Link href="/cursos" className={estilos.verTodos}>
          Ver todos os cursos →
        </Link>
      </div>
      <div className={estilos.cursos}>
        {resumo.matriculas.map(({ curso, progressoEmPorcentagem }) => {
          const concluido = progressoEmPorcentagem >= CURSO_CONCLUIDO
          const certificado = resumo.certificados.find((item) => item.curso.slug === curso.slug)
          const cor = corDoCurso(curso)
          return (
            <article key={curso.slug} className={`papel-${cor} ${cores[cor]} ${estilos.matricula}`}>
              {concluido ? (
                <Etiqueta cor="salvia" icone="check" className={estilos.etiqueta}>
                  Concluído
                </Etiqueta>
              ) : (
                <Etiqueta cor="amarela" icone="relogio" className={estilos.etiqueta}>
                  Em andamento
                </Etiqueta>
              )}
              <h3 className={estilos.tituloDaMatricula}>{curso.titulo}</h3>
              <p className={estilos.detalhesDaMatricula}>
                {curso.duracaoEmHoras} horas · {contarAulas(curso)} aulas
                {!concluido && ` · ${progressoEmPorcentagem}% concluído`}
              </p>
              <BarraDeProgresso
                valor={progressoEmPorcentagem}
                cor={concluido ? 'oliva' : 'mostarda'}
                rotulo="Progresso do curso"
                altura={10}
              />
              <div className={estilos.botoes}>
                {concluido ? (
                  <>
                    {certificado && (
                      <BotaoLink href={`/certificados/${certificado.certificado.codigo}`}>
                        Ver certificado
                      </BotaoLink>
                    )}
                    <BotaoLink href={`/cursos/${curso.slug}`} variante="secundario">
                      Rever curso
                    </BotaoLink>
                  </>
                ) : (
                  <BotaoLink href={`/cursos/${curso.slug}`}>Continuar</BotaoLink>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function CompleteSeuPerfil({ perfil }: { perfil: PerfilCompleto }) {
  if (perfil.porcentagem >= 100) return null
  return (
    <section aria-labelledby="titulo-completar" className={estilos.perfil}>
      <Fita tipo={2} largura={100} rotacao={6} topo={2} direita="10%" />
      <div className={`papel-creme ${estilos.cartaoPerfil}`}>
        <div className={estilos.cabecaDoPerfil}>
          <h2 id="titulo-completar" className={estilos.tituloDoPerfil}>
            Complete seu perfil
          </h2>
          <span className={estilos.completo}>{perfil.porcentagem}% completo</span>
        </div>
        <BarraDeProgresso valor={perfil.porcentagem} cor="azul" rotulo="Perfil completo" />
        <ul className={estilos.itens}>
          {perfil.itens.map((item) => (
            <li key={item.rotulo} className={estilos.item}>
              {item.feito ? (
                <>
                  <span className={estilos.feito} aria-hidden="true">
                    <Icone nome="check" tamanho={14} espessura={3} />
                  </span>
                  {item.rotulo}
                  <span className="so-leitor-de-tela">: feito</span>
                </>
              ) : (
                <>
                  <span className={estilos.falta} aria-hidden="true" />
                  <span>
                    {item.rotulo}
                    {item.endereco && (
                      <>
                        {' · '}
                        <Link href={item.endereco}>Adicionar</Link>
                      </>
                    )}
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
        <p className={estilos.notaDoPerfil}>
          Com o perfil completo, você ganha 30 pontos{' '}
          <span className={estilos.exemplo}>(EXEMPLO)</span>.
        </p>
      </div>
    </section>
  )
}
