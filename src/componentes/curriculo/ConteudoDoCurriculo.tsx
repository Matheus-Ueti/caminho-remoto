'use client'

import { type FormEvent, useState } from 'react'
import { AreaComMenuLateral } from '@/componentes/area-do-aluno/AreaComMenuLateral'
import { AvisoDaAreaDoAluno } from '@/componentes/area-do-aluno/AvisoDaAreaDoAluno'
import { ComDados } from '@/componentes/area-do-aluno/ComDados'
import { useCarregamento } from '@/componentes/area-do-aluno/useCarregamento'
import { ArquivoDoCurriculo } from '@/componentes/curriculo/ArquivoDoCurriculo'
import { PreviaDoCurriculo } from '@/componentes/curriculo/PreviaDoCurriculo'
import { useSessao } from '@/componentes/sessao/ProvedorDaSessao'
import { Botao } from '@/componentes/ui/Botao'
import { BotaoEmBreve } from '@/componentes/ui/BotaoEmBreve'
import { CampoDeTexto, CampoDeTextoLongo } from '@/componentes/ui/Campo'
import { Fita } from '@/componentes/ui/Fita'
import { Icone } from '@/componentes/ui/Icone'
import { Selo } from '@/componentes/ui/Selo'
import { CabecalhoDePagina } from '@/componentes/ui/Titulos'
import { NOME_DO_SITE } from '@/configuracao/site'
import { buscarResumoDoAluno } from '@/servicos/aluno'
import {
  buscarCurriculo,
  buscarCursosDoCurriculo,
  salvarCurriculo,
  TAMANHO_MAXIMO_DO_RESUMO,
} from '@/servicos/curriculo'
import { buscarPerfil } from '@/servicos/perfil'
import type { Curriculo, CursoDoCurriculo } from '@/tipos/curriculo'
import { normalizar } from '@/utilitarios/texto'
import estilos from './Curriculo.module.css'

async function carregarCurriculo() {
  const [curriculo, cursos, resumo, perfil] = await Promise.all([
    buscarCurriculo(),
    buscarCursosDoCurriculo(),
    buscarResumoDoAluno(),
    buscarPerfil(),
  ])
  return { curriculo, cursos, competencias: resumo.competenciasComprovadas, perfil }
}

// DECISÃO EM ABERTO: os formulários de adicionar e editar experiência, formação e idioma ainda não foram desenhados.
const MOTIVO_DOS_FORMULARIOS = 'Adicionar e editar ainda não está disponível nesta versão.'

/** Currículo: arquivo enviado, currículo montado na plataforma e a prévia do PDF. */
export function ConteudoDoCurriculo() {
  const carregamento = useCarregamento(carregarCurriculo)

  return (
    <AreaComMenuLateral>
      <CabecalhoDePagina
        anotacao="tenha sempre à mão"
        titulo="Currículo"
        texto="Envie seu arquivo ou monte o currículo aqui mesmo. Seus certificados entram sozinhos."
      />
      <div className={estilos.aviso}>
        <Fita tipo={2} largura={96} rotacao={-8} topo={2} esquerda={28} />
        <div className={`papel-areia entrada atraso-1 ${estilos.cartaoDoAviso}`}>
          <Icone nome="info" tamanho={24} espessura={2.2} />
          <p className={estilos.textoDoAviso}>
            <strong>A candidatura acontece no site de cada vaga.</strong> Lá você envia este
            currículo. O {NOME_DO_SITE} não manda seu currículo para nenhuma empresa.
          </p>
        </div>
      </div>
      <AvisoDaAreaDoAluno />
      <ComDados carregamento={carregamento}>
        {(dados) => (
          <>
            <ArquivoDoCurriculo arquivo={dados.curriculo.arquivo} />
            <MontadorDeCurriculo
              inicial={dados.curriculo}
              cursos={dados.cursos}
              competencias={dados.competencias}
              contatoDoPerfil={{
                cidade: dados.perfil.endereco.cidade,
                estado: dados.perfil.endereco.estado,
                telefone: dados.perfil.dados.telefone,
              }}
            />
          </>
        )}
      </ComDados>
    </AreaComMenuLateral>
  )
}

interface PropriedadesDoMontador {
  inicial: Curriculo
  cursos: CursoDoCurriculo[]
  competencias: string[]
  contatoDoPerfil: { cidade: string; estado: string; telefone: string }
}

