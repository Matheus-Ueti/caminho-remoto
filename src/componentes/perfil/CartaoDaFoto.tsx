import Image from 'next/image'
import { BotaoEmBreve } from '@/componentes/ui/BotaoEmBreve'
import { Fita } from '@/componentes/ui/Fita'
import { Icone } from '@/componentes/ui/Icone'
import estilos from './Perfil.module.css'

// DECISÃO EM ABERTO: onde guardar foto e currículo (armazenamento de arquivos na API).
const MOTIVO = 'Enviar foto ainda não está disponível: falta a API guardar os arquivos.'

/** Foto de perfil. Por enquanto, todo mundo aparece sem foto. */
export function CartaoDaFoto({ temFoto }: { temFoto: boolean }) {
  return (
    <section aria-labelledby="titulo-foto" className={estilos.foto}>
      <Fita tipo={1} largura={116} rotacao={-2} />
      <div className={`papel-branco entrada atraso-1 ${estilos.cartaoDaFoto}`}>
        <div className={estilos.avatar}>
          <Image
            src="/assets/avatar-vazio.webp"
            alt="Você ainda não tem foto de perfil"
            width={132}
            height={132}
          />
          <span className={estilos.mais} aria-hidden="true">
            <Icone nome="mais" tamanho={18} espessura={2.4} />
          </span>
        </div>
        <div className={estilos.textoDaFoto}>
          <h2 id="titulo-foto" className={estilos.titulo}>
            Foto de perfil
          </h2>
          <p className={estilos.apoio}>
            Use uma foto do rosto, com boa luz e fundo simples. JPG ou PNG, até 5 MB.
          </p>
          <div className={estilos.botoes}>
            <BotaoEmBreve variante="principal" tamanho="medio" icone="enviar" motivo={MOTIVO}>
              Enviar foto
            </BotaoEmBreve>
            <BotaoEmBreve tamanho="medio" icone="camera" motivo={MOTIVO}>
              Usar a câmera
            </BotaoEmBreve>
          </div>
        </div>
        {!temFoto && (
          <p className={estilos.faltaAFoto}>
            <strong>Falta só a foto</strong> para completar seu perfil.
          </p>
        )}
      </div>
    </section>
  )
}
