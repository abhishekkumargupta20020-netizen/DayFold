import { useState } from 'react'
import { Dumbbell, Salad, Clock, Leaf, Info } from 'lucide-react'
import { Badge } from '../components/ui/display'
import { Segmented } from '../components/ui/Tabs'
import { ExerciseFigure } from '../components/features/ExerciseFigure'
import { MealFigure } from '../components/features/MealFigure'
import { FITNESS_WEEK, INDIAN_DIET, DIET_TIPS } from '../lib/fitnessData'
import { WEEKDAYS, today, weekdayOf } from '../lib/date'

const DAY_COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#f43f5e']

const DAY_VARIANTS = ['push', 'pull', 'legs', 'core', 'upper', 'hiit'] as const

export function FitnessPlan() {
  const [tab, setTab] = useState('workouts')
  const todayIdx = (weekdayOf(today()) + 6) % 7

  return (
    <div className="df-page">
      <div className="df-pagehead">
        <div>
          <div className="df-pagehead__title">Fitness Plan</div>
          <div className="df-pagehead__sub">Mon–Sat workout split · Indian high-protein diet</div>
        </div>
        <div className="df-pagehead__actions">
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { id: 'workouts', label: 'Workouts', icon: <Dumbbell size={14} /> },
              { id: 'diet', label: 'Indian Diet', icon: <Salad size={14} /> },
            ]}
          />
        </div>
      </div>

      {tab === 'workouts' ? (
        <>
          <div className="df-card" style={{ padding: 'var(--sp-5)', display: 'flex', alignItems: 'center', gap: 'var(--sp-5)', marginBottom: 'var(--sp-4)' }}>
            <ExerciseFigure variant={todayIdx < 6 ? DAY_VARIANTS[todayIdx] : 'rest'} size={110} />
            <div style={{ display: 'grid', gap: 2, minWidth: 0 }}>
              <div className="text-caption text-muted">Today · {WEEKDAYS[todayIdx]}</div>
              <div style={{ fontWeight: 650, fontSize: '1.0625rem' }}>
                {todayIdx < 6 ? FITNESS_WEEK[todayIdx].focus : 'Rest & recovery'}
              </div>
              <div className="text-caption text-muted">
                {todayIdx < 6
                  ? `${FITNESS_WEEK[todayIdx].duration} · ${FITNESS_WEEK[todayIdx].exercises.length} exercises`
                  : 'Stretch, walk and sleep well — next session tomorrow.'}
              </div>
            </div>
          </div>
          <div className="df-grid df-grid--3">
            {FITNESS_WEEK.map((d) => {
              const isToday = todayIdx === d.day
              return (
                <div
                  key={d.day}
                  className="df-card"
                  style={{
                    padding: 'var(--sp-5)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    borderColor: isToday ? 'var(--color-primary)' : undefined,
                    background: isToday ? 'var(--color-primary-soft)' : undefined,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                      <ExerciseFigure variant={DAY_VARIANTS[d.day]} size={40} color={DAY_COLORS[d.day]} />
                      <span style={{ fontWeight: 650 }}>{WEEKDAYS[d.day]}</span>
                    </span>
                    {isToday ? <Badge tone="primary">Today</Badge> : <Badge tone="neutral"><Clock size={11} style={{ marginRight: 4 }} />{d.duration}</Badge>}
                  </div>

                  <div className="text-caption" style={{ color: DAY_COLORS[d.day], fontWeight: 600 }}>{d.focus}</div>

                  <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 6 }}>
                    {d.exercises.map((ex) => (
                      <li key={ex.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                        <span className="text-small">{ex.name}</span>
                        <span className="text-mono text-muted text-small" style={{ flexShrink: 0 }}>{ex.sets}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}

            <div className="df-card" style={{ padding: 'var(--sp-5)', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                  <ExerciseFigure variant="rest" size={40} />
                  <span style={{ fontWeight: 650 }}>Sunday</span>
                </span>
                {(todayIdx === 6) && <Badge tone="primary">Today</Badge>}
              </div>
              <div className="text-caption text-muted" style={{ fontWeight: 600 }}>Rest &amp; Recovery</div>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 6 }} className="text-small">
                <li>Gentle stretching or yoga — 15 min</li>
                <li>Easy walk — 20 min</li>
                <li>Sleep 7–8 hours, stay hydrated</li>
              </ul>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="df-grid df-grid--2" style={{ marginBottom: 'var(--sp-4)' }}>
            {INDIAN_DIET.map((meal, i) => (
              <div
                key={meal.id}
                className="df-card df-enter"
                style={{ padding: 'var(--sp-5)', display: 'flex', flexDirection: 'column', gap: 12, animationDelay: `${i * 80}ms` }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                    <MealFigure variant={meal.id} size={40} />
                    <span style={{ fontWeight: 650 }}>{meal.label}</span>
                  </span>
                  <Badge tone="neutral">{meal.time}</Badge>
                </div>
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
                  {meal.items.map((item) => (
                    <li key={item.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <span className="text-small" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                        <Leaf size={12} aria-label="Vegetarian" style={{ color: item.veg === false ? 'var(--color-faint)' : '#10b981', flexShrink: 0 }} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
                      </span>
                      <Badge tone={item.protein >= 18 ? 'success' : 'neutral'}>{item.protein}g protein</Badge>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="df-card df-enter" style={{ padding: 'var(--sp-5)', display: 'flex', gap: 12, animationDelay: '320ms' }}>
            <span className="dfx-pulse" style={{ color: 'var(--color-primary)', flexShrink: 0, marginTop: 2 }}><Info size={16} /></span>
            <div className="df-stack" style={{ gap: 6 }}>
              <div className="text-small" style={{ fontWeight: 650 }}>Tips to get more protein, the Indian way</div>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 4 }} className="text-small text-secondary">
                {DIET_TIPS.map((tip) => <li key={tip}>{tip}</li>)}
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
