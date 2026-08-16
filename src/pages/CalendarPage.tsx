import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Repeat } from 'lucide-react'
import { useStore } from '../store/store'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Segmented } from '../components/ui/Tabs'
import { CheckGlyph } from '../components/ui/display'
import { useUI } from '../components/common/uiContext'
import {
  addDays,
  formatDayLong,
  formatShort,
  monthGrid,
  monthLabel,
  monthKey,
  today,
  weekdayOf,
  WEEKDAYS_SHORT,
} from '../lib/date'
import { dayHabits, isHabitDone } from '../store/analytics'
import type { ISO } from '../lib/date'

type View = 'month' | 'week' | 'day'

export function CalendarPage() {
  const { state } = useStore()
  const { openDay } = useUI()
  const [view, setView] = useState<View>('month')
  const [anchor, setAnchor] = useState<ISO>(today())
  const t = today()
  const weekStart = state.settings.weekStart

  const navLabel =
    view === 'month' ? monthLabel(monthKey(anchor)) :
    view === 'week' ? weekRange(anchor, weekStart) :
    formatDayLong(anchor)

  const nav = (delta: number) => {
    if (view === 'month') setAnchor((a) => addDays(a, delta * 32))
    if (view === 'week') setAnchor((a) => addDays(a, delta * 7))
    if (view === 'day') setAnchor((a) => addDays(a, delta))
  }

  return (
    <div className="df-page">
      <div className="df-pagehead">
        <div>
          <div className="df-pagehead__title">Calendar</div>
          <div className="df-pagehead__sub">{navLabel}</div>
        </div>
        <div className="df-pagehead__actions">
          <Segmented
            options={[{ id: 'month', label: 'Month' }, { id: 'week', label: 'Week' }, { id: 'day', label: 'Day' }]}
            value={view}
            onChange={(v) => setView(v as View)}
          />
        </div>
      </div>

      <div className="cal-nav-toolbar">
        <div className="cal-nav-controls">
          <Button size="sm" variant="subtle" onClick={() => nav(-1)} aria-label="Previous">
            <ChevronLeft size={16} />
          </Button>
          <span className="cal-nav-title">{navLabel}</span>
          <Button size="sm" variant="subtle" onClick={() => nav(1)} aria-label="Next">
            <ChevronRight size={16} />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setAnchor(t)}>Today</Button>
        </div>
      </div>

      {view === 'month' && (
        <MonthView anchor={anchor} openDay={openDay} />
      )}
      {view === 'week' && (
        <WeekView anchor={anchor} weekStart={weekStart} openDay={openDay} />
      )}
      {view === 'day' && (
        <DayView anchor={anchor} />
      )}
    </div>
  )
}

