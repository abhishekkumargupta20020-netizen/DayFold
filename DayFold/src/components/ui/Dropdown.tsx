import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface DropdownProps {
  trigger: ReactNode
  children: (close: () => void) => ReactNode
  align?: 'left' | 'right'
  width?: number
}

export function Dropdown({ trigger, children, align = 'right', width = 220 }: DropdownProps) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ top: number; left?: number; right?: number } | null>(null)

  const position = useCallback(() => {
    const el = wrapRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const maxH = Math.min(window.innerHeight * 0.6, 420)
    const top = Math.min(r.bottom + 6, Math.max(8, window.innerHeight - maxH - 8))
    if (align === 'right') {
      setPos({ top, right: Math.max(8, window.innerWidth - r.right) })
    } else {
      setPos({ top, left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)) })
    }
  }, [align, width])

  useEffect(() => {
    if (!open) return
    position()
    const onScroll = () => position()
    const onResize = () => position()
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onResize)
    }
  }, [open, position])

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node
      if (wrapRef.current?.contains(t) || menuRef.current?.contains(t)) return
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="df-dropdown" ref={wrapRef}>
      <div onClick={() => setOpen((v) => !v)}>{trigger}</div>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="df-dropdown__menu"
            style={{ width, top: pos?.top ?? 0, left: pos?.left, right: pos?.right }}
            role="menu"
          >
            {children(() => setOpen(false))}
          </div>,
          document.body,
        )}
    </div>
  )
}

export function DropdownItem({ icon, label, onClick, danger, disabled }: {
  icon?: ReactNode
  label: string
  onClick?: () => void
  danger?: boolean
  disabled?: boolean
}) {
  return (
    <button
      className={`df-dropdown__item ${danger ? 'df-dropdown__item--danger' : ''}`}
      role="menuitem"
      onClick={onClick}
      disabled={disabled}
      style={disabled ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
    >
      {icon && <span style={{ display: 'inline-flex' }}>{icon}</span>}
      {label}
    </button>
  )
}

export function DropdownLabel({ children }: { children: ReactNode }) {
  return <div className="df-dropdown__label">{children}</div>
}

export function DropdownSeparator() {
  return <div className="df-dropdown__sep" />
}
