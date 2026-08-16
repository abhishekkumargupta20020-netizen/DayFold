import { LayoutDashboard, Grid2x2, ListTodo, Plus, CalendarDays, StickyNote } from 'lucide-react'
import { navigate, useRoute } from '../../router'

const ITEMS = [
  { name: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { name: 'tracker', label: 'Tracker', icon: Grid2x2 },
  { name: 'tasks', label: 'Tasks', icon: ListTodo },
  { name: 'calendar', label: 'Calendar', icon: CalendarDays },
  { name: 'notes', label: 'Notes', icon: StickyNote },
] as const

export function BottomNav({ onAdd }: { onAdd: () => void }) {
  const route = useRoute()
  return (
    <nav className="df-bottomnav" aria-label="Primary">
      {ITEMS.slice(0, 2).map((item) => (
        <BottomItem key={item.name} {...item} active={route === item.name} />
      ))}
      <button className="df-bottomnav__item df-bottomnav__item--action" onClick={onAdd} aria-label="Quick add">
        <Plus size={24} strokeWidth={2.4} />
      </button>
      {ITEMS.slice(2).map((item) => (
        <BottomItem key={item.name} {...item} active={route === item.name} />
      ))}
    </nav>
  )
}

function BottomItem({ name, label, icon: Icon, active }: {
  name: string
  label: string
  icon: React.ElementType
  active: boolean
}) {
  return (
    <button
      className={`df-bottomnav__item ${active ? 'df-bottomnav__item--active' : ''}`}
      onClick={() => navigate(name)}
      aria-current={active ? 'page' : undefined}
    >
      <Icon size={20} strokeWidth={active ? 2.2 : 1.9} />
      {label}
    </button>
  )
}
