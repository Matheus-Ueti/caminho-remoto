import type { Metadata } from 'next'
import { ComoFuncionaOPrograma } from '@/componentes/afiliado/ComoFuncionaOPrograma'
import { DicaDosShorts } from '@/componentes/afiliado/DicaDosShorts'
import { AvisoDeExemplo } from '@/componentes/ui/AvisoDeExemplo'
import { BotaoLink } from '@/componentes/ui/Botao'
import { Fita } from '@/componentes/ui/Fita'
import { CabecalhoDePagina } from '@/componentes/ui/Titulos'
import {
  DIAS_DE_ATRIBUICAO,
  PERCENTUAL_DA_PLATAFORMA,
  PERCENTUAL_DO_AFILIADO,
} from '@/configuracao/afiliados'
import estilos from './page.module.css'

export const metadata: Metadata = {
  title: 'Programa de afiliados',
  description: 'Divulgue os cursos nos seus vídeos com um link curto e acompanhe os resultados.',
}

const PASSOS = [
  {
    papel: 'papel-creme',
    corDoRotulo: '#5e4d36',
    fita: { tipo: 1, largura: 112, rotacao: -3 },
    titulo: 'Gere um link',
    texto:
      'Escolha o curso e onde vai divulgar. Você recebe um link curto, fácil de falar no vídeo.',
  },
  {
    papel: 'papel-azul',
    corDoRotulo: '#2c4a6b',
    fita: { tipo: 2, largura: 100, rotacao: 2 },
    titulo: 'Compartilhe',
    texto: 'Coloque o link no comentário fixado, na bio ou fale no vídeo.',
  },
  {
    papel: 'papel-salvia',
    corDoRotulo: '#3c4a2e',
    fita: { tipo: 1, largura: 112, rotacao: 3 },
    titulo: 'Acompanhe',
    texto: 'Veja no painel os cliques, as vendas e as comissões de cada link.',
  },
] as const

export default function PaginaDoProgramaDeAfiliados() {
  return (
    <div className={`${estilos.pagina} limite-do-site`}>
      <CabecalhoDePagina
        anotacao="divulgue cursos que você conhece"
        titulo="Programa de afiliados"
        texto="Divulgue os cursos nos seus vídeos com um link curto e acompanhe os resultados num painel."
      />

      <AvisoDeExemplo>
        <strong>Valores de exemplo, ainda em definição.</strong> Os ganhos dependem das vendas
        realizadas.
      </AvisoDeExemplo>

      <ol className={estilos.passos} aria-label="Passos do programa">
        {PASSOS.map((passo, indice) => (
          <li key={passo.titulo} className={estilos.passo}>
            <Fita {...passo.fita} />
            <div className={`${passo.papel} ${estilos.papelDoPasso}`}>
              <p className={estilos.rotulo} style={{ color: passo.corDoRotulo }}>
                PASSO {indice + 1}
              </p>
              <h2 className={estilos.tituloDoPasso}>{passo.titulo}</h2>
              <p className={estilos.textoDoPasso}>{passo.texto}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className={estilos.colunas}>
        <ComoFuncionaOPrograma />
        <DicaDosShorts />
      </div>

      <section
        aria-labelledby="titulo-convite-afiliado"
        className={`papel-areia ${estilos.convite}`}
      >
        <div className={estilos.textoDoConvite}>
          <h2 id="titulo-convite-afiliado" className={estilos.tituloDoConvite}>
            Quer divulgar?
          </h2>
          <p className={estilos.apoioDoConvite}>
            Comissão de exemplo: {PERCENTUAL_DO_AFILIADO}% do preço do curso, quando a compra é do
            mesmo curso do link, em até {DIAS_DE_ATRIBUICAO} dias depois do clique. Taxa da
            plataforma: {PERCENTUAL_DA_PLATAFORMA}%. Para se cadastrar, entre na sua conta.
          </p>
        </div>
        <div className={estilos.botoes}>
          <BotaoLink href="/afiliado/cadastro" tamanho="medio">
            Quero divulgar
          </BotaoLink>
          <BotaoLink href="/afiliado/painel" variante="secundario" tamanho="medio">
            Ver meu painel
          </BotaoLink>
        </div>
      </section>
    </div>
  )
}
