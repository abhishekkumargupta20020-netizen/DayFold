import { useMemo } from 'react'
import { Flame, BarChart3, CalendarCheck, Trophy } from 'lucide-react'
import { useStore } from '../store/store'
import { Card, CardHeader } from '../components/ui/Card'
import { Progress } from '../components/ui/progress'
import { HabitIcon } from '../components/common/HabitIcon'
import {
  activitySeries,
  bestStreak,
  dayHabits,
  habitHeatmap,
  habitRates,
  pct,
  productiveWeekday,
  tasksCompletedBetween,
  tasksCreatedBetween,
} from '../store/analytics'
import {
  addMonths,
  formatShort,
  monthDays,
  monthKey,
  monthLabel,
  monthStart,
  today,
} from '../lib/date'

export function Analytics() {
  const { state } = useStore()
  const t = today()
  const month = monthKey(t)

  const heat = useMemo(() => habitHeatmap(state.habits, state.habitEntries, 15, t), [state.habits, state.habitEntries, t])
  const weekly = useMemo(() => activitySeries(state.tasks, 28), [state.tasks])
  const rates = useMemo(() => habitRates(state.habits, state.habitEntries, 30, t), [state.habits, state.habitEntries, t])
  const weekdays = useMemo(() => productiveWeekday(state.tasks), [state.tasks])

  const monthTasks = tasksCreatedBetween(state.tasks, monthStart(month), t)
  const monthDone = tasksCompletedBetween(state.tasks, monthStart(month), t)
  const taskPct = monthTasks === 0 ? 0 : Math.round((monthDone / monthTasks) * 100)

  const monthTrend = useMemo(() => {
    const out: { label: string; pct: number }[] = []
    for (let i = 5; i >= 0; i--) {
      const m = monthKey(addMonths(t, -i))
      let done = 0
      let total = 0
      for (const date of monthDays(m)) {
        const { done: dh, total: th } = dayHabits(state.habits, state.habitEntries, date)
        if (th > 0) { done += dh; total += th }
      }
      out.push({ label: monthLabel(m).split(' ')[0].slice(0, 3), pct: Math.round(pct(done, total) * 100) })
    }
    return out
  }, [state.habits, state.habitEntries, t])

  const bestHabit = rates.length ? rates.reduce((a, b) => (b.rate > a.rate ? b : a), rates[0]) : null
  const bestDay = weekdays.reduce((a, b) => (b.count > a.count ? b : a), weekdays[0])

  return (
    <div className="df-page">
      <div className="df-pagehead">
        <div>
          <div className="df-pagehead__title">Analytics</div>
          <div className="df-pagehead__sub">Patterns in your habits and focus for {monthLabel(month)} {t}</div>
        </div>
      </div>

      {/* Stat strip */}
      <div className="df-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginBottom: 'var(--sp-4)' }}>
        <MiniStat icon={Trophy} label="Best habit" value={bestHabit?.habit.name ?? '??'} sub={bestHabit ? `${Math.round(bestHabit.rate * 100)}% last 30 days` : ''} />
        <MiniStat icon={Flame} label="Best streak" value={`${state.habits.reduce((b, h) => Math.max(b, bestStreak(state.habitEntries, h.id)), 0)}d`} sub="Longest run this year" />
        <MiniStat icon={CalendarCheck} label="Tasks done" value={`${monthDone}/${monthTasks}`} sub={`${taskPct}% this month`} />
        <MiniStat icon={BarChart3} label="Most productive" value={bestDay.day} sub={`${bestDay.count} tasks completed`} />
      </div>

      <div className="df-grid df-grid--dash" style={{ marginBottom: 'var(--sp-4)' }}>
        {/* Activity line */}
        <Card>
          <CardHeader title="Daily focus" sub="Tasks completed - last 28 days" />
          <div style={{ padding: 'var(--sp-3) var(--sp-4) var(--sp-5)' }}>
            <ActivityLine data={weekly} />
          </div>
        </Card>

        {/* Habit heatmap */}
        <Card>
          <CardHeader title="Consistency" sub="Daily habit completion - 15 weeks" />
          <div style={{ padding: 'var(--sp-3) var(--sp-4) var(--sp-5)' }}>
            <Heatmap data={heat} />
          </div>
        </Card>
      </div>

      <div className="df-grid df-grid--dash">
        {/* Habit rates */}
        <Card>
          <CardHeader title="Habit completion" sub="Last 30 days" />
          <div style={{ padding: '0 var(--sp-5) var(--sp-5)' }} className="df-stack">
            {rates.length === 0 && <div className="text-caption text-muted">No habits tracked yet.</div>}
            {rates.map((r) => (
              <div key={r.habit.id}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 'var(--radius-sm)', background: 'var(--color-surface-3)', color: r.habit.color, flexShrink: 0 }}>
                    <HabitIcon name={r.habit.icon} size={14} />
                  </span>
                  <span style={{ flex: 1, fontSize: '0.8125rem', fontWeight: 550 }}>{r.habit.name}</span>
                  <span className="text-caption text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <Flame size={11} /> {r.streak}d
                  </span>
                  <span className="text-small tabular" style={{ fontWeight: 650, width: 44, textAlign: 'right' }}>{Math.round(r.rate * 100)}%</span>
                </div>
                <div style={{ marginTop: 6 }}>
                  <Progress value={r.rate * 100} size="xs" tone={r.rate >= 0.7 ? 'success' : r.rate >= 0.4 ? 'warning' : 'primary'} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="df-stack">
          {/* Month trend */}
          <Card>
            <CardHeader title="Monthly trend" sub="Habit completion by month" />
            <div style={{ padding: 'var(--sp-3) var(--sp-4) var(--sp-5)' }}>
              <MonthBars data={monthTrend} />
            </div>
          </Card>

          {/* Weekday productivity */}
          <Card>
            <CardHeader title="Which day are you sharpest?" sub="Tasks completed by weekday" />
            <div style={{ padding: 'var(--sp-4) var(--sp-5) var(--sp-5)' }}>
              <WeekdayBars data={weekdays} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

function MiniStat({ icon: Icon, label, value, sub }: { icon: React.ElementType; label: string; value: string; sub: string }) {
  return (
    <Card padded style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 38, height: 38, borderRadius: 'var(--radius-md)', background: 'var(--color-primary-soft)', color: 'var(--color-primary)', flexShrink: 0 }}>
        <Icon size={18} />
      </span>
      <div style={{ minWidth: 0 }}>
        <div className="text-caption text-muted">{label}</div>
        <div className="text-small" style={{ fontWeight: 650, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</div>
        <div className="text-caption text-faint">{sub}</div>
      </div>
    </Card>
  )
}

function ActivityLine({ data }: { data: { date: string; count: number }[] }) {
  const W = 560
  const H = 150
  const max = Math.max(3, ...data.map((d) => d.count))
  const stepX = W / (data.length - 1)
  const y = (c: number) => H - 8 - (c / max) * (H - 24)
  const pts = data.map((d, i) => `${i * stepX},${y(d.count)}`).join(' ')
  const area = `0,${H} ${pts} ${W},${H}`
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 150 }} role="img" aria-label="Tasks completed per day">
        <polygon points={area} fill="var(--color-primary-soft)" />
        <polyline points={pts} fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {data.map((d, i) => (
          <circle key={d.date} cx={i * stepX} cy={y(d.count)} r={d.count > 0 ? 3 : 1.5} fill={d.count > 0 ? 'var(--color-primary)' : 'var(--color-border)'} />
        ))}
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6875rem', color: 'var(--color-faint)' }}>
        <span>{formatShort(data[0]?.date ?? '')}</span>
        <span>{formatShort(data[Math.floor(data.length / 2)]?.date ?? '')}</span>
        <span>{formatShort(data[data.length - 1]?.date ?? '')}</span>
      </div>
    </div>
  )
}

