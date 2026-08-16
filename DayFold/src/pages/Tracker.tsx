import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, CalendarDays, Flame, Check } from 'lucide-react'
import { useStore } from '../store/store'
import { useToast } from '../components/ui/Toast'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Progress } from '../components/ui/progress'
import { EmptyState } from '../components/ui/progress'
import { HabitIcon } from '../components/common/HabitIcon'
import { useUI } from '../components/common/uiContext'
import {
  addMonths,
  isWeekend,
  monthDays,
  monthKey,
  monthLabel,
  today,
  weekdayOf,
  weekdayShortName,
} from '../lib/date'
import {
  dayHabits,
  isHabitDone,
  monthHabitProgress,
  bestStreak,
  habitMonthlyRate,
} from '../store/analytics'
import type { ISO } from '../lib/date'
import type { QuickAddType } from '../components/features/QuickAdd'

export function Tracker({ onQuickAdd }: { onQuickAdd: (type: QuickAddType) => void }) {
  const { state, actions } = useStore()
  const { toast } = useToast()
  const { openDay } = useUI()
  const [month, setMonth] = useState(() => monthKey(today()))
  const [selected, setSelected] = useState<ISO | null>(null)

  const days: ISO[] = useMemo(() => monthDays(month), [month])

  const active = state.habits.filter((h) => !h.archived)
  const monthly = monthHabitProgress(state.habits, state.habitEntries, month)

  const nav = (delta: number) => setMonth((m) => monthKey(addMonths(m, delta)))

  const toggle = (date: ISO, habitId: string) => {
    actions.toggleHabit(date, habitId)
    const nowDone = !isHabitDone(state.habitEntries, habitId, date)
    if (nowDone && date === today()) toast('Habit completed')
  }

  const goToday = () => setMonth(monthKey(today()))

  const best = useMemo(
    () => state.habits.reduce((b, h) => Math.max(b, bestStreak(state.habitEntries, h.id)), 0),
    [state.habits, state.habitEntries],
  )

  const weekStart = state.settings.weekStart

  return (
    <div className="df-page">
      <div className="df-pagehead">
        <div>
          <div className="df-pagehead__title">Monthly Tracker</div>
          <div className="df-pagehead__sub">
            {active.length} habit{active.length === 1 ? '' : 's'} · {monthly.pct >= 0.7 ? 'Strong month — keep going.' : 'Tap a day to check in.'}
          </div>
        </div>
        <div className="df-pagehead__actions">
          <Button variant="secondary" onClick={() => onQuickAdd('habit')}>+ New habit</Button>
        </div>
      </div>

      {active.length === 0 ? (
        <Card>
          <EmptyState
            icon={<CalendarDays size={24} />}
            title="No habits yet"
            desc="Create your first habit and start building a daily streak."
            action={<Button onClick={() => onQuickAdd('habit')}>Create habit</Button>}
          />
        </Card>
      ) : (
        <div className="tracker-card">
          {/* Toolbar */}
          <div className="tracker-toolbar">
            <div className="tracker-nav">
              <Button size="sm" variant="subtle" onClick={() => nav(-1)} aria-label="Previous month">
                <ChevronLeft size={16} />
              </Button>
              <span className="text-h4" style={{ minWidth: 160, textAlign: 'center' }}>{monthLabel(month)}</span>
              <Button size="sm" variant="subtle" onClick={() => nav(1)} aria-label="Next month">
                <ChevronRight size={16} />
              </Button>
              <Button size="sm" variant="ghost" onClick={goToday}>Today</Button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span className="text-caption text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Flame size={13} /> Best streak: <b className="text-text">{best}d</b>
              </span>
            </div>
          </div>

          {/* Desktop grid */}
          <div className="tracker-desktop">
            <TrackerGrid
              days={days}
              month={month}
              weekStart={weekStart}
              selected={selected}
              onSelect={setSelected}
              onOpenDay={openDay}
              onToggle={toggle}
            />
          </div>

          {/* Mobile */}
          <div className="tracker-mobile">
            <MobileTracker
              days={days}
              month={month}
              onOpenDay={openDay}
              onToggle={toggle}
            />
          </div>

          {/* Summary */}
          <div className="tracker-summary">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 200 }}>
              <span className="text-caption text-muted" style={{ whiteSpace: 'nowrap' }}>Monthly completion</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                <Progress value={monthly.pct * 100} tone={monthly.pct >= 0.7 ? 'success' : 'primary'} size="sm" />
                <span className="text-small tabular" style={{ fontWeight: 650 }}>{Math.round(monthly.pct * 100)}%</span>
              </div>
            </div>
            <div className="tracker-summary__days" aria-hidden>
              {days.map((d) => {
                const { done, total } = dayHabits(state.habits, state.habitEntries, d)
                const pct = total === 0 ? 0 : done / total
                return (
                  <div
                    key={d}
                    className={`tracker-summary__bar ${pct === 1 ? 'tracker-summary__bar--full' : ''}`}
                    style={{ height: pct === 0 ? 4 : Math.max(5, pct * 34) }}
                    title={d}
                  />
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Week legend */}
      <div style={{ display: 'flex', gap: 16, marginTop: 14, fontSize: '0.75rem', color: 'var(--color-muted)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span className="df-habitcheck" style={{ width: 14, height: 14, borderRadius: 4 }} /> Pending
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span className="df-habitcheck df-habitcheck--on" style={{ width: 14, height: 14, borderRadius: 4, background: 'var(--color-primary)', borderColor: 'var(--color-primary)' }} /> Completed
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 14, height: 14, borderRadius: 4, boxShadow: 'inset 0 0 0 1.5px var(--color-primary)' }} /> Today
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 14, height: 14, borderRadius: 4, background: 'var(--color-bg-tint)' }} /> Weekend
        </span>
      </div>
    </div>
  )
}

function TrackerGrid({ days, month, weekStart, selected, onSelect, onOpenDay, onToggle }: {
  days: ISO[]
  month: string
  weekStart: 'monday' | 'sunday'
  selected: ISO | null
  onSelect: (d: ISO) => void
  onOpenDay: (d: ISO) => void
  onToggle: (d: ISO, habitId: string) => void
}) {
  const { state } = useStore()
  const active = state.habits.filter((h) => !h.archived)
  const t = today()

  return (
    <div className="tracker-scroll">
      <div
        className="tracker-grid"
        style={{ gridTemplateColumns: `minmax(150px,190px) repeat(${days.length}, 46px)` }}
      >
        <div className="tracker-habit-head">Habits</div>
        {days.map((d) => {
          const dow = weekdayOf(d)
          const label = weekStart === 'monday' ? weekdayShortName(dow === 0 ? 6 : dow - 1) : weekdayShortName(dow)
          return (
            <button
              key={d}
              className={`tracker-cell-head ${isWeekend(d) ? 'tracker-cell-head--weekend' : ''}`}
              onClick={() => onOpenDay(d)}
              aria-label={`Open ${d}`}
            >
              <span style={{ color: isWeekend(d) ? 'var(--color-faint)' : 'var(--color-muted)' }}>{label}</span>
              <span className={`tabular ${d === t ? 'today-num' : ''}`} style={{ fontSize: '0.8125rem', fontWeight: 650, color: d === t ? 'var(--color-primary)' : undefined }}>
                {Number(d.slice(8))}
              </span>
            </button>
          )
        })}

        {active.flatMap((h) => {
          const { done, total } = habitMonthlyRate(state.habitEntries, h.id, month)
          return [
            <div key={`${h.id}-name`} className="tracker-habit">
              <span style={{ color: h.color, display: 'inline-flex', flexShrink: 0 }}><HabitIcon name={h.icon} size={15} /></span>
              <span className="tracker-habit__name">{h.name}</span>
              <span className="tracker-habit__rate tabular">{total ? `${Math.round((done / total) * 100)}%` : '—'}</span>
            </div>,
            ...days.map((d) => {
              const doneNow = isHabitDone(state.habitEntries, h.id, d)
              const isSelected = selected === d
              const isToday = d === t
              return (
                <button
                  key={d}
                  className={`tracker-cell ${doneNow ? 'tracker-cell--done' : 'tracker-cell--pending'} ${isWeekend(d) ? 'tracker-cell--weekend' : ''} ${isToday ? 'tracker-cell--today' : ''} ${isSelected ? 'tracker-cell--selected' : ''}`}
                  onClick={() => {
                    onSelect(d)
                    onToggle(d, h.id)
                  }}
                  aria-label={`${h.name}, ${d}, ${doneNow ? 'completed' : 'not completed'}`}
                  aria-pressed={doneNow}
                >
                  <span className="tracker-mark" aria-hidden>
                    {doneNow && <Check size={14} strokeWidth={3.2} />}
                  </span>
                </button>
              )
            }),
          ]
        })}
      </div>
    </div>
  )
}

function MobileTracker({ days, month, onOpenDay, onToggle }: {
  days: ISO[]
  month: string
  onOpenDay: (d: ISO) => void
  onToggle: (d: ISO, habitId: string) => void
}) {
  const { state, actions } = useStore()
  const { toast } = useToast()
  const t = today()
  const active = state.habits.filter((h) => !h.archived)
  const { done, total } = dayHabits(state.habits, state.habitEntries, t)
  const pct = total === 0 ? 0 : Math.round((done / total) * 100)

  return (
    <div className="df-stack" style={{ padding: 'var(--sp-4)' }}>
      <div className="df-card" style={{ padding: 'var(--sp-4)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span className="text-small" style={{ fontWeight: 600 }}>{monthLabel(month)} progress</span>
          <span className="text-small tabular" style={{ fontWeight: 650 }}>{pct}%</span>
        </div>
        <Progress value={pct} tone={pct >= 70 ? 'success' : 'primary'} />
      </div>

      <div className="text-caption" style={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-muted)' }}>
        Today's habits
      </div>
      <div className="df-list">
        {active.map((h) => {
          const doneNow = isHabitDone(state.habitEntries, h.id, t)
          return (
            <button
              key={h.id}
              className="df-row"
              style={{ cursor: 'pointer', minHeight: 46 }}
              onClick={() => {
                actions.toggleHabit(t, h.id)
                if (!doneNow) toast('Habit completed')
              }}
            >
              <span
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: 34, height: 34, borderRadius: 'var(--radius-sm)', flexShrink: 0,
                  background: doneNow ? h.color : 'var(--color-surface-3)', color: doneNow ? '#fff' : h.color,
                }}
              >
                <HabitIcon name={h.icon} size={16} />
              </span>
              <span style={{ flex: 1, textAlign: 'left', fontSize: '0.9375rem', fontWeight: 500, color: doneNow ? 'var(--color-muted)' : 'var(--color-text)' }}>
                {h.name}
              </span>
              <span className={`df-habitcheck ${doneNow ? 'df-habitcheck--on' : ''}`} aria-hidden>
                {doneNow && <Check size={13} strokeWidth={3} />}
              </span>
            </button>
          )
        })}
      </div>

      <div className="text-caption" style={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-muted)', marginTop: 8 }}>
        Full month
      </div>
      <div className="tracker-card">
        <div className="tracker-scroll" style={{ maxHeight: 'none' }}>
          <div className="tracker-grid" style={{ gridTemplateColumns: `minmax(140px,150px) repeat(${days.length}, 44px)` }}>
            <div className="tracker-habit-head">Habits</div>
            {days.map((d) => (
              <button key={d} className="tracker-cell-head" onClick={() => onOpenDay(d)} aria-label={`Open ${d}`}>
                <span className="tabular" style={{ fontWeight: 600, color: d === t ? 'var(--color-primary)' : undefined }}>{Number(d.slice(8))}</span>
              </button>
            ))}
            {active.flatMap((h) => [
              <div key={`${h.id}-m`} className="tracker-habit">
                <HabitIcon name={h.icon} size={15} />
              </div>,
              ...days.map((d) => {
                const doneNow = isHabitDone(state.habitEntries, h.id, d)
                return (
                  <button
                    key={d}
                    className={`tracker-cell ${doneNow ? 'tracker-cell--done' : 'tracker-cell--pending'} ${d === t ? 'tracker-cell--today' : ''}`}
                    onClick={() => onToggle(d, h.id)}
                    aria-label={`${h.name}, ${d}`}
                    aria-pressed={doneNow}
                  >
                    <span className="tracker-mark" aria-hidden>
                      {doneNow && <Check size={14} strokeWidth={3.2} />}
                    </span>
                  </button>
                )
              }),
            ])}
          </div>
        </div>
      </div>
    </div>
  )
}
