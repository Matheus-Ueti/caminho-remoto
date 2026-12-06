'use client'

import { AreaComMenuLateral } from '@/componentes/area-do-aluno/AreaComMenuLateral'
import { AvisoDaAreaDoAluno } from '@/componentes/area-do-aluno/AvisoDaAreaDoAluno'
import { ComDados } from '@/componentes/area-do-aluno/ComDados'
import { temFoto, useFotoDePerfil } from '@/componentes/area-do-aluno/ProvedorDaFotoDePerfil'
import { useCarregamento } from '@/componentes/area-do-aluno/useCarregamento'
import { CartaoDaFoto } from '@/componentes/perfil/CartaoDaFoto'
import { FormularioDeDadosPessoais } from '@/componentes/perfil/FormularioDeDadosPessoais'
import { FormularioDeEndereco } from '@/componentes/perfil/FormularioDeEndereco'
import { PrivacidadeEConta } from '@/componentes/perfil/PrivacidadeEConta'
import { useSessao } from '@/componentes/sessao/ProvedorDaSessao'
import { BarraDeProgresso } from '@/componentes/ui/BarraDeProgresso'
import { CabecalhoDePagina } from '@/componentes/ui/Titulos'
import { buscarCurriculo } from '@/servicos/curriculo'
import { buscarPerfil, calcularPerfilCompleto } from '@/servicos/perfil'
import estilos from './Perfil.module.css'

async function carregarPerfil() {
  const [perfil, curriculo] = await Promise.all([buscarPerfil(), buscarCurriculo()])
  const temCurriculo = Boolean(curriculo.arquivo) || curriculo.resumo.trim() !== ''
  return { perfil, temCurriculo }
}

/** Meu perfil: foto, dados pessoais, endereço e privacidade. */
export function ConteudoDoPerfil() {
  const { sessao } = useSessao()
  const carregamento = useCarregamento(carregarPerfil)
  const { foto } = useFotoDePerfil()
  const usuario = sessao.situacao === 'logado' ? sessao.usuario : undefined
  // A porcentagem só aparece depois de saber se há foto, para não pular de 75% para 100% na tela.
  const completo =
    carregamento.situacao === 'pronto' && foto.situacao !== 'carregando'
      ? calcularPerfilCompleto(
          carregamento.dados.perfil,
          carregamento.dados.temCurriculo,
          temFoto(foto),
        )
      : undefined

  return (
    <AreaComMenuLateral>
      <CabecalhoDePagina
        anotacao="seus dados, do seu jeito"
        titulo="Meu perfil"
        texto="Mantenha seus dados atualizados. Você pode mudar tudo quando quiser."
      >
        {completo && (
          <div className={estilos.progressoDoPerfil}>
            <div className={estilos.legendaDoProgresso}>
              <span>Perfil completo</span>
              <span>{completo.porcentagem}%</span>
            </div>
            <BarraDeProgresso valor={completo.porcentagem} cor="azul" rotulo="Perfil completo" />
          </div>
        )}
      </CabecalhoDePagina>
      <AvisoDaAreaDoAluno />
      <ComDados carregamento={carregamento}>
        {({ perfil }) => (
          <>
            <CartaoDaFoto />
            {usuario && <FormularioDeDadosPessoais dados={perfil.dados} usuario={usuario} />}
            <FormularioDeEndereco endereco={perfil.endereco} />
            <PrivacidadeEConta />
          </>
        )}
      </ComDados>
    </AreaComMenuLateral>
  )
}
