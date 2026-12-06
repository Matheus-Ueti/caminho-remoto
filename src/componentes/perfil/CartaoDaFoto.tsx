'use client'

import { type ChangeEvent, useRef, useState } from 'react'
import { FotoDoAluno } from '@/componentes/area-do-aluno/FotoDoAluno'
import { temFoto, useFotoDePerfil } from '@/componentes/area-do-aluno/ProvedorDaFotoDePerfil'
import { Botao } from '@/componentes/ui/Botao'
import { Fita } from '@/componentes/ui/Fita'
import { Icone } from '@/componentes/ui/Icone'
import { ErroDaFoto } from '@/servicos/fotoDePerfil'
import { conferirArquivoDeFoto, TIPOS_DE_FOTO_ACEITOS } from '@/utilitarios/foto'
import estilos from './Perfil.module.css'

type Andamento =
  | { situacao: 'parado' | 'enviando' | 'removendo' }
  | { situacao: 'feito' | 'erro'; mensagem: string }

const ERRO_INESPERADO = 'Não conseguimos mudar sua foto agora. Tente de novo daqui a pouco.'
const FORMATOS_ACEITOS = TIPOS_DE_FOTO_ACEITOS.join(',')

function mensagemDoErro(erro: unknown): string {
  return erro instanceof ErroDaFoto ? erro.message : ERRO_INESPERADO
}

/** Foto de perfil, guardada no banco da API: enviar do aparelho, tirar com a câmera, trocar ou remover. */
export function CartaoDaFoto() {
  const { foto, trocarFoto, removerFoto } = useFotoDePerfil()
  const escolhaDoArquivo = useRef<HTMLInputElement>(null)
  const escolhaPelaCamera = useRef<HTMLInputElement>(null)
  const [andamento, setAndamento] = useState<Andamento>({ situacao: 'parado' })
  const comFoto = temFoto(foto)
  const ocupado =
    foto.situacao === 'carregando' ||
    andamento.situacao === 'enviando' ||
    andamento.situacao === 'removendo'

  async function aoEscolher(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0]
    // Limpa a escolha, para a mesma foto poder ser escolhida de novo depois de um erro.
    evento.target.value = ''
    if (!arquivo) return
    const problema = conferirArquivoDeFoto(arquivo)
    if (problema) {
      setAndamento({ situacao: 'erro', mensagem: problema })
      return
    }
    setAndamento({ situacao: 'enviando' })
    try {
      await trocarFoto(arquivo)
      setAndamento({ situacao: 'feito', mensagem: 'Foto guardada.' })
    } catch (erro) {
      setAndamento({ situacao: 'erro', mensagem: mensagemDoErro(erro) })
    }
  }

  async function aoRemover() {
    setAndamento({ situacao: 'removendo' })
    try {
      await removerFoto()
      setAndamento({ situacao: 'feito', mensagem: 'Foto removida.' })
    } catch (erro) {
      setAndamento({ situacao: 'erro', mensagem: mensagemDoErro(erro) })
    }
  }

  return (
    <section aria-labelledby="titulo-foto" className={estilos.foto}>
      <Fita tipo={1} largura={116} rotacao={-2} />
      <div className={`papel-branco entrada atraso-1 ${estilos.cartaoDaFoto}`}>
        <div className={estilos.avatar}>
          <FotoDoAluno tamanho={132} descrever />
          {!comFoto && (
            <span className={estilos.mais} aria-hidden="true">
              <Icone nome="mais" tamanho={18} espessura={2.4} />
            </span>
          )}
        </div>
        <div className={estilos.textoDaFoto}>
          <h2 id="titulo-foto" className={estilos.titulo}>
            Foto de perfil
          </h2>
          <p className={estilos.apoio}>
            Use uma foto do rosto, com boa luz e fundo simples. JPG ou PNG, até 5 MB.
          </p>
          <div className={estilos.botoes}>
            <Botao
              tamanho="medio"
              icone="enviar"
              disabled={ocupado}
              onClick={() => escolhaDoArquivo.current?.click()}
            >
              {andamento.situacao === 'enviando'
                ? 'Enviando a foto…'
                : comFoto
                  ? 'Trocar foto'
                  : 'Enviar foto'}
            </Botao>
            <Botao
              variante="secundario"
              tamanho="medio"
              icone="camera"
              disabled={ocupado}
              onClick={() => escolhaPelaCamera.current?.click()}
            >
              Usar a câmera
            </Botao>
            {comFoto && (
              <Botao
                variante="textoPerigoso"
                tamanho="medio"
                icone="lixeira"
                disabled={ocupado}
                onClick={aoRemover}
              >
                {andamento.situacao === 'removendo' ? 'Removendo…' : 'Remover foto'}
              </Botao>
            )}
          </div>
          {/* Escondidos: os botões acima abrem a escolha. No celular, "capture" abre a câmera da frente;
              no computador, abre a mesma escolha de arquivo. */}
          <input
            ref={escolhaDoArquivo}
            type="file"
            accept={FORMATOS_ACEITOS}
            hidden
            onChange={aoEscolher}
          />
          <input
            ref={escolhaPelaCamera}
            type="file"
            accept={FORMATOS_ACEITOS}
            capture="user"
            hidden
            onChange={aoEscolher}
          />
          <p role="status" className={estilos.mensagemDaFoto}>
            {andamento.situacao === 'feito' ? andamento.mensagem : ''}
          </p>
          <p role="alert" className={estilos.erroDaFoto}>
            {andamento.situacao === 'erro' ? andamento.mensagem : ''}
          </p>
        </div>
        {foto.situacao === 'erro' && (
          <p className={estilos.faltaAFoto}>
            Não conseguimos carregar sua foto agora. Tente de novo daqui a pouco.
          </p>
        )}
        {foto.situacao === 'pronta' && !comFoto && (
          <p className={estilos.faltaAFoto}>
            <strong>Falta só a foto</strong> para completar seu perfil.
          </p>
        )}
      </div>
    </section>
  )
}
