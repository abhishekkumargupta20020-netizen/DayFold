import { useMemo } from 'react'
import { Bell, BellRing, CalendarClock, Flame, Trophy, Info } from 'lucide-react'
import { Drawer } from '../ui/overlay'
import { Button } from '../ui/Button'
import { useStore } from '../../store/store'
import { timeAgo, timeAgoGroup } from '../../lib/date'
import type { AppNotification } from '../../store/types'

const KIND_META: Record<AppNotification['kind'], { icon: React.ElementType; tone: string }> = {
  reminder: { icon: BellRing, tone: 'primary' },
  deadline: { icon: CalendarClock, tone: 'danger' },
  milestone: { icon: Trophy, tone: 'success' },
  streak: { icon: Flame, tone: 'warning' },
  info: { icon: Info, tone: 'info' },
}

export function NotificationsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, actions } = useStore()
  const unread = state.notifications.filter((n) => !n.read).length

  const groups = useMemo(() => {
    const byGroup: Record<string, AppNotification[]> = { today: [], yesterday: [], earlier: [] }
    for (const n of state.notifications) {
      byGroup[timeAgoGroup(`${n.date}T${n.time}`)].push(n)
    }
    return byGroup
  }, [state.notifications])

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={<span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Bell size={18} /> Notifications</span>}
      headerExtra={
        <Button size="xs" variant="ghost" onClick={() => actions.markAllNotificationsRead()} disabled={unread === 0}>
          Mark all read
        </Button>
      }
    >
      <div className="df-stack" style={{ gap: 'var(--sp-5)' }}>
        {(['today', 'yesterday', 'earlier'] as const).map((group) => {
          const items = groups[group]
          if (items.length === 0) return null
          return (
            <div key={group}>
              <div className="text-caption" style={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-faint)', marginBottom: 8 }}>
                {group === 'today' ? 'Today' : group === 'yesterday' ? 'Yesterday' : 'Earlier'}
              </div>
              <div className="df-list">
                {items.map((n) => {
                  const meta = KIND_META[n.kind]
                  const Icon = meta.icon
                  return (
                    <div
                      key={n.id}
                      className={`df-row ${n.read ? 'opacity-soft' : ''}`}
                      style={{ cursor: 'pointer', opacity: n.read ? 0.68 : 1 }}
                      onClick={() => actions.markNotificationRead(n.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); actions.markNotificationRead(n.id) } }}
                    >
                      <span
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          width: 34, height: 34, borderRadius: 'var(--radius-sm)', flexShrink: 0,
                          background: `var(--color-${meta.tone}-soft)`, color: `var(--color-${meta.tone})`,
                        }}
                      >
                        <Icon size={16} />
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
                          <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{n.title}</span>
                          <span className="text-caption text-muted" style={{ flexShrink: 0 }}>{timeAgo(`${n.date}T${n.time}`)}</span>
                        </div>
                        <div className="text-caption text-secondary" style={{ marginTop: 2 }}>{n.body}</div>
                      </div>
                      {!n.read && <span className="df-dot" style={{ position: 'relative', top: 0, right: 0, border: 'none' }} />}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
        {state.notifications.length === 0 && (
          <div style={{ textAlign: 'center', padding: 'var(--sp-9) 0', color: 'var(--color-muted)' }}>
            <Bell size={28} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
            <div className="text-small">You're all caught up.</div>
          </div>
        )}
      </div>
    </Drawer>
  )
}
