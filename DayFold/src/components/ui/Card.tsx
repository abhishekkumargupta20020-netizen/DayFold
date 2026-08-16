import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  hover?: boolean
  className?: string
  padded?: boolean
  style?: React.CSSProperties
}

export function Card({ children, hover, className = '', padded, style }: CardProps) {
  return (
    <div className={`df-card ${hover ? 'df-card--hover' : ''} ${className}`} style={style}>
      {padded ? <div className="df-card__body">{children}</div> : children}
    </div>
  )
}

export function CardHeader({ title, sub, action }: { title: ReactNode; sub?: ReactNode; action?: ReactNode }) {
  return (
    <div className="df-card__header">
      <div>
        <div className="text-h4">{title}</div>
        {sub && <div className="text-caption text-muted" style={{ marginTop: 2 }}>{sub}</div>}
      </div>
      {action}
    </div>
  )
}
