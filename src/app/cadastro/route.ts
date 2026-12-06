// Endereço que alguém pode ter guardado: só leva para a tela de criar conta do Keycloak, pela API.
import { type NextRequest, NextResponse } from 'next/server'
import { ENDERECO_PARA_CRIAR_CONTA } from '@/servicos/autenticacao'

export function GET(pedido: NextRequest) {
  // No site publicado, o endereço da API é relativo ("/api/..."): ele é completado com o do próprio site.
  return NextResponse.redirect(new URL(ENDERECO_PARA_CRIAR_CONTA, pedido.url))
}
