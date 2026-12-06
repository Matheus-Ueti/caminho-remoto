'use client'

import { type FormEvent, useState } from 'react'
import { Botao } from '@/componentes/ui/Botao'
import { CampoDeSelecao, CampoDeTexto } from '@/componentes/ui/Campo'
import { SIGLAS_DOS_ESTADOS } from '@/configuracao/estados'
import { buscarEnderecoPorCep, salvarEndereco } from '@/servicos/perfil'
import type { Endereco } from '@/tipos/perfil'
import { conferirCep, conferirObrigatorio, temErro } from '@/utilitarios/validacao'
import estilos from './Perfil.module.css'

// Busca de CEP dos Correios, para quem não sabe o próprio CEP.
const BUSCA_DE_CEP_DOS_CORREIOS = 'https://buscacepinter.correios.com.br/app/endereco/index.php'

type Erros = Partial<Record<keyof Endereco, string>>

/** Endereço com CEP. Ainda não é guardado: a API não tem onde salvar. */
export function FormularioDeEndereco({ endereco }: { endereco: Endereco }) {
  const [valores, setValores] = useState<Endereco>(endereco)
  const [erros, setErros] = useState<Erros>({})
  const [avisoDoCep, setAvisoDoCep] = useState('')
  const [buscandoCep, setBuscandoCep] = useState(false)
  const [status, setStatus] = useState('')

  function mudar(campo: keyof Endereco, valor: string) {
    setValores((anteriores) => ({ ...anteriores, [campo]: valor }))
    setErros((anteriores) => ({ ...anteriores, [campo]: undefined }))
    setStatus('')
  }

  async function buscarCep() {
    const erro = conferirCep(valores.cep)
    if (erro) {
      setErros((anteriores) => ({ ...anteriores, cep: erro }))
      return
    }
    setBuscandoCep(true)
    const encontrado = await buscarEnderecoPorCep(valores.cep)
    setBuscandoCep(false)
    if (encontrado) {
      setValores((anteriores) => ({ ...anteriores, ...encontrado }))
      setAvisoDoCep('Endereço preenchido. Confira o número e o complemento.')
    } else {
      setAvisoDoCep(
        'A busca automática de CEP ainda não está disponível. Preencha o endereço abaixo.',
      )
    }
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const novosErros: Erros = {
      cep: conferirCep(valores.cep),
      rua: conferirObrigatorio(valores.rua, 'Digite a rua ou avenida.'),
      numero: conferirObrigatorio(valores.numero, 'Digite o número. Se não tiver, escreva "s/n".'),
      bairro: conferirObrigatorio(valores.bairro, 'Digite o bairro.'),
      cidade: conferirObrigatorio(valores.cidade, 'Digite a cidade.'),
      estado: conferirObrigatorio(valores.estado, 'Escolha o estado.'),
    }
    setErros(novosErros)
    if (temErro(novosErros)) {
      const primeiro = Object.entries(novosErros).find(([, erro]) => erro)?.[0]
      if (primeiro) document.getElementById(`endereco-${primeiro}`)?.focus()
      return
    }
    await salvarEndereco(valores)
    setStatus('Endereço conferido. Como é um exemplo, nada fica guardado por enquanto.')
  }

  const campo = (nome: keyof Endereco) => ({
    id: `endereco-${nome}`,
    value: valores[nome],
    onChange: (evento: { target: { value: string } }) => mudar(nome, evento.target.value),
    erro: erros[nome],
  })

  return (
    <section aria-labelledby="titulo-endereco" className={`papel-branco ${estilos.secao}`}>
      <h2 id="titulo-endereco" className={estilos.titulo}>
        Endereço
      </h2>
      <p className={estilos.apoio}>Digite o CEP e a gente preenche o resto para você.</p>
      <form onSubmit={salvar} noValidate>
        <div className={estilos.linhaDoCep}>
          <CampoDeTexto
            {...campo('cep')}
            rotulo="CEP"
            obrigatorio
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="00000-000"
            className={estilos.campoDoCep}
          />
          <Botao variante="secundario" tamanho="medio" onClick={buscarCep} disabled={buscandoCep}>
            {buscandoCep ? 'Buscando…' : 'Buscar CEP'}
          </Botao>
          <a
            href={BUSCA_DE_CEP_DOS_CORREIOS}
            target="_blank"
            rel="noopener noreferrer"
            className={estilos.naoSeiOCep}
          >
            Não sei meu CEP
          </a>
          <p role="status" className={estilos.avisoDoCep}>
            {avisoDoCep}
          </p>
        </div>
        <div className={estilos.linhaDeCampos}>
          <CampoDeTexto
            {...campo('rua')}
            rotulo="Rua ou avenida"
            obrigatorio
            autoComplete="address-line1"
            className={estilos.campoLargo}
          />
          <CampoDeTexto
            {...campo('numero')}
            rotulo="Número"
            obrigatorio
            inputMode="numeric"
            className={estilos.campoCurto}
          />
          <CampoDeTexto
            {...campo('complemento')}
            rotulo="Complemento"
            opcional
            autoComplete="address-line2"
            className={estilos.campoMedio}
          />
          <CampoDeTexto
            {...campo('bairro')}
            rotulo="Bairro"
            obrigatorio
            className={estilos.campoMedio}
          />
          <CampoDeTexto
            {...campo('cidade')}
            rotulo="Cidade"
            obrigatorio
            autoComplete="address-level2"
            className={estilos.campoMedio}
          />
          <CampoDeSelecao
            {...campo('estado')}
            rotulo="Estado"
            obrigatorio
            autoComplete="address-level1"
            opcoes={[
              { valor: '', rotulo: 'UF' },
              ...SIGLAS_DOS_ESTADOS.map((sigla) => ({ valor: sigla, rotulo: sigla })),
            ]}
            className={estilos.campoCurto}
          />
        </div>
        <div className={estilos.pe}>
          <p role="status" className={estilos.status}>
            {status}
          </p>
          <Botao type="submit" tamanho="medio">
            Salvar endereço
          </Botao>
        </div>
      </form>
    </section>
  )
}
