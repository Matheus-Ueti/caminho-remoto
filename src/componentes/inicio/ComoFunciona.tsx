import Image from 'next/image'
import type { CSSProperties } from 'react'
import { estiloDaMontagem } from '@/componentes/ui/estiloDaMontagem'
import { Fita } from '@/componentes/ui/Fita'
import { TituloDeSecao } from '@/componentes/ui/Titulos'
import { FREQUENCIA_DAS_VAGAS } from '@/configuracao/site'
import estilos from './ComoFunciona.module.css'
import secao from './Secao.module.css'

const PASSOS = [
  {
    papel: 'papel-creme',
    icone: 'icone-vaga',
    corDoRotulo: '#5e4d36',
    corDoTexto: '#474d53',
    fita: { tipo: 1, largura: 118, rotacao: -3 },
    titulo: 'Veja vagas remotas',
    texto: `Vagas home office do Brasil todo, atualizadas ${FREQUENCIA_DAS_VAGAS}.`,
  },
  {
    papel: 'papel-azul',
    icone: 'icone-estudo',
    corDoRotulo: '#2c4a6b',
    corDoTexto: '#3d4348',
    fita: { tipo: 2, largura: 104, rotacao: 2 },
    titulo: 'Descubra o que estudar',
    texto: 'Veja os temas que costumam aparecer nas vagas da área que você quer.',
  },
  {
    papel: 'papel-salvia',
    icone: 'icone-certificado',
    corDoRotulo: '#3c4a2e',
    corDoTexto: '#3a4036',
    fita: { tipo: 2, largura: 104, rotacao: -2 },
    titulo: 'Faça o curso',
    texto: 'Estude no seu ritmo e receba o certificado quando terminar.',
  },
  {
    papel: 'papel-areia',
    icone: 'icone-candidatura',
    corDoRotulo: '#6a4a18',
    corDoTexto: '#474d53',
    fita: { tipo: 1, largura: 118, rotacao: 3 },
    titulo: 'Candidate-se',
    texto: 'A candidatura é feita no site original da vaga. A gente te leva até lá.',
  },
] as const

/**
 * Os quatro passos. Cada cartão se monta ao entrar na tela: o papel cai, a fita cola,
 * o ícone recortado é colado e o "PASSO" é datilografado.
 */
export function ComoFunciona() {
  return (
    <section
      aria-labelledby="titulo-como"
      className={`${secao.secao} ${secao.primeira} limite-do-site`}
    >
      <TituloDeSecao
        id="titulo-como"
        anotacao="do jeito mais simples"
        titulo="Como funciona"
        descricao="Quatro passos, no seu ritmo. A candidatura acontece sempre no site original da vaga."
      />
      <ol className={estilos.passos}>
        {PASSOS.map((passo, indice) => {
          const rotulo = `PASSO ${indice + 1}`
          const estiloDoRotulo = { color: passo.corDoRotulo, '--letras': rotulo.length }
          return (
            <li
              key={passo.titulo}
              className={`${estilos.passo} montagem-ao-rolar`}
              style={estiloDaMontagem(indice % 2)}
            >
              <Fita {...passo.fita} />
              <div className={`${passo.papel} ${estilos.papel}`}>
                <Image
                  src={`/assets/${passo.icone}.webp`}
                  alt=""
                  width={132}
                  height={132}
                  className={`${estilos.icone} recorte-colado`}
                />
                <div>
                  <p
                    className={`${estilos.rotulo} datilografado`}
                    style={estiloDoRotulo as CSSProperties}
                  >
                    {rotulo}
                  </p>
                  <h3 className={estilos.titulo}>{passo.titulo}</h3>
                  <p className={estilos.texto} style={{ color: passo.corDoTexto }}>
                    {passo.texto}
                  </p>
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
