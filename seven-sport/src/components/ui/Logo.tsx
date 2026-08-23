/**
 * Marca da Seven Sport em vetor: o swoosh duplo (verde + vermelho) e o letreiro.
 *
 * ⚠ Quando o cliente enviar o logo em alta, salve como
 * `public/logo-seven-sport.png` e troque este componente por um <Image />.
 * Até lá o vetor mantém a marca nítida em qualquer densidade e sem requisição extra.
 */
export function Logo({
  escuro = false,
  animado = false,
  className = '',
  tamanho = 'padrao',
}: {
  /** true quando o logo está sobre fundo escuro. */
  escuro?: boolean;
  /** Desenha o swoosh na entrada do hero. */
  animado?: boolean;
  className?: string;
  tamanho?: 'padrao' | 'grande' | 'mini' | 'responsivo';
}) {
  const textoPrincipal = escuro ? '#FFFFFF' : '#14181B';
  const alturas = { mini: 'h-7', padrao: 'h-9', grande: 'h-12', responsivo: 'h-7 sm:h-9' } as const;

  return (
    <svg
      viewBox="0 0 210 56"
      className={`${alturas[tamanho]} w-auto ${className}`}
      role="img"
      aria-label="Seven Sport, artigos esportivos"
    >
      <g
        fill="none"
        strokeLinecap="round"
        strokeWidth="7"
        strokeDasharray={animado ? 260 : undefined}
      >
        <path
          d="M4 34 C 16 44, 30 40, 52 12"
          stroke="#1B8F3A"
          strokeDashoffset={animado ? 260 : undefined}
          className={animado ? 'animate-traco-swoosh' : undefined}
        />
        <path
          d="M12 47 C 24 55, 40 49, 60 24"
          stroke="#E1251B"
          strokeDashoffset={animado ? 260 : undefined}
          className={animado ? 'animate-traco-swoosh [animation-delay:120ms]' : undefined}
        />
      </g>

      <text
        x="68"
        y="30"
        fontFamily="var(--font-display), Impact, sans-serif"
        fontWeight="800"
        fontSize="30"
        letterSpacing="-0.5"
        fill={textoPrincipal}
      >
        SEVEN
      </text>
      <text
        x="69"
        y="47"
        fontFamily="var(--font-corpo), system-ui, sans-serif"
        fontWeight="700"
        fontSize="13"
        letterSpacing="6.4"
        fill="#1B8F3A"
      >
        SPORT
      </text>
    </svg>
  );
}
