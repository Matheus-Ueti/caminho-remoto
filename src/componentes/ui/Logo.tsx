interface Propriedades {
  tamanho?: number
}

/** Caminho tracejado chegando a uma casa mostarda: o símbolo do site. */
export function Logo({ tamanho = 32 }: Propriedades) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 32 32"
      fill="none"
      stroke="#24282b"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 29c6-2 9-5 8-9s3-7 8-7" strokeDasharray="2.5 3.6" />
      <path d="M18 13l6-6 6 6v8H18z" fill="#e4b23d" />
    </svg>
  )
}
