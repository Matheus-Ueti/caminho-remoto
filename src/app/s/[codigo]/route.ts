// Link curto de afiliado (/s/k7p2xa): conta o clique, guarda qual link trouxe a pessoa e leva ao curso.
// O endereço não pode mudar: links curtos já podem ter sido divulgados.
import { type NextRequest, NextResponse } from 'next/server'
import { COOKIE_DE_ATRIBUICAO, DIAS_DE_ATRIBUICAO } from '@/configuracao/afiliados'
import { montarDestinoDoLink, registrarClique } from '@/servicos/afiliados'

const UM_DIA_EM_SEGUNDOS = 24 * 60 * 60

interface Contexto {
  params: Promise<{ codigo: string }>
}

export async function GET(pedido: NextRequest, { params }: Contexto) {
  const { codigo } = await params
  const link = registrarClique(codigo)

  // Código que não existe: leva para o início, sem gravar nada.
  if (!link) return NextResponse.redirect(new URL('/', pedido.url))

  const resposta = NextResponse.redirect(new URL(montarDestinoDoLink(link), pedido.url))
  // Um clique novo substitui o anterior: o último link clicado leva a venda.
  resposta.cookies.set(COOKIE_DE_ATRIBUICAO, codigo, {
    maxAge: DIAS_DE_ATRIBUICAO * UM_DIA_EM_SEGUNDOS,
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  })
  return resposta
}
