import { useState } from 'react'
import { ChevronLeft, ChevronRight, Check, Sparkles, Dumbbell, Salad } from 'lucide-react'
import { useStore } from '../store/store'
import { Button } from '../components/ui/Button'
import { Input, Field } from '../components/ui/fields'
import { HABIT_ICONS, HabitIcon } from '../components/common/HabitIcon'
import { monthKey, today } from '../lib/date'
import { CHANNEL_IDS, CHANNEL_META, HABIT_COLORS, HABIT_PALETTE } from '../lib/constants'
import { FITNESS_WEEK, INDIAN_DIET } from '../lib/fitnessData'
import { navigate } from '../router'
import type { NotificationChannel } from '../store/types'

const STEPS = ['Welcome', 'Focus', 'Habits', 'Goals', 'Reminders', 'Done']

interface DraftHabit {
  name: string
  icon: string
  color: string
}

const colorOf = Object.fromEntries(HABIT_PALETTE.map((p) => [p.icon, p.color]))

const PRESETS: Record<string, DraftHabit[]> = {
  Fitness: [
    { name: 'Exercise', icon: 'Dumbbell', color: colorOf['Dumbbell'] },
    { name: 'Hydration', icon: 'Droplets', color: colorOf['Droplets'] },
  ],
  Study: [
    { name: 'Study', icon: 'BookOpen', color: colorOf['BookOpen'] },
    { name: 'Reading', icon: 'BookMarked', color: colorOf['BookMarked'] },
  ],
  Work: [
    { name: 'Deep work', icon: 'Code2', color: colorOf['Code2'] },
    { name: 'Meditation', icon: 'Sparkles', color: colorOf['Sparkles'] },
  ],
  Personal: [
    { name: 'Journal', icon: 'PenLine', color: colorOf['Wallet'] },
  ],
  Habits: [
    { name: 'New habit', icon: 'Star', color: colorOf['Dumbbell'] },
  ],
}

