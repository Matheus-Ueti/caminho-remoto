'use client'

import Image from 'next/image'
import Link from 'next/link'
import { AreaComMenuLateral } from '@/componentes/area-do-aluno/AreaComMenuLateral'
import { AvisoDaAreaDoAluno } from '@/componentes/area-do-aluno/AvisoDaAreaDoAluno'
import { ComDados } from '@/componentes/area-do-aluno/ComDados'
import { useCarregamento } from '@/componentes/area-do-aluno/useCarregamento'
import { BarraDeProgresso } from '@/componentes/ui/BarraDeProgresso'
import { BotaoLink } from '@/componentes/ui/Botao'
import { BotaoEmBreve } from '@/componentes/ui/BotaoEmBreve'
import { Carimbo } from '@/componentes/ui/Carimbo'
import { Etiqueta } from '@/componentes/ui/Etiqueta'
import { Fita } from '@/componentes/ui/Fita'
import { Icone } from '@/componentes/ui/Icone'
import { Selo } from '@/componentes/ui/Selo'
import { CabecalhoDePagina } from '@/componentes/ui/Titulos'
import { buscarResumoDoAluno } from '@/servicos/aluno'
import { buscarPontos, calcularSituacaoDoNivel } from '@/servicos/pontos'
import type { ResumoDoAluno } from '@/tipos/aluno'
import type { Pontos } from '@/tipos/pontos'
import { formatarDataCurta } from '@/utilitarios/formatacao'
import estilos from './Pontos.module.css'

async function carregarPontos() {
  const [pontos, resumo] = await Promise.all([buscarPontos(), buscarResumoDoAluno()])
  return { pontos, resumo }
}

/** Pontos e certificados. Valores de exemplo: as regras dos pontos ainda estão em definição. */
export function ConteudoDosPontos() {
  const carregamento = useCarregamento(carregarPontos)

  return (
    <AreaComMenuLateral>
      <CabecalhoDePagina
        anotacao="cada certificado conta"
        titulo="Pontos e certificados"
        texto="Você ganha pontos estudando e conquista selos pelo caminho. Por enquanto, os pontos mostram o seu progresso."
      />
      <AvisoDaAreaDoAluno />
      <ComDados carregamento={carregamento}>
        {({ pontos, resumo }) => (
          <>
            <CartaoDoNivel pontos={pontos} />
            <Conquistas pontos={pontos} />
            <MeusCertificados resumo={resumo} pontosPorCertificado={pontos.pontosPorCertificado} />
            <CompetenciasComprovadas competencias={resumo.competenciasComprovadas} />
            <div className={estilos.duasColunas}>
              <ComoGanharPontos pontos={pontos} />
              <HistoricoDePontos pontos={pontos} />
            </div>
          </>
        )}
      </ComDados>
    </AreaComMenuLateral>
  )
}

