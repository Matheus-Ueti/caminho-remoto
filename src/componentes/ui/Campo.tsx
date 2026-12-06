import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { Icone } from '@/componentes/ui/Icone'
import estilos from './Campo.module.css'

interface PartesComuns {
  id: string
  rotulo: string
  obrigatorio?: boolean
  opcional?: boolean
  /** Rótulo maior, para campos que abrem um bloco (ex.: "Resumo profissional"). */
  rotuloDestacado?: boolean
  ajuda?: ReactNode
  erro?: string
  className?: string
}

function Rotulo({ id, rotulo, obrigatorio, opcional, rotuloDestacado }: PartesComuns) {
  return (
    <label
      htmlFor={id}
      className={[estilos.rotulo, rotuloDestacado && estilos.rotuloDestacado]
        .filter(Boolean)
        .join(' ')}
    >
      {rotulo}
      {obrigatorio && ' *'}
      {opcional && <span className={estilos.opcional}> (opcional)</span>}
    </label>
  )
}

/** Mensagem de ajuda e de erro, ligadas ao campo por `aria-describedby`. */
function Mensagens({ id, ajuda, erro }: PartesComuns) {
  return (
    <>
      {erro && (
        <p id={`${id}-erro`} className={estilos.erro}>
          <Icone nome="alerta" tamanho={16} espessura={2.4} />
          {erro}
        </p>
      )}
      {ajuda && (
        <p id={`${id}-ajuda`} className={estilos.ajuda}>
          {ajuda}
        </p>
      )}
    </>
  )
}

function descricoes({ id, ajuda, erro }: PartesComuns): string | undefined {
  const ids = [erro && `${id}-erro`, ajuda && `${id}-ajuda`].filter(Boolean)
  return ids.length > 0 ? ids.join(' ') : undefined
}

function classesDoCampo(partes: PartesComuns, extra?: string): string {
  return [estilos.campo, partes.erro && estilos.comErro, extra].filter(Boolean).join(' ')
}

type PropriedadesDoTexto = PartesComuns &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'> & {
    /** Campo que não se edita aqui (e-mail do login): borda tracejada e cadeado. */
    somenteLeitura?: boolean
  }

export function CampoDeTexto(propriedades: PropriedadesDoTexto) {
  const {
    id,
    rotulo,
    obrigatorio,
    opcional,
    rotuloDestacado,
    ajuda,
    erro,
    className,
    somenteLeitura,
    ...doCampo
  } = propriedades
  const partes = { id, rotulo, obrigatorio, opcional, rotuloDestacado, ajuda, erro }
  const campo = (
    <input
      id={id}
      className={classesDoCampo(partes)}
      aria-invalid={erro ? true : undefined}
      aria-describedby={descricoes(partes)}
      readOnly={somenteLeitura}
      {...doCampo}
    />
  )
  return (
    <div className={className}>
      <Rotulo {...partes} />
      {somenteLeitura ? (
        <div className={estilos.leitura}>
          {campo}
          <Icone nome="cadeado" tamanho={18} espessura={2.2} className={estilos.cadeado} />
        </div>
      ) : (
        campo
      )}
      <Mensagens {...partes} />
    </div>
  )
}

type PropriedadesDaSelecao = PartesComuns &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'className'> & {
    opcoes: { valor: string; rotulo: string }[]
  }

export function CampoDeSelecao(propriedades: PropriedadesDaSelecao) {
  const {
    id,
    rotulo,
    obrigatorio,
    opcional,
    rotuloDestacado,
    ajuda,
    erro,
    className,
    opcoes,
    ...doCampo
  } = propriedades
  const partes = { id, rotulo, obrigatorio, opcional, rotuloDestacado, ajuda, erro }
  return (
    <div className={className}>
      <Rotulo {...partes} />
      <select
        id={id}
        className={classesDoCampo(partes)}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricoes(partes)}
        {...doCampo}
      >
        {opcoes.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor}>
            {opcao.rotulo}
          </option>
        ))}
      </select>
      <Mensagens {...partes} />
    </div>
  )
}

type PropriedadesDoTextoLongo = PartesComuns &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'className'>

export function CampoDeTextoLongo(propriedades: PropriedadesDoTextoLongo) {
  const { id, rotulo, obrigatorio, opcional, rotuloDestacado, ajuda, erro, className, ...doCampo } =
    propriedades
  const partes = { id, rotulo, obrigatorio, opcional, rotuloDestacado, ajuda, erro }
  return (
    <div className={className}>
      <Rotulo {...partes} />
      <textarea
        id={id}
        className={classesDoCampo(partes, estilos.textoLongo)}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricoes(partes)}
        {...doCampo}
      />
      <Mensagens {...partes} />
    </div>
  )
}
