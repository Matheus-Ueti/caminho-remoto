// Endereço que alguém pode ter guardado: só leva para a tela de login do Keycloak, pela API.
import { NextResponse } from 'next/server'
import { ENDERECO_PARA_ENTRAR } from '@/servicos/autenticacao'

export function GET() {
  return NextResponse.redirect(ENDERECO_PARA_ENTRAR)
}
