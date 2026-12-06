import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PainelDoAfiliado } from '@/componentes/afiliado/PainelDoAfiliado'
import { AreaComMenuLateral } from '@/componentes/area-do-aluno/AreaComMenuLateral'
import { buscarAfiliadoDoNavegador, buscarResumoDoAfiliado } from '@/servicos/afiliados'

export const metadata: Metadata = {
  title: 'Painel de afiliado',
}

export default async function PaginaDoPainelDeAfiliado() {
  const afiliado = await buscarAfiliadoDoNavegador()
  // Sem o cookie de afiliado, primeiro o cadastro.
  if (!afiliado) redirect('/afiliado/cadastro')
  const resumo = await buscarResumoDoAfiliado(afiliado)

  return (
    <AreaComMenuLateral>
      <PainelDoAfiliado resumo={resumo} />
    </AreaComMenuLateral>
  )
}
