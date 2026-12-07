import { Suspense } from 'react'
import { Icone } from '@/componentes/ui/Icone'
import { Selo } from '@/componentes/ui/Selo'
import { FormularioDeBusca } from '@/componentes/vagas/FormularioDeBusca'
import { OutrasVagas } from '@/componentes/vagas/OutrasVagas'
import { FREQUENCIA_DAS_VAGAS } from '@/configuracao/site'
import estilos from './DetalheDaVaga.module.css'

/**
 * Vaga que saiu do catálogo (o link dela pode ter circulado no WhatsApp).
 * DECISÃO EM ABERTO: mostrar busca e vagas recentes (opção do design) ou passar a incluir o título no link.
 */
export function VagaRemovida() {
  return (
    <div className={estilos.removida}>
      <div className={`papel-branco entrada ${estilos.cartaoRemovida}`}>
        <Selo cor="cinza" tamanho={108} animacao="abrir" className={estilos.seloRemovida}>
          <Icone nome="cronometro" tamanho={42} />
        </Selo>
        <h1 className={estilos.tituloRemovida}>Esta vaga não está mais disponível</h1>
        <p className={estilos.textoRemovida}>
          As vagas mudam {FREQUENCIA_DAS_VAGAS} e esta saiu da lista. Faça uma nova busca ou veja as
          vagas mais recentes.
        </p>
        <FormularioDeBusca
          id="busca-removida"
          placeholder="Busque pelo título. Ex.: atendimento"
          comLupa={false}
          className={estilos.buscaRemovida}
        />
      </div>
      <Suspense fallback={null}>
        <OutrasVagas titulo="Vagas mais recentes" quantidade={4} />
      </Suspense>
    </div>
  )
}
