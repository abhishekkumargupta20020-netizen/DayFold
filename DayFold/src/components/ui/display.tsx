import type { ReactNode } from 'react'

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'

export function Badge({ tone = 'neutral', children, className = '' }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return <span className={`df-badge df-badge--${tone} ${className}`}>{children}</span>
}

export function Avatar({ name, size = 'md', className = '' }: { name: string; size?: 'md' | 'lg'; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
  return (
    <span className={`df-avatar ${size === 'lg' ? 'df-avatar--lg' : ''} ${className}`} aria-hidden>
      {initials || '?'}
    </span>
  )
}

export function Tag({ children, tone = 'neutral', className = '' }: { children: ReactNode; tone?: 'neutral' | 'primary'; className?: string }) {
  return (
    <span className={`df-tag ${tone === 'primary' ? 'df-tag--primary' : ''} ${className}`}>{children}</span>
  )
}

/** Checkmark glyph shared by all task/habit check controls. */
export function CheckGlyph({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}
