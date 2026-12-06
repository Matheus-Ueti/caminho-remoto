'use server'
// Ação da compra de demonstração. Nada é cobrado e nenhum dado de cartão é pedido.

import { redirect } from 'next/navigation'
import { ehFormaDePagamento } from '@/configuracao/compras'
import { registrarCompraDeDemonstracao } from '@/servicos/compras'
import type { EstadoDoFormulario } from '@/tipos/formulario'
import { conferirEmail, conferirNome, lerTexto, temErro } from '@/utilitarios/validacao'

export async function confirmarCompraDeDemonstracao(
  cursoSlug: string,
  _estadoAnterior: EstadoDoFormulario,
  formulario: FormData,
): Promise<EstadoDoFormulario> {
  const valores = {
    nome: lerTexto(formulario, 'nome'),
    email: lerTexto(formulario, 'email'),
    pagamento: lerTexto(formulario, 'pagamento'),
  }
  const erros = {
    nome: conferirNome(valores.nome),
    email: conferirEmail(valores.email),
    pagamento: ehFormaDePagamento(valores.pagamento) ? undefined : 'Escolha a forma de pagamento.',
  }
  if (temErro(erros)) return { erros, valores }

  const registrada = await registrarCompraDeDemonstracao(cursoSlug)
  if (!registrada) redirect('/cursos')
  redirect(`/checkout/${cursoSlug}/confirmado`)
}
