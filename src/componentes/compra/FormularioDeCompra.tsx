'use client'

import { useActionState } from 'react'
import { useSessao } from '@/componentes/sessao/ProvedorDaSessao'
import { Botao } from '@/componentes/ui/Botao'
import { CampoDeTexto } from '@/componentes/ui/Campo'
import { FORMAS_DE_PAGAMENTO, type FormaDePagamento } from '@/configuracao/compras'
import { type EstadoDoFormulario, FORMULARIO_VAZIO } from '@/tipos/formulario'
import estilos from './FormularioDeCompra.module.css'

interface Propriedades {
  /** Ação do servidor, já ligada ao curso. */
  acao: (estado: EstadoDoFormulario, formulario: FormData) => Promise<EstadoDoFormulario>
}

/**
 * Compra de demonstração: nome, e-mail e a forma de pagamento só como escolha.
 * Nenhum dado de cartão é pedido, porque alguém poderia digitar dados reais.
 */
export function FormularioDeCompra({ acao }: Propriedades) {
  const [estado, enviar, enviando] = useActionState(acao, FORMULARIO_VAZIO)
  const { sessao } = useSessao()
  const usuario = sessao.situacao === 'logado' ? sessao.usuario : undefined
  // Quem está logado já chega com nome e e-mail preenchidos. A chave refaz os campos quando o login responde.
  const chave = usuario?.id ?? 'visitante'
  const pagamentoEscolhido = (estado.valores.pagamento as FormaDePagamento | undefined) ?? 'pix'

  return (
    <form action={enviar} noValidate className={estilos.formulario}>
      <CampoDeTexto
        key={`nome-${chave}`}
        id="compra-nome"
        name="nome"
        rotulo="Nome"
        obrigatorio
        autoComplete="name"
        defaultValue={estado.valores.nome ?? usuario?.nome ?? ''}
        erro={estado.erros.nome}
      />
      <CampoDeTexto
        key={`email-${chave}`}
        id="compra-email"
        name="email"
        type="email"
        rotulo="E-mail"
        obrigatorio
        autoComplete="email"
        inputMode="email"
        defaultValue={estado.valores.email ?? usuario?.email ?? ''}
        erro={estado.erros.email}
      />
      <fieldset className={estilos.grupo} aria-describedby="ajuda-pagamento">
        <legend className={estilos.legenda}>Forma de pagamento *</legend>
        <div className={estilos.opcoes}>
          {(Object.keys(FORMAS_DE_PAGAMENTO) as FormaDePagamento[]).map((forma) => (
            <label key={forma} className={estilos.opcao}>
              <input
                type="radio"
                name="pagamento"
                value={forma}
                defaultChecked={forma === pagamentoEscolhido}
              />
              {FORMAS_DE_PAGAMENTO[forma]}
            </label>
          ))}
        </div>
        {estado.erros.pagamento && <p className={estilos.erro}>{estado.erros.pagamento}</p>}
        <p id="ajuda-pagamento" className={estilos.ajuda}>
          É só uma escolha para a demonstração: nenhum dado de cartão é pedido e nada é cobrado.
        </p>
      </fieldset>
      <Botao type="submit" tamanho="grande" larguraTotal disabled={enviando}>
        {enviando ? 'Confirmando…' : 'Confirmar compra de demonstração'}
      </Botao>
    </form>
  )
}
