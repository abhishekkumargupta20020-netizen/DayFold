import type { ReactNode } from 'react'

export type MealVariant = 'breakfast' | 'lunch' | 'snacks' | 'dinner'

const STROKE = { fill: 'none', stroke: 'currentColor', strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

function Steam({ x, y, cls }: { x: number; y: number; cls?: string }) {
  return (
    <g className={`dfx-steam ${cls ?? ''}`.trim()}>
      <path d={`M${x} ${y} q-5 -7 0 -13 q5 -6 0 -12`} />
    </g>
  )
}

const FIGURES: Record<MealVariant, ReactNode> = {
  breakfast: (
    <>
      <Steam x={50} y={46} />
      <Steam x={60} y={44} cls="dfx-steam--2" />
      <Steam x={70} y={46} cls="dfx-steam--3" />
      <path d="M42 54 L78 54" />
      <path d="M42 54 Q44 86 60 86 Q76 86 78 54" />
      <path d="M78 60 Q93 61 89 71 Q86 79 77 77" />
      <path d="M38 95 L82 95" opacity={0.5} />
    </>
  ),
  lunch: (
    <>
      <Steam x={60} y={50} />
      <Steam x={51} y={52} cls="dfx-steam--2" />
      <Steam x={69} y={52} cls="dfx-steam--3" />
      <path d="M30 80 Q60 90 90 80" />
      <path d="M44 80 Q60 58 76 80" />
    </>
  ),
  snacks: (
    <>
      <circle className="dfx-pop-dot" cx="50" cy="54" r="4" fill="currentColor" stroke="none" />
      <circle className="dfx-pop-dot dfx-pop-dot--2" cx="61" cy="50" r="4" fill="currentColor" stroke="none" />
      <circle className="dfx-pop-dot dfx-pop-dot--3" cx="71" cy="55" r="4" fill="currentColor" stroke="none" />
      <path d="M36 64 L84 64" />
      <path d="M36 64 Q40 88 60 88 Q80 88 84 64" />
    </>
  ),
  dinner: (
    <>
      <g className="dfx-twinkle"><path d="M22 26 v8 M18 30 h8" strokeWidth={3} /></g>
      <g className="dfx-twinkle dfx-twinkle--2"><path d="M98 34 v8 M94 38 h8" strokeWidth={3} /></g>
      <circle cx="60" cy="68" r="24" />
      <circle cx="60" cy="68" r="14" opacity={0.6} />
      <path d="M21 46 v8 M24 46 v8 M27 46 v8 M24 54 v20" strokeWidth={4} />
      <path d="M96 46 Q100 53 96 60 L96 74" strokeWidth={4} />
    </>
  ),
}

/** Animated stick-figure dish for a diet meal section. */
export function MealFigure({ variant, size = 96, color }: {
  variant: MealVariant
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