function Heatmap({ data }: { data: { date: string; level: number }[] }) {
  const weeks: { date: string; level: number }[][] = []
  for (let i = 0; i < data.length; i += 7) weeks.push(data.slice(i, i + 7))
  return (
    <div>
      <div className="heatmap" style={{ overflowX: 'auto', paddingBottom: 4 }}>
        {weeks.map((week, wi) => (
          <div key={wi} className="heatmap-col">
            {week.map((d) => (
              <span key={d.date} className={`heat-cell heat-cell--${d.level} ${d.date === today() ? 'heat-cell--today' : ''}`} title={d.date} />
            ))}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: '0.6875rem', color: 'var(--color-faint)' }}>
        Less
        <span className="heat-cell heat-cell--0" />
        <span className="heat-cell heat-cell--1" />
        <span className="heat-cell heat-cell--2" />
        <span className="heat-cell heat-cell--3" />
        <span className="heat-cell heat-cell--4" />
        More
      </div>
    </div>
  )
}

function MonthBars({ data }: { data: { label: string; pct: number }[] }) {
  if (!data || data.length === 0) return <div style={{ textAlign: 'center', color: 'var(--color-muted)', padding: '20px' }}>No habit data yet — add a habit to see the monthly trend.</div>
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 130 }}>
      {data.map((d) => (
        <div key={d.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <span className="text-caption tabular" style={{ color: 'var(--color-muted)' }}>{d.pct}%</span>
          <div style={{ width: '100%', borderRadius: '6px 6px 2px 2px', background: d.pct >= 70 ? 'var(--color-success)' : 'var(--color-primary)', height: `${Math.max(3, d.pct)}%`, opacity: d.pct === 0 ? 0.15 : 1, transition: 'height 400ms var(--ease-out)' }} />
          <span className="text-caption" style={{ color: 'var(--color-faint)' }}>{d.label}</span>
        </div>
      ))}
    </div>
  )
}

function WeekdayBars({ data }: { data: { day: string; count: number }[] }) {
  if (!data || data.length === 0) return <div style={{ textAlign: 'center', color: 'var(--color-muted)', padding: '20px' }}>No task data yet — complete a task to see weekly patterns.</div>
  const max = Math.max(1, ...data.map((d) => d.count))
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 110 }}>
      {data.map((d) => {
        const isBest = d.count === max && d.count > 0
        return (
          <div key={d.day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
            <span className="text-caption tabular" style={{ color: 'var(--color-muted)' }}>{d.count || ''}</span>
            <div style={{ width: '100%', maxWidth: 30, borderRadius: '6px 6px 2px 2px', height: `${Math.max(3, (d.count / max) * 100)}%`, background: isBest ? 'var(--color-success)' : 'var(--color-primary-soft-strong)', transition: 'height 400ms var(--ease-out)' }} />
            <span className="text-caption" style={{ color: 'var(--color-faint)', fontWeight: isBest ? 650 : 400 }}>{d.day}</span>
          </div>
        )
      })}
    </div>
  )
}