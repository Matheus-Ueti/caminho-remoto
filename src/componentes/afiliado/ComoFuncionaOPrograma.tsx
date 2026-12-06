import { DIAS_DE_ATRIBUICAO, PERCENTUAL_DO_AFILIADO } from '@/configuracao/afiliados'
import estilos from './Afiliado.module.css'

/** Os 3 passos do programa e a regra da comissão, com os valores lidos da configuração. */
export function ComoFuncionaOPrograma() {
  return (
    <section
      aria-labelledby="titulo-como-funciona"
      className={`papel-creme ${estilos.comoFunciona}`}
    >
      <h2 id="titulo-como-funciona" className={estilos.subtitulo}>
        Como funciona
      </h2>
      <ol className={estilos.passos}>
        <li>Gere um link para um curso.</li>
        <li>Compartilhe no vídeo, na bio ou no comentário fixado.</li>
        <li>
          Quando alguém compra o mesmo curso por esse link, você ganha {PERCENTUAL_DO_AFILIADO}% do
          preço como comissão.
        </li>
      </ol>
      <p className={estilos.nota}>
        O último link clicado leva a venda, por até {DIAS_DE_ATRIBUICAO} dias. Valores de exemplo,
        ainda em definição. Os ganhos dependem das vendas realizadas.
      </p>
    </section>
  )
}
