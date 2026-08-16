import type { ReactNode } from 'react'

interface ProgressProps {
  value: number
  max?: number
  size?: 'sm' | 'xs' | 'md'
  tone?: 'primary' | 'success' | 'warning'
  className?: string
}

export function Progress({ value, max = 100, size = 'md', tone = 'primary', className = '' }: ProgressProps) {
  const pct = Math.max(0, Math.min(100, max === 0 ? 0 : (value / max) * 100))
  return (
    <div className={`df-progress ${size !== 'md' ? `df-progress--${size}` : ''} ${className}`} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className={`df-progress__bar ${tone !== 'primary' ? `df-progress__bar--${tone}` : ''}`} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function Spinner({ size = 'md', className = '' }: { size?: 'md' | 'lg'; className?: string }) {
  return <span className={`df-spinner ${size === 'lg' ? 'df-spinner--lg' : ''} ${className}`} aria-label="Loading" role="status" />
}

export function Skeleton({ width, height, radius, style, className = '' }: {
  width?: number | string
  height?: number | string
  radius?: number | string
  style?: React.CSSProperties
  className?: string
}) {
  return (
    <div
      className={`df-skeleton ${className}`}
      style={{ width, height, borderRadius: radius, ...style }}
    />
  )
}

export function EmptyState({ icon, title, desc, action, className = '' }: {
  icon: ReactNode
  title: string
  desc?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={`df-empty ${className}`}>
      <div className="df-empty__icon">{icon}</div>
      <div className="df-empty__title">{title}</div>
      {desc && <div className="df-empty__desc">{desc}</div>}
      {action && <div className="df-empty__action">{action}</div>}
    </div>
  )
}
