import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  children: ReactNode
  active?: boolean
  size?: 'sm' | 'md'
  dot?: boolean
}

export function IconButton({
  label,
  children,
  active,
  size = 'md',
  dot,
  className = '',
  ...rest
}: IconButtonProps) {
  return (
    <button
      className={`df-iconbtn ${active ? 'df-iconbtn--active' : ''} ${size === 'sm' ? 'df-iconbtn--sm' : ''} ${className}`}
      aria-label={label}
      title={label}
      {...rest}
    >
      {children}
      {dot && <span className="df-dot" aria-hidden />}
    </button>
  )
}
