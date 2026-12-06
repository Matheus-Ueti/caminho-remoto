'use client'

import Image from 'next/image'
import { useSessao } from '@/componentes/sessao/ProvedorDaSessao'
import { BotaoLink } from '@/componentes/ui/Botao'
import { Fita } from '@/componentes/ui/Fita'
import { ENDERECO_PARA_CRIAR_CONTA, ENDERECO_PARA_ENTRAR } from '@/servicos/autenticacao'
import estilos from './ConviteParaCadastro.module.css'
import secao from './Secao.module.css'

/** Convite para criar a conta. Some para quem já está logado (fica só o espaço antes do rodapé). */
export function ConviteParaCadastro() {
  const { sessao } = useSessao()
  if (sessao.situacao === 'logado') return <div className={secao.espacoFinal} />

  return (
    <section
      aria-labelledby="titulo-convite"
      className={`${secao.secao} ${secao.ultima} limite-do-site`}
    >
      {/* O cartão se monta ao entrar na tela, e o capelo boia como o da colagem do topo. */}
      <div className={`${estilos.envoltorio} montagem-ao-rolar`}>
        <Fita tipo={1} largura={120} rotacao={-8} topo={2} esquerda="6%" />
        <Fita tipo={2} largura={104} rotacao={7} topo={2} direita="6%" />
        <div className={`papel-areia ${estilos.convite}`}>
          <Image
            src="/assets/icone-capelo.webp"
            alt=""
            width={150}
            height={150}
            className={`${estilos.icone} boiando`}
          />
          <div className={estilos.textos}>
            <h2 id="titulo-convite" className={estilos.titulo}>
              Crie sua conta grátis
            </h2>
            <p className={estilos.texto}>
              Acompanhe seus cursos, seu progresso e seus certificados em um só lugar.
            </p>
          </div>
          <div className={estilos.botoes}>
            <BotaoLink href={ENDERECO_PARA_CRIAR_CONTA} tamanho="medio">
              Criar conta
            </BotaoLink>
            <BotaoLink href={ENDERECO_PARA_ENTRAR} variante="secundario" tamanho="medio">
              Já tenho conta
            </BotaoLink>
          </div>
        </div>
      </div>
    </section>
  )
}
