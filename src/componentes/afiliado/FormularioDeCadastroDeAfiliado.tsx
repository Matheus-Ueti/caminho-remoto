'use client'

import { useActionState } from 'react'
import { cadastrarAfiliadoPeloFormulario } from '@/acoes/afiliados'
import { useSessao } from '@/componentes/sessao/ProvedorDaSessao'
import { Botao } from '@/componentes/ui/Botao'
import { CampoDeTexto } from '@/componentes/ui/Campo'
import { FORMULARIO_VAZIO } from '@/tipos/formulario'
import estilos from './Painel.module.css'

/** Cadastro de afiliado: nome e e-mail. Quem está logado já chega com os dois preenchidos. */
export function FormularioDeCadastroDeAfiliado() {
  const [estado, enviar, enviando] = useActionState(
    cadastrarAfiliadoPeloFormulario,
    FORMULARIO_VAZIO,
  )
  const { sessao } = useSessao()
  const usuario = sessao.situacao === 'logado' ? sessao.usuario : undefined
  const nomeDoLogin = usuario && !usuario.nome.includes('@') ? usuario.nome : ''
  const chave = usuario?.id ?? 'visitante'

  return (
    <form action={enviar} noValidate className={estilos.formulario}>
      <CampoDeTexto
        key={`nome-${chave}`}
        id="afiliado-nome"
        name="nome"
        rotulo="Nome"
        obrigatorio
        autoComplete="name"
        defaultValue={estado.valores.nome ?? nomeDoLogin}
        erro={estado.erros.nome}
      />
      <CampoDeTexto
        key={`email-${chave}`}
        id="afiliado-email"
        name="email"
        type="email"
        rotulo="E-mail"
        obrigatorio
        autoComplete="email"
        inputMode="email"
        defaultValue={estado.valores.email ?? usuario?.email ?? ''}
        erro={estado.erros.email}
      />
      {/* DECISÃO EM ABERTO: afiliado reconhecido pelo login em vez do cookie (depende de mudança na API). */}
      <p className={estilos.nota}>
        Por enquanto, você fica reconhecido como afiliado neste navegador. Se limpar os dados do
        navegador, perde o acesso ao painel.
      </p>
      <div>
        <Botao type="submit" tamanho="grande" disabled={enviando}>
          {enviando ? 'Cadastrando…' : 'Quero ser afiliado'}
        </Botao>
      </div>
    </form>
  )
}