function CartaoDoNivel({ pontos }: { pontos: Pontos }) {
  const { atual, proximo, faltam } = calcularSituacaoDoNivel(pontos)
  return (
    <section aria-labelledby="titulo-nivel" className={estilos.nivel}>
      <Fita tipo={1} largura={120} rotacao={-2} />
      <div className={`papel-areia entrada atraso-2 ${estilos.cartaoDoNivel}`}>
        <div className={estilos.topoDoNivel}>
          <Image
            src="/assets/icone-capelo.webp"
            alt=""
            width={112}
            height={112}
            className={estilos.iconeDoNivel}
          />
          <div className={estilos.textoDoNivel}>
            <h2 id="titulo-nivel" className={estilos.nomeDoNivel}>
              Nível {atual.numero} · {atual.nome}
            </h2>
            <p className={estilos.total}>
              <span className={estilos.numeroDoTotal}>{pontos.total}</span>
              <span className={estilos.palavraPontos}>pontos</span>
            </p>
          </div>
          <span className={estilos.carimbo}>
            <Carimbo texto="Exemplo · regras em definição" rotacao={-4} />
          </span>
        </div>
        {proximo && (
          <div className={estilos.progressoDoNivel}>
            <div className={estilos.legendaDoProgresso}>
              <strong>
                {pontos.total} de {proximo.pontosMinimos} pontos
              </strong>
              <span className={estilos.faltam}>
                Faltam {faltam} para o Nível {proximo.numero}
              </span>
            </div>
            <BarraDeProgresso
              valor={pontos.total}
              maximo={proximo.pontosMinimos}
              cor="escura"
              altura={14}
              rotulo="Pontos até o próximo nível"
            />
          </div>
        )}
        <ol className={estilos.niveis} aria-label="Níveis">
          {pontos.niveis.map((nivel) => {
            const classe =
              nivel.numero === atual.numero
                ? estilos.atual
                : nivel.pontosMinimos <= pontos.total
                  ? estilos.alcancado
                  : estilos.futuro
            return (
              <li
                key={nivel.numero}
                aria-current={nivel.numero === atual.numero ? 'step' : undefined}
              >
                <span aria-hidden="true" className={`${estilos.bolinha} ${classe}`}>
                  {nivel.numero}
                </span>
                <strong className={estilos.nomeDaBolinha}>{nivel.nome}</strong>
                <span className={estilos.pontosDaBolinha}>
                  {nivel.pontosMinimos} pts{nivel.numero === atual.numero && ' · você'}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

function Conquistas({ pontos }: { pontos: Pontos }) {
  const conquistadas = pontos.conquistas.filter((conquista) => conquista.conquistada).length
  return (
    <section aria-labelledby="titulo-selos">
      <h2 id="titulo-selos" className={estilos.subtitulo}>
        Conquistas
      </h2>
      <p className={estilos.apoio}>
        {conquistadas} de {pontos.conquistas.length} selos conquistados
      </p>
      <ul className={estilos.conquistas}>
        {pontos.conquistas.map((conquista) => (
          <li key={conquista.titulo}>
            <Selo
              cor={conquista.conquistada ? conquista.cor : 'cinza'}
              tamanho={104}
              animacao={conquista.conquistada ? 'rolar' : undefined}
              className={estilos.selo}
            >
              <Icone
                nome={conquista.conquistada ? conquista.icone : 'cadeado'}
                tamanho={conquista.conquistada ? 34 : 30}
              />
            </Selo>
            <p className={estilos.tituloDaConquista}>
              {conquista.titulo}
              {!conquista.conquistada && (
                <span className="so-leitor-de-tela"> (ainda bloqueado)</span>
              )}
            </p>
            <p className={estilos.detalheDaConquista}>{conquista.detalhe}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

interface PropriedadesDosCertificados {
  resumo: ResumoDoAluno
  pontosPorCertificado: number
}

function MeusCertificados({ resumo, pontosPorCertificado }: PropriedadesDosCertificados) {
  const aCaminho = resumo.matriculas.filter(
    (matricula) => !resumo.certificados.some((item) => item.curso.slug === matricula.curso.slug),
  )
  return (
    <section aria-labelledby="titulo-certificados">
      <h2 id="titulo-certificados" className={`${estilos.subtitulo} ${estilos.subtituloJunto}`}>
        Meus certificados
      </h2>
      <div className={estilos.certificados}>
        {resumo.certificados.map(({ certificado, curso }, indice) => (
          <article key={certificado.codigo} className={estilos.certificado}>
            <Fita
              tipo={2}
              largura={96}
              rotacao={indice % 2 === 0 ? -6 : 5}
              topo={4}
              esquerda={30}
            />
            <div className={`papel-branco ${estilos.cartaoDoCertificado}`}>
              <div className={estilos.topoDoCertificado}>
                <Image
                  src="/assets/roseta.webp"
                  alt=""
                  width={64}
                  height={64}
                  className={`${estilos.roseta} carimbo-ao-rolar`}
                />
                <div>
                  <h3 className={estilos.tituloDoCertificado}>{curso.titulo}</h3>
                  <p className={estilos.detalheDoCertificado}>
                    Emitido em {formatarDataCurta(certificado.emitidoEm)} · {curso.duracaoEmHoras}{' '}
                    horas
                  </p>
                </div>
              </div>
              <p className={estilos.codigo}>Código: {certificado.codigo}</p>
              <div className={estilos.peDoCertificado}>
                <Etiqueta cor="amarela">+{pontosPorCertificado} pontos</Etiqueta>
                <div className={estilos.botoes}>
                  <BotaoLink href={`/certificados/${certificado.codigo}`}>
                    Ver certificado
                  </BotaoLink>
                  <BotaoEmBreve motivo="Para salvar em PDF, abra o certificado e use “Baixar PDF”.">
                    Baixar PDF
                  </BotaoEmBreve>
                </div>
              </div>
            </div>
          </article>
        ))}
        {aCaminho.map(({ curso, progressoEmPorcentagem }) => (
          <article key={curso.slug} className={estilos.aCaminho}>
            <h3 className={estilos.tituloDoCertificado}>{curso.titulo}</h3>
            <p className={estilos.textoACaminho}>
              O certificado fica pronto quando você concluir o curso. Você já fez{' '}
              {progressoEmPorcentagem}%.
            </p>
            <BarraDeProgresso
              valor={progressoEmPorcentagem}
              cor="mostarda"
              altura={10}
              rotulo="Progresso do curso"
            />
            <Link href={`/cursos/${curso.slug}`} className={estilos.continuar}>
              Continuar o curso →
            </Link>
          </article>
        ))}
      </div>
    </section>
  )
}

function CompetenciasComprovadas({ competencias }: { competencias: string[] }) {
  if (competencias.length === 0) return null
  return (
    <section
      aria-labelledby="titulo-competencias"
      className={`papel-salvia ${estilos.competencias}`}
    >
      <h2 id="titulo-competencias" className={estilos.tituloMenor}>
        Competências comprovadas
      </h2>
      <p className={estilos.apoioVerde}>Cada certificado comprova as competências do curso.</p>
      <ul className={estilos.listaDeCompetencias}>
        {competencias.map((competencia) => (
          <li key={competencia} className={estilos.competencia}>
            <Icone nome="check" tamanho={14} espessura={3} />
            {competencia}
          </li>
        ))}
      </ul>
    </section>
  )
}

function ComoGanharPontos({ pontos }: { pontos: Pontos }) {
  return (
    <section aria-labelledby="titulo-ganhar" className={`papel-creme ${estilos.bloco}`}>
      <h2 id="titulo-ganhar" className={estilos.tituloMenor}>
        Como ganhar pontos
      </h2>
      <ul className={estilos.regras}>
        {pontos.regras.map((regra) => (
          <li key={regra.acao} className={estilos.regra}>
            <span>{regra.acao}</span>
            <strong>+{regra.pontos}</strong>
          </li>
        ))}
      </ul>
      <p className={estilos.nota}>Valores de exemplo, ainda em definição.</p>
    </section>
  )
}

function HistoricoDePontos({ pontos }: { pontos: Pontos }) {
  return (
    <section aria-labelledby="titulo-historico" className={`papel-branco ${estilos.bloco}`}>
      <h2 id="titulo-historico" className={estilos.tituloMenor}>
        Histórico de pontos
      </h2>
      <table className={estilos.tabela}>
        <caption className="so-leitor-de-tela">Pontos ganhos por data</caption>
        <thead>
          <tr>
            <th scope="col">Data</th>
            <th scope="col">O que foi</th>
            <th scope="col" className={estilos.valor}>
              Pontos
            </th>
          </tr>
        </thead>
        <tbody>
          {pontos.historico.map((registro) => (
            <tr key={`${registro.data}-${registro.descricao}`}>
              <td className={estilos.data}>{formatarDataCurta(registro.data)}</td>
              <td>{registro.descricao}</td>
              <td className={estilos.valor}>+{registro.pontos}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={2}>Total</td>
            <td className={estilos.valor}>{pontos.total}</td>
          </tr>
        </tfoot>
      </table>
    </section>
  )
}
