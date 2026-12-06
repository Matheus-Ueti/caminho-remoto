// Endereço que alguém pode ter guardado: só leva para a tela de criar conta do Keycloak, pela API.
import { NextResponse } from 'next/server'
import { ENDERECO_PARA_CRIAR_CONTA } from '@/servicos/autenticacao'

export function GET() {
  return NextResponse.redirect(ENDERECO_PARA_CRIAR_CONTA)
}
