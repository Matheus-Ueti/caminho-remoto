import Link from 'next/link'
import { EtiquetasDaVaga } from '@/componentes/vagas/EtiquetasDaVaga'
import { temSalario } from '@/servicos/filtrosDeVagas'
import type { Vaga } from '@/tipos/vaga'
import estilos from './FolhaDeVagas.module.css'

interface Propriedades {
  vagas: Vaga[]
  /** "completa": etiquetas e salário (busca de vagas). "curta": só título e empresa (outras vagas). */
  formato?: 'completa' | 'curta'
  /** Primeiro cartão visível ao abrir a página: entra caindo. */
  entrada?: boolean
  /** As linhas surgem uma depois da outra. */
  linhasAnimadas?: boolean
}

/** Lista de vagas numa folha de caderno, uma vaga por linha. */
export function FolhaDeVagas({
  vagas,
  formato = 'completa',
  entrada,
  linhasAnimadas,
}: Propriedades) {
  const classesDaFolha = ['papel-branco', estilos.folha, entrada && 'entrada atraso-1']
    .filter(Boolean)
    .join(' ')
  return (
    <div className={classesDaFolha}>
      <ul className={estilos.margem}>
        {vagas.map((vaga) => (
          <li
            key={vaga.id}
            className={[estilos.item, linhasAnimadas && 'linha-surgindo'].filter(Boolean).join(' ')}
          >
            <Link
              href={`/vagas/${encodeURIComponent(vaga.id)}`}
              className={[estilos.linha, formato === 'curta' && estilos.linhaCurta]
                .filter(Boolean)
                .join(' ')}
            >
              <div className={estilos.textos}>
                <h3 className={estilos.titulo}>{vaga.titulo}</h3>
                <p className={estilos.empresa}>
                  {vaga.empresa} · {vaga.local}
                </p>
              </div>
              {formato === 'completa' ? (
                <>
                  <EtiquetasDaVaga vaga={vaga} comNivel />
                  <div className={estilos.fim}>
                    {temSalario(vaga) ? (
                      <span className={estilos.salario}>{vaga.salario}</span>
                    ) : (
                      <span className={estilos.semSalario}>Salário não informado</span>
                    )}
                    <span className={estilos.verVaga} aria-hidden="true">
                      Ver vaga →
                    </span>
                  </div>
                </>
              ) : (
                <span className={estilos.verVaga} aria-hidden="true">
                  Ver vaga →
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
