import { BordaRasgada } from '@/componentes/estrutura/BordaRasgada'
import { ColagemDoTopo } from '@/componentes/estrutura/ColagemDoTopo'
import { Anotacao } from '@/componentes/ui/Titulos'
import estilos from './BannerDoAluno.module.css'

interface Propriedades {
  primeiroNome: string
  /** Frase com os cursos em andamento e os certificados. Vazia enquanto carrega. */
  resumo: string
}

/** Topo do início do aluno: a colagem animada e a saudação num cartão de papel. */
export function BannerDoAluno({ primeiroNome, resumo }: Propriedades) {
  return (
    <section aria-labelledby="titulo-aluno" className={estilos.banner}>
      <ColagemDoTopo posicao="74% 30%" />
      <BordaRasgada tipo="cima" />
      <BordaRasgada tipo="baixo" />
      <div className={`${estilos.conteudo} limite-do-site`}>
        <div className={`papel-branco entrada ${estilos.cartao}`}>
          <Anotacao grande reta>
            que bom te ver de novo
          </Anotacao>
          <h1 id="titulo-aluno" className={estilos.titulo}>
            {primeiroNome ? `Olá, ${primeiroNome}!` : 'Olá!'}
          </h1>
          <p className={estilos.resumo}>{resumo}</p>
        </div>
      </div>
    </section>
  )
}
