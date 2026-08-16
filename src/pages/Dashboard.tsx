import { useMemo } from 'react'
import {
  CheckCircle2,
  ListTodo,
  Target,
  ChevronRight,
  Plus,
  Flame,
  CalendarDays,
  Circle,
  Check,
  TrendingUp,
} from 'lucide-react'
import { useStore } from '../store/store'
import { Card, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Progress } from '../components/ui/progress'
import { TaskRow } from '../components/common/TaskRow'
import { EmptyState } from '../components/ui/progress'
import { navigate } from '../router'
import { useUI } from '../components/common/uiContext'
import {
  formatShort,
  greeting,
  monthGrid,
  monthKey,
  monthLabel,
  monthStart,
  today,
  DAY_KEYS,
} from '../lib/date'
import {
  currentStreak,
  dayHabits,
  dayProgress,
  dayTasks,
  activitySeries,
  isHabitDone,
  tasksCompletedBetween,
  tasksCreatedBetween,
} from '../store/analytics'
import { HabitIcon } from '../components/common/HabitIcon'
import type { QuickAddType } from '../components/features/QuickAdd'

export function Dashboard({ onQuickAdd }: { onQuickAdd: (type: QuickAddType) => void }) {
  const { state, actions } = useStore()
  const { openDay } = useUI()
  const t = today()
  const month = monthKey(t)

  const monthTasks = tasksCreatedBetween(state.tasks, monthStart(month), t)
  const monthDone = tasksCompletedBetween(state.tasks, monthStart(month), t)
  const taskPct = monthTasks === 0 ? 0 : Math.round((monthDone / monthTasks) * 100)
  const name = state.settings.name || 'Alex'

  const day = useMemo(() => dayTasks(state.tasks, t), [state.tasks, t])
  const habits = useMemo(() => dayHabits(state.habits, state.habitEntries, t), [state.habits, state.habitEntries, t])
  const progress = useMemo(
    () => dayProgress(state.habits, state.habitEntries, state.tasks, t),
    [state.habits, state.habitEntries, state.tasks, t],
  )

  const bestStreak = useMemo(
    () =>
      state.habits
        .filter((h) => !h.archived)
        .reduce((best, h) => Math.max(best, currentStreak(state.habitEntries, h.id, t)), 0),
    [state.habits, state.habitEntries, t],
  )

  const pending = day.total - day.done
  const pct = Math.round(progress.pct * 100)

  const upcoming = useMemo(
    () =>
      state.tasks
        .filter((x) => !x.completed && x.date > t)
        .sort((a, b) => (a.date + (a.time ?? '')).localeCompare(b.date + (b.time ?? '')))
        .slice(0, 4),
    [state.tasks, t],
  )

  const weekly = useMemo(() => activitySeries(state.tasks, 7), [state.tasks])
  const maxWeekly = Math.max(1, ...weekly.map((w) => w.count))

  const greetingMessage = pending > 0
    ? `${pending} task${pending === 1 ? '' : 's'} left today.`
    : progress.total > 0 && pct >= 70
      ? `You're ${pct}% through today's plan.`
      : 'A fresh start — let\'s make it count.'

  return (
    <div className="df-page">
      {/* Hero */}
      <div className="df-pagehead" style={{ marginBottom: 'var(--sp-5)' }}>
        <div>
          <div className="text-caption text-muted" style={{ marginBottom: 2 }}>Friday, {monthLabel(month)} {new Date().getDate()}</div>
          <div className="text-h1" style={{ marginTop: 2 }}>
            {greeting()}, {name.split(' ')[0]}
          </div>
          <div className="text-body text-secondary" style={{ marginTop: 6 }}>{greetingMessage}</div>
        <div className="text-body text-secondary" style={{ marginTop: 2, fontSize: '0.875rem' }}>
          {taskPct > 0 && `${monthDone} of ${monthTasks} tasks completed this month`}</div>
        </div>
        <div className="df-pagehead__actions">
          <Button variant="secondary" onClick={() => onQuickAdd('task')}>
            <Plus size={16} /> New task
          </Button>
          <Button onClick={() => onQuickAdd('note')}>
            <Plus size={16} /> Add note
          </Button>
        </div>
      </div>

      <div className="df-grid df-grid--dash" style={{ marginBottom: 'var(--sp-4)' }}>
        {/* Today's focus */}
        <Card padded>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div>
              <div className="text-h4">Today's progress</div>
              <div className="text-caption text-muted" style={{ marginTop: 2 }}>
                {formatShort(t)} · {day.done + habits.done} of {day.total + habits.total} done
              </div>
            </div>
            <div className="text-display tabular" style={{ fontSize: '1.75rem', color: 'var(--color-primary)' }}>{pct}%</div>
          </div>
          <div style={{ marginTop: 14 }}>
            <Progress value={pct} tone={pct >= 70 ? 'success' : 'primary'} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginTop: 16 }}>
            <Stat icon={CheckCircle2} label="Completed" value={day.done + habits.done} tone="success" />
            <Stat icon={Circle} label="Pending" value={pending} tone="warning" />
            <Stat icon={Flame} label="Streak" value={bestStreak} tone="primary" suffix="d" />
          </div>
        </Card>

        {/* Today's tasks */}
        <Card>
          <CardHeader
            title="Today's tasks"
            sub={`${pending} remaining`}
            action={
              <Button size="sm" variant="ghost" onClick={() => navigate('tasks')}>
                View all <ChevronRight size={14} />
              </Button>
            }
          />
          <div style={{ padding: '0 var(--sp-4) var(--sp-4)' }}>
            {day.list.length === 0 ? (
              <EmptyState
                icon={<ListTodo size={24} />}
                title="Nothing planned today"
                desc="Add a task to get started."
                action={<Button size="sm" onClick={() => onQuickAdd('task')}><Plus size={14} /> Add task</Button>}
              />
            ) : (
              <div className="df-list">
                {day.list.slice(0, 5).map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    dense
                    onToggle={() => actions.toggleTask(task.id)}
                    onClick={() => openDay(t)}
                  />
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="df-grid df-grid--dash" style={{ marginBottom: 'var(--sp-4)' }}>
        {/* Monthly progress mini calendar */}
        <Card>
          <CardHeader
            title="Monthly progress"
            sub={monthLabel(month)}
            action={
              <Button size="sm" variant="ghost" onClick={() => navigate('tracker')}>
                Tracker <ChevronRight size={14} />
              </Button>
            }
          />
          <div style={{ padding: '0 var(--sp-5) var(--sp-5)' }}>
            <MiniMonthGrid
              month={month}
              habits={state.habits}
              entries={state.habitEntries}
              onDay={openDay}
            />
          </div>
        </Card>

        {/* Goals + upcoming */}
        <div className="df-stack">
          <Card>
            <CardHeader
              title="Goals"
              action={
                <Button size="sm" variant="ghost" onClick={() => navigate('goals')}>
                  Goals <ChevronRight size={14} />
                </Button>
              }
            />
            <div style={{ padding: '0 var(--sp-5) var(--sp-5)' }} className="df-stack" >
              {state.goals.length === 0 ? (
                <EmptyState icon={<Target size={22} />} title="No goals yet" desc="Set a monthly goal to track a habit with purpose." action={<Button size="sm" variant="secondary" onClick={() => onQuickAdd('goal')}>Create goal</Button>} />
              ) : (
                state.goals.slice(0, 3).map((g) => {
                  const p = Math.min(100, Math.round((g.currentDays / Math.max(1, g.targetDays)) * 100))
                  return (
                    <div key={g.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <span className="text-small" style={{ fontWeight: 550, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.title}</span>
                        <span className="text-caption text-muted tabular">{g.currentDays}/{g.targetDays}</span>
                      </div>
                      <div style={{ marginTop: 6 }}>
                        <Progress value={p} tone={p >= 70 ? 'success' : 'primary'} size="xs" />
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Coming up"
              action={
                <Button size="sm" variant="ghost" onClick={() => navigate('calendar')}>
                  Calendar <ChevronRight size={14} />
                </Button>
              }
            />
            <div style={{ padding: '0 var(--sp-5) var(--sp-4)' }}>
              {upcoming.length === 0 ? (
                <div className="text-caption text-muted" style={{ padding: '8px 0' }}>Nothing scheduled after today.</div>
              ) : (
                <div className="df-list">
                  {upcoming.map((task) => (
                    <div key={task.id} className="df-row" style={{ padding: 'var(--sp-2) var(--sp-3)', cursor: 'pointer' }} onClick={() => openDay(task.date)}>
                      <span className="text-mono" style={{ fontSize: '0.6875rem', color: 'var(--color-muted)', width: 40, flexShrink: 0 }}>{formatShort(task.date)}</span>
                      <span style={{ flex: 1, fontSize: '0.8125rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{task.title}</span>
                      {task.priority === 'high' && <span className="df-badge df-badge--danger" style={{ textTransform: 'none' }}>High</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Habits strip + analytics preview */}
      <div className="df-grid df-grid--dash">
        <Card>
          <CardHeader title="Today's habits" sub={`${habits.done} of ${habits.total}`} />
          <div style={{ padding: '0 var(--sp-4) var(--sp-4)' }}>
            {state.habits.filter((h) => !h.archived && h.createdAt <= t).length === 0 ? (
              <EmptyState icon={<CalendarDays size={22} />} title="No habits yet" desc="Create your first habit and start building a daily streak." action={<Button size="sm" onClick={() => onQuickAdd('habit')}><Plus size={14} /> Create habit</Button>} />
            ) : (
              <div className="df-list">
                {state.habits.filter((h) => !h.archived && h.createdAt <= t).map((h) => {
                  const done = isHabitDone(state.habitEntries, h.id, t)
                  const streak = currentStreak(state.habitEntries, h.id, t)
                  return (
                    <button
                      key={h.id}
                      className="df-row"
                      style={{ cursor: 'pointer', width: '100%' }}
                      onClick={() => actions.toggleHabit(t, h.id)}
                    >
                      <span
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          width: 32, height: 32, borderRadius: 'var(--radius-sm)', flexShrink: 0,
                          background: done ? h.color : 'var(--color-surface-3)', color: done ? '#fff' : h.color,
                        }}
                      >
                        <HabitIcon name={h.icon} size={15} />
                      </span>
                      <span style={{ flex: 1, textAlign: 'left', fontSize: '0.875rem', fontWeight: 500, color: done ? 'var(--color-muted)' : 'var(--color-text)' }}>
                        {h.name}
                      </span>
                      {streak > 0 && (
                        <span className="text-caption text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          <Flame size={12} /> {streak}
                        </span>
                      )}
                      <span className={`df-habitcheck ${done ? 'df-habitcheck--on' : ''}`} aria-hidden>
                        {done && <Check size={13} strokeWidth={3} />}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="This week"
            sub="Tasks completed"
            action={
              <Button size="sm" variant="ghost" onClick={() => navigate('analytics')}>
                <TrendingUp size={14} /> Analytics
              </Button>
            }
          />
          <div style={{ padding: 'var(--sp-3) var(--sp-4) var(--sp-5)' }}>
            <BarChart data={weekly} max={maxWeekly} />
          </div>
        </Card>
      </div>
    </div>
  )
}

function Stat({ icon: Icon, label, value, tone, suffix }: {
  icon: React.ElementType
  label: string
  value: number
  tone: 'success' | 'warning' | 'primary'
  suffix?: string
}) {
  const color = tone === 'success' ? 'var(--color-success)' : tone === 'warning' ? 'var(--color-warning)' : 'var(--color-primary)'
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color, fontSize: '0.75rem', fontWeight: 550 }}>
        <Icon size={13} /> {label}
      </span>
      <span className="text-h3 tabular" style={{ fontWeight: 650 }}>{value}{suffix}</span>
    </div>
  )
}

function MiniMonthGrid({ month, habits, entries, onDay }: {
  month: string
  habits: ReturnType<typeof useStore>['state']['habits']
  entries: ReturnType<typeof useStore>['state']['habitEntries']
  onDay: (date: string) => void
}) {
  const grid = monthGrid(month)
  const t = today()
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, marginBottom: 6 }}>
        {DAY_KEYS.slice(1).concat(DAY_KEYS[0]).map((d, i) => (
          <div key={i} className="text-caption" style={{ textAlign: 'center', color: 'var(--color-faint)', fontWeight: 600 }}>{d}</div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
        {grid.map((date, i) => {
          if (!date) return <div key={i} />
          const { done, total } = dayHabits(habits, entries, date)
          const pct = total === 0 ? 0 : done / total
          const isToday = date === t
          return (
            <button
              key={i}
              onClick={() => onDay(date)}
              aria-label={date}
              className="mini-day"
              style={{
                aspectRatio: '1',
                borderRadius: 'var(--radius-sm)',
                border: isToday ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border-faint)',
                background: pct === 1 ? 'var(--color-primary-soft-strong)' : pct > 0 ? 'var(--color-primary-soft)' : 'var(--color-surface-2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.75rem', fontWeight: isToday ? 650 : 500,
                color: isToday ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                cursor: 'pointer', position: 'relative',
              }}
            >
              {new Date(date).getDate()}
              {pct > 0 && pct < 1 && (
                <span style={{ position: 'absolute', bottom: 3, width: 14, height: 3, borderRadius: 2, background: 'var(--color-primary)', opacity: 0.55 }} />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function BarChart({ data, max }: { data: { date: string; count: number }[]; max: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 120 }}>
      {data.map((d) => {
        const h = d.count === 0 ? 3 : Math.max(8, (d.count / max) * 100)
        const isToday = d.date === today()
        return (
          <div key={d.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <span className="text-caption text-muted tabular">{d.count || ''}</span>
            <div
              style={{
                width: '100%', borderRadius: '6px 6px 2px 2px',
                height: `${h}%`,
                background: isToday ? 'var(--color-primary)' : d.count === 0 ? 'var(--color-surface-3)' : 'var(--color-primary-soft-strong)',
                transition: 'height 400ms var(--ease-out)',
              }}
            />
            <span className="text-caption" style={{ color: 'var(--color-faint)' }}>{formatShort(d.date)}</span>
          </div>
        )
      })}
    </div>
  )
}