export function Onboarding() {
  const { actions } = useStore()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [areas, setAreas] = useState<string[]>([])
  const [habits, setHabits] = useState<DraftHabit[]>([])
  const [targets, setTargets] = useState<Record<number, number>>({})
  const [channels, setChannels] = useState<NotificationChannel[]>(['whatsapp'])

  const selectedHabits = habits.length ? habits : PRESETS[areas[0]] ?? []

  const addArea = (a: string) => {
    const next = areas.includes(a) ? areas.filter((x) => x !== a) : [...areas, a]
    setAreas(next)
    setHabits(next.flatMap((x) => PRESETS[x] ?? []))
  }

  const updateHabit = (i: number, patch: Partial<DraftHabit>) => {
    setHabits((h) => h.map((x, idx) => (idx === i ? { ...x, ...patch } : x)))
  }

  const canContinue =
    step === 0 ? true :
    step === 1 ? areas.length > 0 :
    step === 2 ? habits.length > 0 && habits.every((h) => h.name.trim()) :
    step === 3 ? true :
    step === 4 ? true : true

  const finish = () => {
    const month = monthKey(today())
    const finalName = name.trim() || 'Friend'
    actions.updateSettings({ name: finalName, onboarded: true })

    for (const h of habits) {
      if (!h.name.trim()) continue
      actions.addHabit({ name: h.name.trim(), icon: h.icon, color: h.color, archived: false })
    }
    // Goals are created against habit ids which we don't know yet — create independent goals.
    habits.forEach((h, i) => {
      const target = targets[i] ?? 20
      if (target > 0) {
        actions.addGoal({ title: `${h.name.trim()} — monthly`, targetDays: target, currentDays: 0, period: 'month', month, color: h.color })
      }
    })

    for (const ch of channels) {
      actions.setChannel(ch, { connected: true, value: ch === 'email' ? '' : '+91 XXXXX XXXXX' })
    }

    actions.notify({ kind: 'milestone', title: 'Welcome to Dayfold', body: `Your productivity system is ready, ${finalName.split(' ')[0]}.` })
  }

  const onContinue = () => {
    if (step === STEPS.length - 1) {
      finish()
      return
    }
    setStep((s) => s + 1)
  }

  return (
    <div className="onboard">
      <div className="onboard-card" style={{ maxHeight: '88vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
          <div className="df-sidebar__logo" style={{ width: 40, height: 40, borderRadius: 10 }}>
            <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
              <path d="M16 7.5 24.5 13v7L16 24.5 7.5 20v-7L16 7.5Z" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
              <path d="M11.5 15.5 15 19l5.5-7" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '1.0625rem', fontWeight: 650, letterSpacing: '-0.01em' }}>Day<span style={{ color: 'var(--color-primary)' }}>fold</span></div>
            <div className="text-caption text-muted">Set up your system</div>
          </div>
        </div>

        {step === 0 && (
          <Step>
            <h1 className="text-h1" style={{ fontSize: '1.75rem' }}>Let's build your productivity system.</h1>
            <p className="text-body text-secondary">A calm home for your habits, tasks, and daily planning. It takes about a minute.</p>
            <Field label="What should we call you?">
              <Input value={name} placeholder="e.g. Alex" onChange={(e) => setName(e.target.value)} autoFocus />
            </Field>
          </Step>
        )}

        {step === 1 && (
          <Step>
            <h1 className="text-h1" style={{ fontSize: '1.5rem' }}>What do you want to track?</h1>
            <p className="text-body text-secondary">Pick what matters. You can change this anytime.</p>
            <div style={{ display: 'grid', gap: 10 }}>
              {['Fitness', 'Study', 'Work', 'Personal', 'Habits'].map((a) => {
                const on = areas.includes(a)
                return (
                  <button
                    key={a}
                    onClick={() => addArea(a)}
                    className="df-row"
                    style={{
                      border: `1px solid ${on ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      background: on ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                      borderRadius: 'var(--radius-md)', minHeight: 48,
                    }}
                    aria-pressed={on}
                  >
                    <span style={{ flex: 1, textAlign: 'left', fontSize: '0.9375rem', fontWeight: 550, color: on ? 'var(--color-primary)' : 'var(--color-text)' }}>
                      {a}
                    </span>
                    <span className={`df-habitcheck ${on ? 'df-habitcheck--on' : ''}`} style={{ width: 22, height: 22 }}>
                      {on && <Check size={13} strokeWidth={3} />}
                    </span>
                  </button>
                )
              })}
            </div>
          </Step>
        )}

        {step === 2 && (
          <Step>
            <h1 className="text-h1" style={{ fontSize: '1.5rem' }}>Create your first habits</h1>
            <p className="text-body text-secondary">We picked a starting point — tweak the names and icons.</p>
            <div className="df-stack">
              {selectedHabits.map((h, i) => (
                <div key={i} className="df-card" style={{ padding: 'var(--sp-3)', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {Object.keys(HABIT_ICONS).slice(0, 8).map((icon) => (
                      <button
                        key={icon}
                        onClick={() => updateHabit(i, { icon })}
                        style={{
                          padding: 6, borderRadius: 6,
                          background: h.icon === icon ? 'var(--color-primary-soft)' : 'transparent',
                          color: h.icon === icon ? 'var(--color-primary)' : 'var(--color-muted)',
                        }}
                        aria-label={icon}
                        aria-pressed={h.icon === icon}
                      >
                        <HabitIcon name={icon} size={16} />
                      </button>
                    ))}
                  </div>
                  <Input value={h.name} onChange={(e) => updateHabit(i, { name: e.target.value })} style={{ flex: 1 }} aria-label={`Habit ${i + 1} name`} />
                  <div style={{ display: 'flex', gap: 4 }}>
                    {HABIT_COLORS.map((c) => (
                      <button key={c} onClick={() => updateHabit(i, { color: c })} style={{ width: 16, height: 16, borderRadius: '50%', background: c, border: h.color === c ? '2px solid var(--color-text)' : '2px solid transparent' }} aria-label={c} aria-pressed={h.color === c} />
                    ))}
                  </div>
                  {habits.length > 1 && (
                    <button onClick={() => setHabits((hs) => hs.filter((_, idx) => idx !== i))} aria-label="Remove habit" style={{ color: 'var(--color-muted)' }}>
                      <ChevronLeft size={16} />
                    </button>
                  )}
                </div>
              ))}
              <Button variant="ghost" onClick={() => setHabits((h) => [...h, { name: '', icon: 'Star', color: colorOf['Dumbbell'] }])}>
                + Add another habit
              </Button>
            </div>
          </Step>
        )}

        {step === 3 && (
          <Step>
            <h1 className="text-h1" style={{ fontSize: '1.5rem' }}>Set monthly goals</h1>
            <p className="text-body text-secondary">How many days per month do you want to hit each habit?</p>
            <div className="df-stack">
              {selectedHabits.map((h, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.875rem', fontWeight: 550 }}>
                    <span style={{ color: h.color }}><HabitIcon name={h.icon} size={15} /></span>
                    {h.name}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="range"
                      min={0}
                      max={31}
                      value={targets[i] ?? 20}
                      onChange={(e) => setTargets((m) => ({ ...m, [i]: Number(e.target.value) }))}
                      style={{ width: 160, accentColor: 'var(--color-primary)' }}
                      aria-label={`Goal days for ${h.name}`}
                    />
                    <span className="text-mono" style={{ width: 44, textAlign: 'right' }}>{(targets[i] ?? 20) ? `${targets[i] ?? 20}d` : 'Skip'}</span>
                  </div>
                </div>
              ))}
            </div>
          </Step>
        )}

        {step === 4 && (
          <Step>
            <h1 className="text-h1" style={{ fontSize: '1.5rem' }}>How should we remind you?</h1>
            <p className="text-body text-secondary">You'll still get in-app reminders. Add channels you use daily.</p>
            <div style={{ display: 'grid', gap: 10 }}>
              {CHANNEL_IDS.filter((c) => c !== 'inApp').map((c) => {
                const on = channels.includes(c)
                const label = CHANNEL_META.find((m) => m.id === c)?.label ?? c
                return (
                  <button key={c} onClick={() => setChannels((ch) => (on ? ch.filter((x) => x !== c) : [...ch, c]))} className="df-row" style={{ border: `1px solid ${on ? 'var(--color-primary)' : 'var(--color-border)'}`, borderRadius: 'var(--radius-md)', minHeight: 48, background: on ? 'var(--color-primary-soft)' : 'var(--color-surface)' }} aria-pressed={on}>
                    <span style={{ flex: 1, textAlign: 'left', fontSize: '0.9375rem', fontWeight: 550, color: on ? 'var(--color-primary)' : 'var(--color-text)' }}>{label}</span>
                    <span className={`df-habitcheck ${on ? 'df-habitcheck--on' : ''}`} style={{ width: 22, height: 22 }}>
                      {on && <Check size={13} strokeWidth={3} />}
                    </span>
                  </button>
                )
              })}
            </div>
          </Step>
        )}

        {step === 5 && (
          <Step>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 64, height: 64, borderRadius: 'var(--radius-lg)', background: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}>
                <Sparkles size={30} />
              </span>
            </div>
            <h1 className="text-h1" style={{ fontSize: '1.75rem', textAlign: 'center' }}>You're all set{name.trim() ? `, ${name.trim().split(' ')[0]}` : ''}.</h1>
            <p className="text-body text-secondary" style={{ textAlign: 'center' }}>
              {habits.length} habit{habits.length === 1 ? '' : 's'} ready · {Object.values(targets).filter((t) => t > 0).length} goals set · {channels.length + 1} notification channel{channels.length === 0 ? '' : 's'}
            </p>
            {areas.includes('Fitness') && (
              <div className="df-card" style={{ padding: 'var(--sp-4)', display: 'flex', flexDirection: 'column', gap: 10, borderColor: 'var(--color-primary)', textAlign: 'left' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 650 }}>
                  <span style={{ color: 'var(--color-primary)', display: 'inline-flex' }}><Dumbbell size={16} /></span>
                  Since you picked Fitness, here's your starter plan
                </div>
                <div className="text-small text-secondary">
                  {FITNESS_WEEK.map((d) => (
                    <div key={d.day} style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <span>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.day]}</span>
                      <span style={{ flex: 1, borderBottom: '1px dashed var(--color-border)', margin: 'auto 6px' }} />
                      <span>{d.focus.split(' — ')[1]}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, color: 'var(--color-muted)' }}>
                    <span>Sun</span>
                    <span style={{ flex: 1, borderBottom: '1px dashed var(--color-border)', margin: 'auto 6px' }} />
                    <span>Rest &amp; recovery</span>
                  </div>
                </div>
                <div className="text-small text-secondary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ color: '#10b981', display: 'inline-flex' }}><Salad size={14} /></span>
                  Plus an Indian high-protein meal guide — {INDIAN_DIET[0].items[0].name.toLowerCase()} to start your day.
                </div>
                <Button variant="secondary" onClick={() => { finish(); navigate('fitness') }}>
                  View your full fitness plan
                </Button>
              </div>
            )}
            <p className="text-caption text-muted" style={{ textAlign: 'center' }}>Your data stays on this device.</p>
          </Step>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 28 }}>
          <div className="onboard-dots" style={{ marginTop: 0 }}>
            {STEPS.map((s, i) => (
              <span key={s} className={i === step ? 'active' : 'idle'} />
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {step > 0 && (
              <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>
                <ChevronLeft size={15} /> Back
              </Button>
            )}
            <Button onClick={onContinue} disabled={!canContinue}>
              {step === STEPS.length - 1 ? 'Start using Dayfold' : 'Continue'} {step < STEPS.length - 1 && <ChevronRight size={15} />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Step({ children }: { children: React.ReactNode }) {
  return <div className="df-stack" style={{ gap: 'var(--sp-5)' }}>{children}</div>
}
