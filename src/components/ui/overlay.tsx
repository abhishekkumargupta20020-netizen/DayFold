import { useEffect, useRef } from 'react'
import type { ReactNode, RefObject } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { IconButton } from './IconButton'
import { Button } from './Button'

/* Nested-modals safe body scroll lock.
   Counts open overlays so unlocking one never re-enables scrolling
   while another overlay is still open. */
let scrollLockCount = 0
let scrollLockPrev = ''

export function useLockBody(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    if (scrollLockCount === 0) scrollLockPrev = document.body.style.overflow
    scrollLockCount += 1
    document.body.style.overflow = 'hidden'
    return () => {
      scrollLockCount = Math.max(0, scrollLockCount - 1)
      if (scrollLockCount === 0) document.body.style.overflow = scrollLockPrev
    }
  }, [enabled])
}

export function useEsc(handler: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handler()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handler])
}

/* Keeps keyboard focus inside the overlay while it is open and restores
   focus to the previously focused element when it closes. */
function useFocusTrap(ref: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    if (!active || !ref.current) return
    const node = ref.current
    const previous = document.activeElement as HTMLElement | null

    const focusables = () =>
      Array.from(
        node.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      )

    if (!node.contains(document.activeElement)) {
      const first = focusables()[0]
      if (first) first.focus()
      else node.focus()
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const els = focusables()
      if (els.length === 0) {
        e.preventDefault()
        return
      }
      const first = els[0]
      const last = els[els.length - 1]
      const activeEl = document.activeElement
      if (e.shiftKey && (activeEl === first || !node.contains(activeEl))) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && activeEl === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      previous?.focus?.()
    }
  }, [active, ref])
}

function useOverlay(active: boolean, onClose: () => void, ref: RefObject<HTMLElement | null>) {
  useLockBody(active)
  useEsc(onClose)
  useFocusTrap(ref, active)
}

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  footer?: ReactNode
  children: ReactNode
  wide?: boolean
  labelledBy?: string
}

export function Modal({ open, onClose, title, footer, children, wide, labelledBy }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  useOverlay(open, onClose, dialogRef)
  if (!open) return null

  return createPortal(
    <div role="presentation">
      <div className="df-overlay" onClick={onClose} aria-hidden />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={`df-modal ${wide ? 'df-modal--wide' : ''}`}
      >
        <div className="df-modal__header">
          <div id={labelledBy} className="df-modal__title">
            {title}
          </div>
          <IconButton label="Close" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </div>
        <div className="df-modal__body">{children}</div>
        {footer && <div className="df-modal__footer">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

interface DrawerProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  footer?: ReactNode
  children: ReactNode
  headerExtra?: ReactNode
}

export function Drawer({ open, onClose, title, footer, children, headerExtra }: DrawerProps) {
  const drawerRef = useRef<HTMLElement>(null)
  useOverlay(open, onClose, drawerRef)
  if (!open) return null

  return createPortal(
    <div role="presentation">
      <div className="df-drawer-scrim" onClick={onClose} aria-hidden />
      <aside ref={drawerRef} role="dialog" aria-modal="true" tabIndex={-1} className="df-drawer">
        <div className="df-drawer__header">
          <div className="text-h4">{title}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {headerExtra}
            <IconButton label="Close" onClick={onClose}>
              <X size={18} />
            </IconButton>
          </div>
        </div>
        <div className="df-drawer__body">{children}</div>
        {footer && <div className="df-drawer__footer">{footer}</div>}
      </aside>
    </div>,
    document.body,
  )
}

export type ConfirmVariant = 'default' | 'danger' | 'warning'

interface ConfirmProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  /** @deprecated use `description` */
  desc?: string
  description?: string
  /** @deprecated use `confirmText` */
  confirmLabel?: string
  confirmText?: string
  cancelText?: string
  /** @deprecated use `variant="danger"` */
  danger?: boolean
  variant?: ConfirmVariant
  loading?: boolean
  /** Defaults to `onClose`. */
  onCancel?: () => void
}

export function ConfirmDialog({
  open,
  onClose,
  onCancel,
  onConfirm,
  title,
  desc,
  description,
  confirmLabel,
  confirmText,
  cancelText = 'Cancel',
  danger = false,
  variant,
  loading = false,
}: ConfirmProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const cancel = onCancel ?? onClose
  useOverlay(open, cancel, dialogRef)
  if (!open) return null

  const body = description ?? desc
  const resolvedVariant: ConfirmVariant = variant ?? (danger ? 'danger' : 'default')
  const label = confirmText ?? confirmLabel ?? 'Confirm'

  return createPortal(
    <div role="presentation">
      <div className="df-overlay" onClick={cancel} aria-hidden />
      <div ref={dialogRef} role="alertdialog" aria-modal="true" aria-label={title} tabIndex={-1} className="df-modal" style={{ width: 'min(92vw, 420px)' }}>
        <div className="df-modal__body" style={{ paddingTop: 'var(--sp-6)' }}>
          <div className="text-h4" style={{ marginBottom: 8 }}>{title}</div>
          {body && <div className="text-body text-secondary">{body}</div>}
        </div>
        <div className="df-modal__footer">
          <Button variant="secondary" onClick={cancel}>{cancelText}</Button>
          <Button
            variant={CONFIRM_BTN_VARIANT[resolvedVariant]}
            loading={loading}
            onClick={() => { onConfirm(); if (!loading) onClose() }}
          >
            {label}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

const CONFIRM_BTN_VARIANT: Record<ConfirmVariant, 'primary' | 'dangerSolid' | 'warning'> = {
  default: 'primary',
  danger: 'dangerSolid',
  warning: 'warning',
}
