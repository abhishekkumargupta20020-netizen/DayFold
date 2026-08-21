import type { ReactNode } from 'react'

export type ExerciseVariant = 'push' | 'pull' | 'legs' | 'core' | 'upper' | 'hiit' | 'rest'

const STROKE = { fill: 'none', stroke: 'currentColor', strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const FIGURES: Record<ExerciseVariant, ReactNode> = {
  push: (
    <>
      <path d="M18 92 L102 92" strokeWidth={3} opacity={0.4} />
      <g className="dfx-pushup">
        <circle cx="90" cy="58" r="8.5" />
        <path d="M82 66 L58 76 L36 82" />
        <path d="M36 82 L27 89" />
        <path d="M82 66 L85 90" />
      </g>
    </>
  ),
  pull: (
    <>
      <path d="M30 16 L90 16" strokeWidth={4} opacity={0.5} />
      <g className="dfx-pullup">
        <path d="M53 20 L57 50" />
        <path d="M67 20 L63 50" />
        <circle cx="60" cy="42" r="8.5" />
        <path d="M60 50 L60 78" />
        <path d="M60 78 L53 97" />
        <path d="M60 78 L67 97" />
      </g>
    </>
  ),
  legs: (
    <g className="dfx-squat">
      <circle cx="68" cy="22" r="9" />
      <path d="M66 31 L58 62" />
      <path d="M63 40 L80 48" />
      <path d="M58 62 L50 84 L57 104" />
      <path d="M58 62 L55 86 L63 105" />
    </g>
  ),
  core: (
    <>
      <circle cx="76" cy="24" r="9" />
      <path d="M72 34 L58 68" />
      <g className="dfx-run-arm dfx-run-arm--a"><path d="M70 40 L86 52" /></g>
      <g className="dfx-run-arm dfx-run-arm--b"><path d="M70 40 L56 50" /></g>
      <g className="dfx-run-thigh dfx-run-thigh--a">
        <path d="M58 68 L46 88" />
        <path d="M46 88 L56 106" />
      </g>
      <g className="dfx-run-thigh dfx-run-thigh--b">
        <path d="M58 68 L70 86" />
        <path d="M70 86 L62 106" />
      </g>
    </>
  ),
  upper: (
    <>
      <circle cx="58" cy="24" r="9" />
      <path d="M58 33 L58 72" />
      <path d="M58 72 L50 106" />
      <path d="M58 72 L67 106" />
      <path d="M58 40 L74 56" />
      <g className="dfx-curl-fore">
        <path d="M74 56 L82 74" />
        <path d="M75 79 L91 71" strokeWidth={6} />
      </g>
    </>
  ),
  hiit: (
    <>
      <circle cx="60" cy="22" r="9" />
      <path d="M60 31 L60 70" />
      <g className="dfx-jack-arm dfx-jack-arm--l"><path d="M60 38 L38 64" /></g>
      <g className="dfx-jack-arm dfx-jack-arm--r"><path d="M60 38 L82 64" /></g>
      <g className="dfx-jack-leg dfx-jack-leg--l"><path d="M60 70 L54 108" /></g>
      <g className="dfx-jack-leg dfx-jack-leg--r"><path d="M60 70 L66 108" /></g>
    </>
  ),
  rest: (
    <g className="dfx-rest">
      <circle cx="60" cy="32" r="9" />
      <path d="M60 41 L60 72" />
      <path d="M60 48 L44 72" />
      <path d="M60 48 L76 72" />
      <path d="M40 82 Q60 70 80 82" />
      <path d="M36 88 L84 88" opacity={0.5} />
    </g>
  ),
}

/** Animated stick-figure performing the exercise for a plan day. */
export function ExerciseFigure({ variant, size = 96, color }: {
  variant: ExerciseVariant
  size?: number
  color?: string
}) {
  return (
    <span className="dfx" style={{ width: size, height: size, color }} aria-hidden>
      <svg viewBox="0 0 120 120" {...STROKE}>
        {FIGURES[variant]}
      </svg>
    </span>
  )
}
