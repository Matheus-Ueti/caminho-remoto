import { aprovarComissaoDeTeste } from '@/acoes/afiliados'
import { ComoFuncionaOPrograma } from '@/componentes/afiliado/ComoFuncionaOPrograma'
import { DicaDosShorts } from '@/componentes/afiliado/DicaDosShorts'
import { EtiquetaDaOrigem } from '@/componentes/afiliado/EtiquetaDaOrigem'
import { AvisoDeExemplo } from '@/componentes/ui/AvisoDeExemplo'
import { BotaoLink } from '@/componentes/ui/Botao'
import { BotaoCopiar } from '@/componentes/ui/BotaoCopiar'
import { Etiqueta } from '@/componentes/ui/Etiqueta'
import { CabecalhoDePagina } from '@/componentes/ui/Titulos'
import type { ResumoDoAfiliado } from '@/tipos/afiliado'
import { formatarDataCurta, formatarPreco } from '@/utilitarios/formatacao'
import { enderecoSemProtocolo } from '@/utilitarios/texto'
import estilos from './Painel.module.css'

/** Painel do afiliado: totais, links com cliques e vendas, e as comissões. */
export function PainelDoAfiliado({ resumo }: { resumo: ResumoDoAfiliado }) {
  return (
    <>
      <CabecalhoDePagina
        anotacao="divulgue cursos que você conhece"
        titulo="Painel de afiliado"
        texto="Gere links para os cursos, compartilhe nos seus vídeos e acompanhe os resultados."
      >
        <div className={estilos.acoesDoTopo}>
          <BotaoLink href="/afiliado/novo-link" tamanho="medio" icone="mais">
            Gerar novo link
          </BotaoLink>
          <BotaoLink href="/afiliado/kit-shorts" variante="secundario" tamanho="medio">
            Kit para Shorts
          </BotaoLink>
        </div>
      </CabecalhoDePagina>

      <AvisoDeExemplo atraso={1}>
        <strong>Valores de exemplo, ainda em definição.</strong> Os ganhos dependem das vendas
        realizadas.
      </AvisoDeExemplo>

      <div className={estilos.numeros}>
        <div className={`papel-azul entrada atraso-2 ${estilos.numero}`}>
          <p className={`${estilos.rotuloDoNumero} ${estilos.rotuloAzul}`}>Cliques</p>
          <p className={estilos.valorDoNumero}>{resumo.cliques}</p>
        </div>
        <div className={`papel-salvia entrada atraso-3 ${estilos.numero}`}>
          <p className={`${estilos.rotuloDoNumero} ${estilos.rotuloSalvia}`}>Vendas</p>
          <p className={estilos.valorDoNumero}>{resumo.vendas}</p>
        </div>
        <div className={`papel-areia entrada atraso-4 ${estilos.numero}`}>
          <p className={`${estilos.rotuloDoNumero} ${estilos.rotuloAreia}`}>Comissão pendente</p>
          <p className={estilos.valorDoNumero}>{formatarPreco(resumo.comissaoPendente)}</p>
        </div>
        <div className={`papel-creme entrada atraso-5 ${estilos.numero}`}>
          <p className={`${estilos.rotuloDoNumero} ${estilos.rotuloCreme}`}>Comissão aprovada</p>
          <p className={estilos.valorDoNumero}>{formatarPreco(resumo.comissaoAprovada)}</p>
        </div>
      </div>

      <section aria-labelledby="titulo-links" className={`papel-branco ${estilos.secao}`}>
        <h2 id="titulo-links" className={estilos.titulo}>
          Meus links
        </h2>
        {resumo.links.length === 0 ? (
          <>
            <p className={estilos.vazio}>
              Você ainda não gerou nenhum link. Escolha um curso e onde vai divulgar: o link curto
              fica pronto na hora.
            </p>
            <BotaoLink href="/afiliado/novo-link" icone="mais">
              Gerar meu primeiro link
            </BotaoLink>
          </>
        ) : (
          <div className={estilos.rolagem}>
            <table className={estilos.tabela}>
              <thead>
                <tr>
                  <th scope="col">Curso</th>
                  <th scope="col">Origem</th>
                  <th scope="col">Link curto</th>
                  <th scope="col" className={estilos.numerico}>
                    Cliques
                  </th>
                  <th scope="col" className={estilos.numerico}>
                    Vendas
                  </th>
                </tr>
              </thead>
              <tbody>
                {resumo.links.map((item) => (
                  <tr key={item.link.codigo}>
                    <td>
                      <strong className={estilos.nomeDoCurso}>{item.tituloDoCurso}</strong>
                      <span className={estilos.video}>
                        {item.link.idDoVideo ? `Vídeo: ${item.link.idDoVideo}` : 'Sem vídeo'}
                      </span>
                    </td>
                    <td>
                      <EtiquetaDaOrigem origem={item.link.origem} />
                    </td>
                    <td>
                      <span className={estilos.linkCurto}>
                        <span className={estilos.textoDoLink}>
                          {enderecoSemProtocolo(item.linkCurto)}
                        </span>
                        <BotaoCopiar texto={item.linkCurto} descricao="Copiar link curto" />
                      </span>
                    </td>
                    <td className={estilos.numerico}>{item.cliques}</td>
                    <td className={estilos.numerico}>{item.vendas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="titulo-comissoes" className={`papel-branco ${estilos.secao}`}>
        <h2 id="titulo-comissoes" className={estilos.titulo}>
          Comissões
        </h2>
        {resumo.comissoes.length === 0 ? (
          <p className={estilos.vazio}>
            Nenhuma comissão ainda. Ela aparece aqui quando alguém compra o mesmo curso pelo seu
            link.
          </p>
        ) : (
          <ul className={estilos.comissoes}>
            {resumo.comissoes.map(({ comissao, tituloDoCurso, criadaEm }) => (
              <li key={comissao.vendaId} className={estilos.comissao}>
                <span className={estilos.dataDaComissao}>{formatarDataCurta(criadaEm)}</span>
                <span className={estilos.cursoDaComissao}>{tituloDoCurso}</span>
                <span className={estilos.valorDaComissao}>{formatarPreco(comissao.valor)}</span>
                {comissao.status === 'pendente' ? (
                  <>
                    <Etiqueta cor="amarela">Pendente</Etiqueta>
                    {/* Só para teste: sem pagamento de verdade, a aprovação é feita à mão. */}
                    <form action={aprovarComissaoDeTeste.bind(null, comissao.vendaId)}>
                      <button type="submit" className={estilos.aprovar}>
                        Aprovar (teste)
                      </button>
                    </form>
                  </>
                ) : (
                  <Etiqueta cor="salvia">
                    {comissao.status === 'aprovada' ? 'Aprovada' : 'Paga'}
                  </Etiqueta>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className={estilos.duasColunas}>
        <ComoFuncionaOPrograma />
        <DicaDosShorts />
      </div>
    </>
  )
}