function MonthView({ anchor, openDay }: { anchor: ISO; openDay: (d: ISO) => void }) {
  const { state } = useStore()
  const t = today()
  const grid = monthGrid(monthKey(anchor))
  const weekStart = state.settings.weekStart
  const headers = weekStart === 'monday'
    ? WEEKDAYS_SHORT
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <div className="cal-card">
      <div className="cal-grid" style={{ marginBottom: 6 }}>
        {headers.map((h) => (
          <div key={h} className="cal-weekday">{h}</div>
        ))}
      </div>
      <div className="cal-grid">
        {grid.map((date, i) => {
          if (!date) return <div key={i} />
          const inMonth = date.slice(0, 7) === monthKey(anchor)
          const tasks = state.tasks.filter((x) => x.date === date)
          const pending = tasks.filter((x) => !x.completed)
          const { done, total } = dayHabits(state.habits, state.habitEntries, date)
          const reminders = state.reminders.filter((x) => x.date === date)
          const notes = state.notes.filter((x) => x.date === date && !x.archived)
          const isToday = date === t

          return (
            <button
              key={i}
              className={`cal-cell ${inMonth ? '' : 'cal-cell--out'} ${isToday ? 'cal-cell--today' : ''}`}
              onClick={() => openDay(date)}
            >
              <div className="cal-cell__header">
                <span className="cal-cell__num">{Number(date.slice(8))}</span>
                <div className="cal-cell__dotrow">
                  {total > 0 && <span className="cal-dot" style={{ background: done === total ? 'var(--color-success)' : done > 0 ? 'var(--color-primary)' : 'var(--color-border-strong)' }} title={`Habits ${done}/${total}`} />}
                  {pending.length > 0 && <span className="cal-dot" style={{ background: 'var(--color-warning)' }} title={`${pending.length} tasks`} />}
                  {reminders.length > 0 && <span className="cal-dot" style={{ background: 'var(--color-info)' }} title="Reminder" />}
                  {notes.length > 0 && <span className="cal-dot" style={{ background: 'var(--color-success-strong)' }} title="Note" />}
                </div>
              </div>
              <div className="cal-events">
                {tasks.slice(0, 1).map((task) => (
                  <span key={task.id} className={`cal-taskline ${task.completed ? 'cal-taskline--done' : task.priority === 'high' ? 'cal-taskline--high' : ''}`}>
                    {task.title}
                  </span>
                ))}
                {tasks.length > 1 && <span className="cal-more">+{tasks.length - 1} more</span>}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function WeekView({ anchor, weekStart, openDay }: { anchor: ISO; weekStart: 'monday' | 'sunday'; openDay: (d: ISO) => void }) {
  const { state } = useStore()
  const t = today()
  const days = useMemo(() => {
    const dow = weekdayOf(anchor)
    const offset = weekStart === 'monday' ? (dow + 6) % 7 : dow
    return Array.from({ length: 7 }, (_, i) => addDays(anchor, i - offset))
  }, [anchor, weekStart])

  return (
    <div className="cal-card">
      <div className="cal-grid">
        {days.map((date) => {
          const tasks = state.tasks.filter((x) => x.date === date)
          const pending = tasks.filter((x) => !x.completed)
          const { done, total } = dayHabits(state.habits, state.habitEntries, date)
          const isToday = date === t
          return (
            <button
              key={date}
              className={`cal-cell ${isToday ? 'cal-cell--today' : ''}`}
              style={{ minHeight: 150 }}
              onClick={() => openDay(date)}
            >
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, borderBottom: '1px solid var(--color-border-faint)', paddingBottom: 6 }}>
                <span className="text-caption text-muted">{formatShort(date).split(' ')[0]}</span>
                <span className="cal-cell__num" style={isToday ? undefined : { background: 'transparent' }}>{Number(date.slice(8))}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginTop: 4, overflow: 'hidden' }}>
                {total > 0 && (
                  <span className="text-caption text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Repeat size={11} /> {done}/{total}
                  </span>
                )}
                {tasks.map((task) => (
                  <span key={task.id} className={`cal-taskline ${task.completed ? 'cal-taskline--done' : task.priority === 'high' ? 'cal-taskline--high' : ''}`}>
                    {task.title}
                  </span>
                ))}
                {pending.length === 0 && tasks.length > 0 && (
                  <span className="text-caption text-success" style={{ fontWeight: 600 }}>All done</span>
                )}
                {tasks.length === 0 && total === 0 && (
                  <span className="text-caption text-faint">—</span>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function DayView({ anchor }: { anchor: ISO }) {
  const { state, actions } = useStore()
  const { openTaskEditor } = useUI()
  const tasks = state.tasks.filter((x) => x.date === anchor)
  const reminders = state.reminders.filter((x) => x.date === anchor)
  const notes = state.notes.filter((x) => x.date === anchor && !x.archived)
  const habits = state.habits.filter((h) => !h.archived && h.createdAt <= anchor)

  return (
    <div className="df-grid df-grid--dash">
      <Card>
        <div style={{ padding: 'var(--sp-4)' }}>
          <div className="text-h4" style={{ marginBottom: 12 }}>Tasks</div>
          {tasks.length === 0 && <div className="text-caption text-muted">No tasks on this day.</div>}
          <div className="df-list">
            {tasks.map((task) => (
              <div key={task.id} className="df-row" style={{ cursor: 'pointer' }} onClick={() => openTaskEditor(task.id)}>
                <button
                  className="df-checkbox"
                  style={{ width: 20, height: 20, flexShrink: 0, background: 'transparent' }}
                  onClick={(e) => { e.stopPropagation(); actions.toggleTask(task.id) }}
                  aria-label={`Toggle ${task.title}`}
                  aria-pressed={task.completed}
                >
                  <span className="df-checkbox__box" style={task.completed ? { background: 'var(--color-success)', borderColor: 'var(--color-success)' } : undefined}>
                    {task.completed && <CheckGlyph />}
                  </span>
                </button>
                <span style={{ flex: 1, fontSize: '0.875rem', fontWeight: 500, textDecoration: task.completed ? 'line-through' : 'none', color: task.completed ? 'var(--color-muted)' : 'var(--color-text)' }}>
                  {task.title}
                </span>
                {task.time && <span className="text-mono" style={{ color: 'var(--color-muted)' }}>{task.time}</span>}
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="df-stack">
        <Card>
          <div style={{ padding: 'var(--sp-4)' }}>
            <div className="text-h4" style={{ marginBottom: 10 }}>Habits</div>
            <div className="df-list">
              {habits.map((h) => {
                const done = isHabitDone(state.habitEntries, h.id, anchor)
                return (
                  <button key={h.id} className="df-row" style={{ cursor: 'pointer' }} onClick={() => actions.toggleHabit(anchor, h.id)}>
                    <span className={`df-habitcheck ${done ? 'df-habitcheck--on' : ''}`}>
                      {done && <CheckGlyph />}
                    </span>
                    <span style={{ fontSize: '0.875rem', color: done ? 'var(--color-muted)' : 'var(--color-text)' }}>{h.name}</span>
                  </button>
                )
              })}
              {habits.length === 0 && <div className="text-caption text-muted">No habits.</div>}
            </div>
          </div>
        </Card>

        <Card>
          <div style={{ padding: 'var(--sp-4)' }}>
            <div className="text-h4" style={{ marginBottom: 10 }}>Reminders</div>
            <div className="df-list">
              {reminders.map((r) => (
                <div key={r.id} className="df-row" style={{ padding: 'var(--sp-2) var(--sp-3)' }}>
                  <span className="text-mono" style={{ width: 52 }}>{r.time}</span>
                  <span style={{ flex: 1, fontSize: '0.875rem' }}>{r.title}</span>
                </div>
              ))}
              {reminders.length === 0 && <div className="text-caption text-muted">No reminders.</div>}
            </div>
          </div>
        </Card>

        <Card>
          <div style={{ padding: 'var(--sp-4)' }}>
            <div className="text-h4" style={{ marginBottom: 10 }}>Notes</div>
            <div className="df-list">
              {notes.map((n) => (
                <div key={n.id} style={{ padding: 'var(--sp-2) 0' }}>
                  <div className="text-small" style={{ fontWeight: 600 }}>{n.title}</div>
                  <div className="text-caption text-secondary" style={{ whiteSpace: 'pre-wrap', marginTop: 3 }}>{n.content}</div>
                </div>
              ))}
              {notes.length === 0 && <div className="text-caption text-muted">No notes.</div>}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

function weekRange(anchor: ISO, weekStart: 'monday' | 'sunday'): string {
  const dow = weekdayOf(anchor)
  const offset = weekStart === 'monday' ? (dow + 6) % 7 : dow
  const start = addDays(anchor, -offset)
  const end = addDays(anchor, 6 - offset)
  if (start.slice(5, 7) === end.slice(5, 7)) {
    return `${monthLabel(monthKey(start))} ${Number(start.slice(8))}–${Number(end.slice(8))}`
  }
  return `${formatShort(start)} – ${formatShort(end)}`
}
