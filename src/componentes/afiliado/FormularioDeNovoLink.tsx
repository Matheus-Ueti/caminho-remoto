'use client'

import { useActionState } from 'react'
import { gerarLinkPeloFormulario } from '@/acoes/afiliados'
import { Botao } from '@/componentes/ui/Botao'
import { CampoDeSelecao, CampoDeTexto } from '@/componentes/ui/Campo'
import { NOMES_DAS_ORIGENS, ORIGENS } from '@/configuracao/afiliados'
import { FORMULARIO_VAZIO } from '@/tipos/formulario'
import estilos from './Painel.module.css'

interface Propriedades {
  cursos: { slug: string; titulo: string }[]
}

/** Gera um link curto: o curso, onde ele vai ser divulgado e, se quiser, o Short em que ele aparece. */
export function FormularioDeNovoLink({ cursos }: Propriedades) {
  const [estado, enviar, enviando] = useActionState(gerarLinkPeloFormulario, FORMULARIO_VAZIO)
  const origemEscolhida = estado.valores.origem ?? 'youtube_shorts'

  return (
    <form action={enviar} noValidate className={estilos.formulario}>
      <CampoDeSelecao
        id="link-curso"
        name="curso"
        rotulo="Curso"
        obrigatorio
        defaultValue={estado.valores.curso ?? ''}
        erro={estado.erros.curso}
        opcoes={[
          { valor: '', rotulo: 'Escolha o curso' },
          ...cursos.map((curso) => ({ valor: curso.slug, rotulo: curso.titulo })),
        ]}
      />
      <fieldset className={estilos.grupo}>
        <legend className={estilos.legenda}>Onde você vai divulgar *</legend>
        <div className={estilos.origens}>
          {ORIGENS.map((origem) => (
            <label key={origem} className={estilos.origem}>
              <input
                type="radio"
                name="origem"
                value={origem}
                defaultChecked={origem === origemEscolhida}
              />
              {NOMES_DAS_ORIGENS[origem]}
            </label>
          ))}
        </div>
        {estado.erros.origem && <p className={estilos.erro}>{estado.erros.origem}</p>}
      </fieldset>
      <CampoDeTexto
        id="link-video"
        name="video"
        rotulo="Código do Short"
        opcional
        placeholder="Ex.: a1B2c3D4e5F"
        defaultValue={estado.valores.video ?? ''}
        erro={estado.erros.video}
        ajuda="É o que vem depois de /shorts/ no endereço do vídeo. Ajuda a saber de qual vídeo veio cada clique."
      />
      <div>
        <Botao type="submit" tamanho="grande" disabled={enviando}>
          {enviando ? 'Gerando…' : 'Gerar link'}
        </Botao>
      </div>
    </form>
  )
}
