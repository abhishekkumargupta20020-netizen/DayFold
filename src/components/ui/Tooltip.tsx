import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface TooltipProps {
  label: string
  children: ReactNode
  side?: 'top' | 'bottom'
}

export function Tooltip({ label, children, side = 'top' }: TooltipProps) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const wrapRef = useRef<HTMLSpanElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!pos) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPos(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pos])

  const show = () => {
    const el = wrapRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const tipW = 220
    const x = Math.min(Math.max(r.left + r.width / 2 - tipW / 2, 8), window.innerWidth - tipW - 8)
    const y = side === 'top' ? r.top - 8 : r.bottom + 8
    setPos({ x, y })
  }

  return (
    <>
      <span
        ref={wrapRef}
        onMouseEnter={show}
        onMouseLeave={() => setPos(null)}
        onFocus={show}
        onBlur={() => setPos(null)}
      >
        {children}
      </span>
      {pos &&
        createPortal(
          <div
            ref={tipRef}
            role="tooltip"
            className="df-tooltip"
            style={{
              left: pos.x,
              top: side === 'top' ? pos.y : pos.y,
              transform: side === 'top' ? 'translateY(-100%)' : 'none',
            }}
          >
            {label}
          </div>,
          document.body,
        )}
    </>
  )
}
