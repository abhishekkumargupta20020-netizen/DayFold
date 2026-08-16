import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'subtle' | 'danger' | 'dangerSolid' | 'warning'
export type BtnSize = 'xs' | 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant
  size?: BtnSize
  block?: boolean
  loading?: boolean
  children: ReactNode
}

const VARIANT_CLASS: Record<BtnVariant, string> = {
  primary: 'df-btn--primary',
  secondary: 'df-btn--secondary',
  ghost: 'df-btn--ghost',
  subtle: 'df-btn--subtle',
  danger: 'df-btn--danger',
  dangerSolid: 'df-btn--danger-solid',
  warning: 'df-btn--warning-solid',
}

const SIZE_CLASS: Record<BtnSize, string> = {
  xs: 'df-btn--xs',
  sm: 'df-btn--sm',
  md: '',
  lg: 'df-btn--lg',
}

export function Button({
  variant = 'primary',
  size = 'md',
  block,
  loading,
  disabled,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`df-btn ${VARIANT_CLASS[variant]} ${SIZE_CLASS[size]} ${block ? 'df-btn--block' : ''} ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && <span className="df-spinner" aria-hidden />}
      {children}
    </button>
  )
}
