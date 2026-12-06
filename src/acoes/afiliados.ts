'use server'
// Ações dos formulários de afiliado. Conferem os dados e só repassam para `servicos/afiliados.ts`.

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { ORIGENS } from '@/configuracao/afiliados'
import {
  aprovarComissao,
  buscarAfiliadoDoNavegador,
  cadastrarAfiliado,
  gerarLink,
} from '@/servicos/afiliados'
import { buscarCursoPorSlug } from '@/servicos/cursos'
import type { OrigemDaDivulgacao } from '@/tipos/afiliado'
import type { EstadoDoFormulario } from '@/tipos/formulario'
import { conferirEmail, conferirNome, lerTexto, temErro } from '@/utilitarios/validacao'

// O id do Short é o código depois de /shorts/ no endereço do vídeo.
const FORMATO_DO_ID_DO_VIDEO = /^[A-Za-z0-9_-]{1,20}$/

function ehOrigem(valor: string): valor is OrigemDaDivulgacao {
  return ORIGENS.some((origem) => origem === valor)
}

export async function cadastrarAfiliadoPeloFormulario(
  _estadoAnterior: EstadoDoFormulario,
  formulario: FormData,
): Promise<EstadoDoFormulario> {
  const valores = { nome: lerTexto(formulario, 'nome'), email: lerTexto(formulario, 'email') }
  const erros = { nome: conferirNome(valores.nome), email: conferirEmail(valores.email) }
  if (temErro(erros)) return { erros, valores }

  await cadastrarAfiliado(valores.nome, valores.email)
  redirect('/afiliado/painel')
}

export async function gerarLinkPeloFormulario(
  _estadoAnterior: EstadoDoFormulario,
  formulario: FormData,
): Promise<EstadoDoFormulario> {
  const afiliado = await buscarAfiliadoDoNavegador()
  if (!afiliado) redirect('/afiliado/cadastro')

  const valores = {
    curso: lerTexto(formulario, 'curso'),
    origem: lerTexto(formulario, 'origem'),
    video: lerTexto(formulario, 'video'),
  }
  const curso = await buscarCursoPorSlug(valores.curso)
  const erros = {
    curso: curso ? undefined : 'Escolha o curso que você vai divulgar.',
    origem: ehOrigem(valores.origem) ? undefined : 'Escolha onde você vai divulgar o link.',
    video:
      valores.video === '' || FORMATO_DO_ID_DO_VIDEO.test(valores.video)
        ? undefined
        : 'Digite só o código do Short, o que vem depois de /shorts/ no endereço.',
  }
  if (temErro(erros) || !curso || !ehOrigem(valores.origem)) return { erros, valores }

  const link = gerarLink(afiliado.id, curso.slug, valores.origem, valores.video || undefined)
  redirect(`/afiliado/novo-link?codigo=${link.codigo}`)
}

/** Só para teste: muda a comissão de "pendente" para "aprovada". */
export async function aprovarComissaoDeTeste(vendaId: string): Promise<void> {
  const afiliado = await buscarAfiliadoDoNavegador()
  if (!afiliado) redirect('/afiliado/cadastro')
  aprovarComissao(afiliado.id, vendaId)
  revalidatePath('/afiliado/painel')
}
