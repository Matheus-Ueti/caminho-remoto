import Image from 'next/image'
import { BotaoEmBreve } from '@/componentes/ui/BotaoEmBreve'
import { Icone } from '@/componentes/ui/Icone'
import type { ArquivoDoCurriculo as Arquivo } from '@/tipos/curriculo'
import { formatarDataCurta } from '@/utilitarios/formatacao'
import estilos from './Curriculo.module.css'

// DECISÃO EM ABERTO: onde guardar o arquivo do currículo (a foto de perfil já fica no banco da API).
const MOTIVO = 'Ainda não dá para enviar ou baixar arquivos: falta a API guardar os arquivos.'

/** O arquivo de currículo enviado (de exemplo) e a área para enviar outro. */
export function ArquivoDoCurriculo({ arquivo }: { arquivo?: Arquivo }) {
  return (
    <section
      aria-labelledby="titulo-arquivo"
      className={`papel-branco entrada atraso-2 ${estilos.secao}`}
    >
      <h2 id="titulo-arquivo" className={estilos.titulo}>
        Arquivo do currículo
      </h2>
      {arquivo && (
        <div className={estilos.arquivo}>
          <Image
            src="/assets/icone-arquivo.webp"
            alt=""
            width={64}
            height={64}
            className={estilos.iconeDoArquivo}
          />
          <div className={estilos.dadosDoArquivo}>
            <p className={estilos.nomeDoArquivo}>{arquivo.nome}</p>
            <p className={estilos.detalheDoArquivo}>
              {arquivo.formato} · {arquivo.tamanhoEmKb} KB · enviado em{' '}
              {formatarDataCurta(arquivo.enviadoEm)}
            </p>
          </div>
          <div className={estilos.botoes}>
            <BotaoEmBreve motivo={MOTIVO}>Baixar</BotaoEmBreve>
            <BotaoEmBreve motivo={MOTIVO}>Substituir</BotaoEmBreve>
            <BotaoEmBreve variante="textoPerigoso" motivo={MOTIVO}>
              Remover
            </BotaoEmBreve>
          </div>
        </div>
      )}
      <div className={estilos.soltarArquivo}>
        <Icone nome="enviar-arquivo" tamanho={34} espessura={1.8} />
        <p className={estilos.textoDeSoltar}>
          {arquivo ? 'Envie um novo arquivo' : 'Envie seu currículo'}
        </p>
        <p className={estilos.ou}>em PDF ou Word</p>
        <BotaoEmBreve variante="principal" tamanho="medio" motivo={MOTIVO}>
          Escolher arquivo
        </BotaoEmBreve>
        <p className={estilos.formatos}>PDF ou Word (.docx), até 5 MB.</p>
      </div>
    </section>
  )
}
