import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
  ReactNode,
} from 'react'
import { useId } from 'react'
import { AlertCircle } from 'lucide-react'

interface FieldProps {
  label?: string
  hint?: string
  error?: string
  required?: boolean
  children: ReactNode
}

export function Field({ label, hint, error, required, children }: FieldProps) {
  return (
    <div className="df-field">
      {label && (
        <label className="df-field__label">
          {label}
          {required && <span className="df-field__req" aria-hidden>*</span>}
        </label>
      )}
      {children}
      {error ? (
        <div className="df-field__error" role="alert">
          <AlertCircle size={12} /> {error}
        </div>
      ) : hint ? (
        <div className="df-field__hint">{hint}</div>
      ) : null}
    </div>
  )
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
}

export function Input({ invalid, className = '', ...rest }: InputProps) {
  return <input className={`df-input ${invalid ? 'df-input--invalid' : ''} ${className}`} {...rest} />
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
}

export function Textarea({ invalid, className = '', ...rest }: TextareaProps) {
  return (
    <textarea className={`df-textarea ${invalid ? 'df-textarea--invalid' : ''} ${className}`} {...rest} />
  )
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean
}

export function Select({ invalid, className = '', ...rest }: SelectProps) {
  return <select className={`df-select ${invalid ? 'df-select--invalid' : ''} ${className}`} {...rest} />
}

export function useFormId() {
  return useId()
}
