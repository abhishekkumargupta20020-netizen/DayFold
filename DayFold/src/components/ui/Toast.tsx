import { createContext, useContext, useRef, useState } from 'react'
import type { ReactNode } from 'react'

export type ToastKind = 'success' | 'error' | 'warning' | 'info'

interface Toast {
  id: number
  kind: ToastKind
  message: string
}

interface ToastContextValue {
  toast: (message: string, kind?: ToastKind) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const idRef = useRef(0)

  const toast = (message: string, kind: ToastKind = 'success') => {
    const id = ++idRef.current
    setToasts((prev) => [...prev, { id, kind, message }].slice(-4))
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3600)
  }

  const dismiss = (id: number) => setToasts((prev) => prev.filter((t) => t.id !== id))

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="df-toast-wrap" role="region" aria-live="polite" aria-label="Notifications">
        {toasts.map((t) => (
          <div key={t.id} className={`df-toast df-toast--${t.kind}`} role="status">
            <span className="df-toast__icon" aria-hidden>
              <span style={{ fontSize: 13, fontWeight: 700 }}>{ICONS[t.kind]}</span>
            </span>
            <span className="df-toast__msg">{t.message}</span>
            <button
              className="df-toast__dismiss"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss"
              style={{ display: 'inline-flex' }}
            >
              <XGlyph />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

const ICONS: Record<ToastKind, string> = { success: '✓', error: '✕', warning: '!', info: 'i' }

function XGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}
