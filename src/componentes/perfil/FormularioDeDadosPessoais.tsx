'use client'

import { type FormEvent, useState } from 'react'
import { Botao } from '@/componentes/ui/Botao'
import { CampoDeSelecao, CampoDeTexto } from '@/componentes/ui/Campo'
import { ENDERECO_DA_CONTA_DE_LOGIN } from '@/configuracao/api'
import { salvarDadosPessoais } from '@/servicos/perfil'
import type { DadosPessoais, Escolaridade } from '@/tipos/perfil'
import type { UsuarioLogado } from '@/tipos/usuario'
import { primeiroNome } from '@/utilitarios/texto'
import { conferirData, conferirNome, conferirTelefone, temErro } from '@/utilitarios/validacao'
import estilos from './Perfil.module.css'

const ESCOLARIDADES: { valor: Escolaridade; rotulo: string }[] = [
  { valor: 'fundamental', rotulo: 'Ensino fundamental' },
  { valor: 'medio-cursando', rotulo: 'Ensino médio (cursando)' },
  { valor: 'medio-completo', rotulo: 'Ensino médio completo' },
  { valor: 'tecnico', rotulo: 'Curso técnico' },
  { valor: 'superior-cursando', rotulo: 'Ensino superior (cursando)' },
  { valor: 'superior-completo', rotulo: 'Ensino superior completo' },
]

type Erros = Partial<Record<keyof DadosPessoais, string>>

interface Propriedades {
  dados: DadosPessoais
  usuario: UsuarioLogado
}

/** Dados pessoais. O nome e o e-mail vêm do login; o resto é de exemplo e ainda não é guardado. */
export function FormularioDeDadosPessoais({ dados, usuario }: Propriedades) {
  const nomeDoLogin = usuario.nome.includes('@') ? '' : usuario.nome
  const [valores, setValores] = useState<DadosPessoais>({
    ...dados,
    nomeCompleto: nomeDoLogin,
    apelido: nomeDoLogin ? primeiroNome(nomeDoLogin) : '',
  })
  const [erros, setErros] = useState<Erros>({})
  const [status, setStatus] = useState('')

  function mudar(campo: keyof DadosPessoais, valor: string) {
    setValores((anteriores) => ({ ...anteriores, [campo]: valor }))
    setErros((anteriores) => ({ ...anteriores, [campo]: undefined }))
    setStatus('')
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const novosErros: Erros = {
      nomeCompleto: conferirNome(valores.nomeCompleto),
      telefone: conferirTelefone(valores.telefone),
      nascimento: conferirData(valores.nascimento),
    }
    setErros(novosErros)
    if (temErro(novosErros)) {
      const primeiro = Object.entries(novosErros).find(([, erro]) => erro)?.[0]
      if (primeiro) document.getElementById(`perfil-${primeiro}`)?.focus()
      return
    }
    await salvarDadosPessoais(valores)
    setStatus('Dados conferidos. Como é um exemplo, nada fica guardado por enquanto.')
  }

  return (
    <section
      aria-labelledby="titulo-dados"
      className={`papel-branco entrada atraso-2 ${estilos.secao}`}
    >
      <h2 id="titulo-dados" className={estilos.titulo}>
        Dados pessoais
      </h2>
      <p className={estilos.apoio}>Campos com * são obrigatórios.</p>
      <form onSubmit={salvar} noValidate>
        <div className={estilos.grade}>
          <CampoDeTexto
            id="perfil-nomeCompleto"
            rotulo="Nome completo"
            obrigatorio
            autoComplete="name"
            value={valores.nomeCompleto}
            onChange={(evento) => mudar('nomeCompleto', evento.target.value)}
            erro={erros.nomeCompleto}
          />
          <CampoDeTexto
            id="perfil-apelido"
            rotulo="Como prefere ser chamado(a)"
            autoComplete="nickname"
            value={valores.apelido}
            onChange={(evento) => mudar('apelido', evento.target.value)}
          />
          <CampoDeTexto
            id="perfil-nascimento"
            rotulo="Data de nascimento"
            inputMode="numeric"
            autoComplete="bday"
            placeholder="dd/mm/aaaa"
            value={valores.nascimento}
            onChange={(evento) => mudar('nascimento', evento.target.value)}
            erro={erros.nascimento}
          />
          <CampoDeTexto
            id="perfil-telefone"
            rotulo="Telefone / WhatsApp"
            obrigatorio
            type="tel"
            autoComplete="tel"
            value={valores.telefone}
            onChange={(evento) => mudar('telefone', evento.target.value)}
            erro={erros.telefone}
          />
          <CampoDeTexto
            id="perfil-email"
            rotulo="E-mail"
            type="email"
            somenteLeitura
            value={usuario.email}
            ajuda={
              <>
                Vem do seu login. Para trocar, use a{' '}
                <a href={ENDERECO_DA_CONTA_DE_LOGIN} target="_blank" rel="noopener noreferrer">
                  conta de login
                </a>
                .
              </>
            }
          />
          <CampoDeSelecao
            id="perfil-escolaridade"
            rotulo="Escolaridade"
            value={valores.escolaridade}
            onChange={(evento) => mudar('escolaridade', evento.target.value)}
            opcoes={[{ valor: '', rotulo: 'Escolha uma opção' }, ...ESCOLARIDADES]}
          />
        </div>
        <div className={estilos.pe}>
          <p role="status" className={estilos.status}>
            {status}
          </p>
          <Botao type="submit" tamanho="medio">
            Salvar dados pessoais
          </Botao>
        </div>
      </form>
    </section>
  )
}