function MontadorDeCurriculo({
  inicial,
  cursos,
  competencias,
  contatoDoPerfil,
}: PropriedadesDoMontador) {
  const { sessao } = useSessao()
  const usuario = sessao.situacao === 'logado' ? sessao.usuario : undefined
  const [curriculo, setCurriculo] = useState<Curriculo>(inicial)
  const [novaHabilidade, setNovaHabilidade] = useState('')
  const [erroDaHabilidade, setErroDaHabilidade] = useState('')
  const [status, setStatus] = useState('')

  function mudar(mudanca: Partial<Curriculo>) {
    setCurriculo((anterior) => ({ ...anterior, ...mudanca }))
    setStatus('')
  }

  function adicionarHabilidade() {
    const habilidade = novaHabilidade.trim()
    if (!habilidade) {
      setErroDaHabilidade('Digite a habilidade antes de adicionar.')
      return
    }
    const todas = [...competencias, ...curriculo.habilidades].map(normalizar)
    if (todas.includes(normalizar(habilidade))) {
      setErroDaHabilidade('Essa habilidade já está na lista.')
      return
    }
    mudar({ habilidades: [...curriculo.habilidades, habilidade] })
    setNovaHabilidade('')
    setErroDaHabilidade('')
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    await salvarCurriculo(curriculo)
    setStatus('Currículo conferido. Como é um exemplo, nada fica guardado por enquanto.')
  }

  const nome = usuario && !usuario.nome.includes('@') ? usuario.nome : 'Seu nome'
  const local = [contatoDoPerfil.cidade, contatoDoPerfil.estado].filter(Boolean).join(', ')
  const contato = [local, contatoDoPerfil.telefone, usuario?.email].filter(Boolean).join(' · ')

  return (
    <>
      <section aria-labelledby="titulo-montar" className={`papel-branco ${estilos.secao}`}>
        <h2 id="titulo-montar" className={estilos.titulo}>
          Monte seu currículo aqui
        </h2>
        <p className={estilos.apoio}>Preencha uma vez e use sempre que precisar.</p>
        <form onSubmit={salvar} noValidate>
          <CampoDeTextoLongo
            id="curriculo-resumo"
            rotulo="Resumo profissional"
            rotuloDestacado
            rows={4}
            maxLength={TAMANHO_MAXIMO_DO_RESUMO}
            value={curriculo.resumo}
            onChange={(evento) => mudar({ resumo: evento.target.value })}
          />
          <p className={estilos.contador} aria-live="polite">
            {curriculo.resumo.length} de {TAMANHO_MAXIMO_DO_RESUMO} caracteres
          </p>

          <div className={estilos.bloco}>
            <h3 className={estilos.tituloDoBloco}>Experiências</h3>
            <ul className={estilos.lista}>
              {curriculo.experiencias.map((experiencia) => (
                <li key={experiencia.id} className={estilos.item}>
                  <div>
                    <p className={estilos.tituloDoItem}>{experiencia.cargo}</p>
                    <p className={estilos.detalheDoItem}>
                      {experiencia.empresa} · {experiencia.modalidade} · {experiencia.periodo}
                    </p>
                    <p className={estilos.descricaoDoItem}>{experiencia.descricao}</p>
                  </div>
                  <div className={estilos.acoesDoItem}>
                    <button
                      type="button"
                      className={`${estilos.botaoRedondo} ${estilos.remover}`}
                      aria-label={`Remover experiência: ${experiencia.cargo}`}
                      onClick={() =>
                        mudar({
                          experiencias: curriculo.experiencias.filter(
                            (item) => item.id !== experiencia.id,
                          ),
                        })
                      }
                    >
                      <Icone nome="lixeira" tamanho={18} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className={estilos.adicionar}>
              <BotaoEmBreve variante="tracejado" icone="mais" motivo={MOTIVO_DOS_FORMULARIOS}>
                Adicionar experiência
              </BotaoEmBreve>
            </div>
          </div>

          <div className={estilos.bloco}>
            <h3 className={estilos.tituloDoBloco}>Formação</h3>
            <ul className={estilos.lista}>
              {curriculo.formacoes.map((formacao) => (
                <li key={formacao.id} className={estilos.item}>
                  <div>
                    <p className={estilos.tituloDoItem}>{formacao.titulo}</p>
                    <p className={estilos.detalheDoItem}>
                      {formacao.instituicao} · concluído em {formacao.conclusao}
                    </p>
                  </div>
                </li>
              ))}
              {cursos.map((curso) => (
                <li key={curso.codigoDoCertificado} className={estilos.cursoDaPlataforma}>
                  <Selo cor="salvia" tamanho={40} />
                  <div className={estilos.textoDoCursoDaPlataforma}>
                    <p className={estilos.tituloDoItem}>{curso.titulo}</p>
                    <p className={estilos.detalheVerde}>
                      {NOME_DO_SITE} · {curso.duracaoEmHoras} horas · certificado{' '}
                      {curso.codigoDoCertificado}
                    </p>
                  </div>
                  <span className={estilos.entrouSozinho}>Entrou sozinho</span>
                </li>
              ))}
            </ul>
            <div className={estilos.adicionar}>
              <BotaoEmBreve variante="tracejado" icone="mais" motivo={MOTIVO_DOS_FORMULARIOS}>
                Adicionar formação
              </BotaoEmBreve>
            </div>
          </div>

          <div className={estilos.bloco}>
            <h3 className={estilos.tituloDoBloco}>Habilidades</h3>
            <p className={estilos.apoioDoBloco}>
              As marcadas com ✓ foram comprovadas por um certificado.
            </p>
            <ul className={estilos.habilidades}>
              {competencias.map((competencia) => (
                <li key={competencia} className={estilos.comprovada}>
                  <Icone nome="check" tamanho={14} espessura={3} />
                  {competencia}
                  <span className="so-leitor-de-tela">(comprovada por certificado)</span>
                </li>
              ))}
              {curriculo.habilidades.map((habilidade) => (
                <li key={habilidade} className={estilos.propria}>
                  {habilidade}
                </li>
              ))}
            </ul>
            <div className={estilos.novaHabilidade}>
              <label htmlFor="nova-habilidade" className="so-leitor-de-tela">
                Nova habilidade
              </label>
              <input
                id="nova-habilidade"
                type="text"
                placeholder="Ex.: Excel avançado"
                className={estilos.campoDaHabilidade}
                value={novaHabilidade}
                aria-describedby="erro-da-habilidade"
                onChange={(evento) => {
                  setNovaHabilidade(evento.target.value)
                  setErroDaHabilidade('')
                }}
                onKeyDown={(evento) => {
                  if (evento.key === 'Enter') {
                    evento.preventDefault()
                    adicionarHabilidade()
                  }
                }}
              />
              <Botao variante="secundario" onClick={adicionarHabilidade}>
                Adicionar
              </Botao>
              <p id="erro-da-habilidade" role="status" className={estilos.erroDaHabilidade}>
                {erroDaHabilidade}
              </p>
            </div>
          </div>

          <div className={`${estilos.bloco} ${estilos.duasColunas}`}>
            <div>
              <h3 className={estilos.tituloDoBloco}>Idiomas</h3>
              <ul className={estilos.lista}>
                {curriculo.idiomas.map((idioma) => (
                  <li key={idioma.idioma} className={estilos.idioma}>
                    <span className={estilos.nomeDoIdioma}>{idioma.idioma}</span>
                    <span className={estilos.nivelDoIdioma}>{idioma.nivel}</span>
                  </li>
                ))}
              </ul>
              <div className={estilos.adicionar}>
                <BotaoEmBreve variante="tracejado" icone="mais" motivo={MOTIVO_DOS_FORMULARIOS}>
                  Adicionar idioma
                </BotaoEmBreve>
              </div>
            </div>
            <CampoDeTexto
              id="curriculo-linkedin"
              rotulo="LinkedIn"
              rotuloDestacado
              opcional
              type="url"
              placeholder="linkedin.com/in/seu-nome"
              value={curriculo.linkedin}
              onChange={(evento) => mudar({ linkedin: evento.target.value })}
            />
          </div>

          <div className={estilos.pe}>
            {/* DECISÃO EM ABERTO: "Baixar currículo em PDF" entra no MVP? */}
            <BotaoEmBreve
              tamanho="medio"
              icone="baixar"
              motivo="Baixar em PDF ainda não está disponível."
            >
              Baixar em PDF
            </BotaoEmBreve>
            <Botao type="submit" tamanho="medio">
              Salvar currículo
            </Botao>
            <p role="status" className={estilos.status}>
              {status}
            </p>
          </div>
        </form>
      </section>

      <PreviaDoCurriculo
        nome={nome}
        contato={contato}
        curriculo={curriculo}
        cursos={cursos}
        competencias={competencias}
      />
    </>
  )
}
