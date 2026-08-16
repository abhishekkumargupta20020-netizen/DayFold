import type { InputHTMLAttributes, LabelHTMLAttributes, ReactNode } from "react";

interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode
  success?: boolean
  ring?: boolean
}

export function Checkbox({ label, success, ring, className = '', id: idProp, ...rest }: CheckboxProps) {
  const id = idProp ?? useAutoId()
  return (
    <span className="df-checkbox-wrap" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <span className={`df-checkbox ${success ? 'df-checkbox--success' : ''} ${ring ? 'df-checkbox--ring' : ''}`}>
        <input type="checkbox" id={id} {...rest} />
        <span className="df-checkbox__box" aria-hidden>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </span>
      </span>
      {label && (
        <label htmlFor={id} className="df-checkbox__label" style={{ fontSize: '0.875rem', cursor: 'pointer', userSelect: 'none' }}>
          {label}
        </label>
      )}
    </span>
  )
}

export function Switch({ checked, onChange, label, 'aria-label': ariaLabel, id: idProp, disabled }: {
  checked: boolean
  onChange: (v: boolean) => void
  label?: string
  'aria-label'?: string
  id?: string
  disabled?: boolean
}) {
  const id = idProp ?? useAutoId()
  return (
    <span className="df-switch-row" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <span className="df-switch">
        <input
          type="checkbox"
          id={id}
          checked={checked}
          disabled={disabled}
          aria-label={ariaLabel ?? label}
          aria-checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="df-switch__track" aria-hidden />
        <span className="df-switch__thumb" aria-hidden />
      </span>
      {label && (
        <label htmlFor={id} className="df-switch__label" style={{ fontSize: '0.875rem', cursor: 'pointer', userSelect: 'none' }}>
          {label}
        </label>
      )}
    </span>
  )
}

let counter = 0
function useAutoId() {
  counter += 1
  return `ctl-${counter}`
}

export function FieldLabel({ htmlFor, children, className = '' }: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label htmlFor={htmlFor} className={`df-field__label ${className}`}>
      {children}
    </label>
  )
}
