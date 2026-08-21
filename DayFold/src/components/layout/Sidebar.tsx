import {
  LayoutDashboard,
  Grid2x2,
  ListTodo,
  CalendarDays,
  StickyNote,
  Target,
  Dumbbell,
  BarChart3,
  Settings,
  Plus,
  LogOut,
} from 'lucide-react'
import { useStore } from '../../store/store'
import { useRoute } from '../../router'
import { today } from '../../lib/date'

const MAIN_NAV = [
  { name: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { name: 'tracker', label: 'Monthly Tracker', icon: Grid2x2 },
  { name: 'tasks', label: 'Tasks', icon: ListTodo },
  { name: 'calendar', label: 'Calendar', icon: CalendarDays },
  { name: 'notes', label: 'Notes', icon: StickyNote },
] as const

const SECONDARY_NAV = [
  { name: 'fitness', label: 'Fitness Plan', icon: Dumbbell },
  { name: 'goals', label: 'Goals', icon: Target },
  { name: 'analytics', label: 'Analytics', icon: BarChart3 },
  { name: 'settings', label: 'Settings', icon: Settings },
] as const

export function Sidebar({ open, onClose, onAdd, onNavigate, onSignOut }: {
  open: boolean
  onClose: () => void
  onAdd: () => void
  onNavigate: (route: string) => void
  onSignOut?: () => void
}) {
  const route = useRoute()
  const { state } = useStore()

  return (
    <>
      {open && <div className="df-drawer-scrim df-drawer-scrim--sidebar" onClick={onClose} />}
      <aside className={`df-sidebar ${open ? 'df-sidebar--open' : ''}`} aria-label="Primary">
        <div className="df-sidebar__brand">
          <div className="df-sidebar__logo" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
              <path d="M16 7.5 24.5 13v7L16 24.5 7.5 20v-7L16 7.5Z" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
              <path d="M11.5 15.5 15 19l5.5-7" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="df-sidebar__name">
            Day<span>fold</span>
          </span>
        </div>

        <nav className="df-sidebar__nav">
          <div className="df-sidebar__section">Plan</div>
          {MAIN_NAV.map((item) => (
            <NavItem
              key={item.name}
              icon={item.icon}
              label={item.label}
              active={route === item.name}
              onClick={() => onNavigate(item.name)}
              badge={item.name === 'tasks' ? tasksDueToday(state.tasks) : undefined}
            />
          ))}

          <div className="df-sidebar__section">Progress</div>
          {SECONDARY_NAV.map((item) => (
            <NavItem
              key={item.name}
              icon={item.icon}
              label={item.label}
              active={route === item.name}
              onClick={() => onNavigate(item.name)}
            />
          ))}
        </nav>

        <div className="df-sidebar__footer">
          <button className="df-navitem" onClick={onAdd}>
            <Plus size={17} />
            <span>Quick add</span>
          </button>
          {onSignOut && (
            <button className="df-navitem" style={{ color: 'var(--color-danger)' }} onClick={() => { onClose(); onSignOut(); }}>
              <LogOut size={17} />
              <span>Sign out</span>
            </button>
          )}
          <div className="df-sidebar__section" style={{ marginTop: 2 }}>
            Dayfold v1.0
          </div>
        </div>
      </aside>
    </>
  )
}

function NavItem({ icon: Icon, label, active, onClick, badge }: {
  icon: React.ElementType
  label: string
  active: boolean
  onClick: () => void
  badge?: number
}) {
  return (
    <button className={`df-navitem ${active ? 'df-navitem--active' : ''}`} onClick={onClick} aria-current={active ? 'page' : undefined}>
      <Icon size={17} strokeWidth={active ? 2.2 : 1.9} aria-hidden />
      <span>{label}</span>
      {badge !== undefined && badge > 0 && <span className="df-navitem__badge">{badge}</span>}
    </button>
  )
}

function tasksDueToday(tasks: { date: string; completed: boolean }[]): number {
  const iso = today()
  return tasks.filter((t) => t.date === iso && !t.completed).length
}
