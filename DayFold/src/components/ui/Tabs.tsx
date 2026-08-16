import type { ReactNode } from 'react'

export interface TabItem {
  id: string
  label: string
  icon?: ReactNode
}

export function Tabs({ items, active, onChange, underline }: {
  items: TabItem[]
  active: string
  onChange: (id: string) => void
  underline?: boolean
}) {
  return (
    <div className={`df-tabs ${underline ? 'df-tabs--underline' : ''}`} role="tablist">
      {items.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={active === t.id}
          className={`df-tab ${active === t.id ? 'df-tab--active' : ''}`}
          onClick={() => onChange(t.id)}
        >
          {t.icon}
          {t.label}
        </button>
      ))}
    </div>
  )
}

export function Segmented({ options, value, onChange }: {
  options: { id: string; label: string; icon?: ReactNode }[]
  value: string
  onChange: (id: string) => void
}) {
  return (
    <div className="df-seg" role="tablist">
      {options.map((o) => (
        <button
          key={o.id}
          role="tab"
          aria-selected={value === o.id}
          className={`df-seg__item ${value === o.id ? 'df-seg__item--active' : ''}`}
          onClick={() => onChange(o.id)}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  )
}
