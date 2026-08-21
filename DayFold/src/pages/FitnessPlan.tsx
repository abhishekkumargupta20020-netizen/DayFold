import { useState } from 'react'
import { Dumbbell, Salad, Clock, Leaf, Info, Scale, Calculator, Pencil, Check, Plus, Trash2, RotateCcw } from 'lucide-react'
import { useStore } from '../store/store'
import { Badge } from '../components/ui/display'
import { Segmented } from '../components/ui/Tabs'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/fields'
import { ExerciseFigure } from '../components/features/ExerciseFigure'
import { MealFigure } from '../components/features/MealFigure'
import { FitnessCalculator } from '../components/features/FitnessCalculator'
import { INDIAN_DIET, DIET_TIPS, defaultDay, defaultMealItems } from '../lib/fitnessData'
import type { CustomExercise, PlanDayCustom, CustomDietItem } from '../lib/fitnessData'
import { WEEKDAYS, today, weekdayOf } from '../lib/date'
import { uid } from '../lib/ids'

const DAY_COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#f43f5e', '#64748b']

const DAY_VARIANTS = ['push', 'pull', 'legs', 'core', 'upper', 'hiit'] as const

export function FitnessPlan() {
  const { state, actions } = useStore()
  const [tab, setTab] = useState('workouts')
  const [editing, setEditing] = useState(false)
  const todayIdx = (weekdayOf(today()) + 6) % 7

  const customPlan = state.settings.customPlan ?? {}
  const dayPlan = (d: number): PlanDayCustom => customPlan[d] ?? defaultDay(d)
  const isCustomized = (d: number) => customPlan[d] !== undefined
  const hasCustom = Object.keys(customPlan).length > 0

  const setDay = (d: number, patch: Partial<PlanDayCustom>) => {
    actions.updateSettings({ customPlan: { ...customPlan, [d]: { ...dayPlan(d), ...patch } } })
  }

  const addExercise = (d: number) => {
    setDay(d, { exercises: [...dayPlan(d).exercises, { id: uid('ex'), name: '', sets: '' }] })
  }

  const updateExercise = (d: number, id: string, patch: Partial<CustomExercise>) => {
    setDay(d, { exercises: dayPlan(d).exercises.map((ex) => (ex.id === id ? { ...ex, ...patch } : ex)) })
  }

  const removeExercise = (d: number, id: string) => {
    setDay(d, { exercises: dayPlan(d).exercises.filter((ex) => ex.id !== id) })
  }

  const resetDay = (d: number) => {
    const next = { ...customPlan }
    delete next[d]
    actions.updateSettings({ customPlan: next })
  }

  const resetAll = () => {
    actions.updateSettings({ customPlan: undefined, customDiet: undefined })
    setEditing(false)
  }

  const customDiet = state.settings.customDiet ?? {}
  const mealItemsFor = (mealId: string): CustomDietItem[] => customDiet[mealId] ?? defaultMealItems(mealId)
  const isMealCustomized = (mealId: string) => customDiet[mealId] !== undefined
  const hasCustomDiet = Object.keys(customDiet).length > 0

  const setMeal = (mealId: string, items: CustomDietItem[]) => {
    actions.updateSettings({ customDiet: { ...customDiet, [mealId]: items } })
  }

  const addDietItem = (mealId: string) => {
    setMeal(mealId, [...mealItemsFor(mealId), { id: uid('di'), name: '', protein: 0, portion: '' }])
  }

  const updateDietItem = (mealId: string, itemId: string, patch: Partial<CustomDietItem>) => {
    setMeal(mealId, mealItemsFor(mealId).map((it) => (it.id === itemId ? { ...it, ...patch } : it)))
  }

  const removeDietItem = (mealId: string, itemId: string) => {
    setMeal(mealId, mealItemsFor(mealId).filter((it) => it.id !== itemId))
  }

  const resetMeal = (mealId: string) => {
    const next = { ...customDiet }
    delete next[mealId]
    actions.updateSettings({ customDiet: next })
  }

  const todayPlan = dayPlan(todayIdx)
  const todayIsRest = todayPlan.exercises.length === 0

  return (
    <div className="df-page">
      <div className="df-pagehead">
        <div>
          <div className="df-pagehead__title">Fitness Plan</div>
          <div className="df-pagehead__sub">
            {editing ? 'Editing — changes save automatically' : 'Mon–Sat workout split · Indian high-protein diet'}
          </div>
        </div>
        <div className="df-pagehead__actions">
          {(tab === 'workouts' || tab === 'diet') && (
            <>
              {editing && (hasCustom || hasCustomDiet) && (
                <Button size="sm" variant="ghost" onClick={resetAll}>
                  <RotateCcw size={14} /> Restore defaults
                </Button>
              )}
              <Button size="sm" variant={editing ? 'primary' : 'secondary'} onClick={() => setEditing((v) => !v)}>
                {editing ? <Check size={14} /> : <Pencil size={14} />}
                {editing ? 'Done' : tab === 'workouts' ? 'Edit plan' : 'Edit diet'}
              </Button>
            </>
          )}
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { id: 'workouts', label: 'Workouts', icon: <Dumbbell size={14} /> },
              { id: 'diet', label: 'Indian Diet', icon: <Salad size={14} /> },
              { id: 'calc', label: 'Calculators', icon: <Calculator size={14} /> },
            ]}
          />
        </div>
      </div>

      {tab === 'workouts' && (
        <>
          <div className="df-card" style={{ padding: 'var(--sp-5)', display: 'flex', alignItems: 'center', gap: 'var(--sp-5)', marginBottom: 'var(--sp-4)' }}>
            <ExerciseFigure
              variant={todayIsRest ? 'rest' : DAY_VARIANTS[todayIdx < 6 ? todayIdx : 5]}
              size={110}
            />
            <div style={{ display: 'grid', gap: 2, minWidth: 0 }}>
              <div className="text-caption text-muted">Today · {WEEKDAYS[todayIdx]}</div>
              <div style={{ fontWeight: 650, fontSize: '1.0625rem' }}>{todayPlan.focus}</div>
              <div className="text-caption text-muted">
                {todayIsRest
                  ? 'Stretch, walk and sleep well — next session tomorrow.'
                  : `${todayPlan.duration} · ${todayPlan.exercises.length} exercises`}
              </div>
            </div>
          </div>

          <div className="df-grid df-grid--3">
            {Array.from({ length: 7 }, (_, d) => {
              const plan = dayPlan(d)
              const isToday = todayIdx === d
              const rest = plan.exercises.length === 0
              return (
                <div
                  key={d}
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
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <ExerciseFigure
                        variant={rest ? 'rest' : DAY_VARIANTS[d < 6 ? d : 5]}
                        size={40}
                        color={DAY_COLORS[d]}
                      />
                      <span style={{ fontWeight: 650 }}>{WEEKDAYS[d]}</span>
                    </span>
                    {isToday ? (
                      <Badge tone="primary">Today</Badge>
                    ) : !rest ? (
                      <Badge tone="neutral"><Clock size={11} style={{ marginRight: 4 }} />{plan.duration}</Badge>
                    ) : (
                      <Badge tone="neutral">Rest</Badge>
                    )}
                  </div>

                  {editing ? (
                    <div className="df-stack" style={{ gap: 8 }}>
                      <Input
                        value={plan.focus}
                        onChange={(e) => setDay(d, { focus: e.target.value })}
                        placeholder="Focus (e.g. Push day)"
                        aria-label={`${WEEKDAYS[d]} focus`}
                      />
                      <Input
                        value={plan.duration}
                        onChange={(e) => setDay(d, { duration: e.target.value })}
                        placeholder="Duration (e.g. 40 min)"
                        aria-label={`${WEEKDAYS[d]} duration`}
                        style={{ width: '60%' }}
                      />
                      <div className="df-stack" style={{ gap: 6 }}>
                        {plan.exercises.map((ex) => (
                          <div key={ex.id} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                            <Input
                              value={ex.name}
                              onChange={(e) => updateExercise(d, ex.id, { name: e.target.value })}
                              placeholder="Exercise"
                              aria-label="Exercise name"
                              style={{ flex: 1, minWidth: 0 }}
                            />
                            <Input
                              value={ex.sets}
                              onChange={(e) => updateExercise(d, ex.id, { sets: e.target.value })}
                              placeholder="3 × 10"
                              aria-label="Sets and reps"
                              style={{ width: 84, flexShrink: 0 }}
                            />
                            <button
                              className="df-iconbtn df-iconbtn--sm"
                              aria-label="Remove exercise"
                              onClick={() => removeExercise(d, ex.id)}
                              style={{ color: 'var(--color-faint)', flexShrink: 0 }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        ))}
                      </div>
                      <Button size="xs" variant="ghost" onClick={() => addExercise(d)}>
                        <Plus size={13} /> Add exercise
                      </Button>
                      {isCustomized(d) && (
                        <button className="df-linkbtn" onClick={() => resetDay(d)} style={{ justifySelf: 'start' }}>
                          <RotateCcw size={11} style={{ verticalAlign: -1 }} /> Reset this day
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="text-caption" style={{ color: DAY_COLORS[d], fontWeight: 600 }}>{plan.focus}</div>
                      {rest ? (
                        <p className="text-small text-muted" style={{ margin: 0 }}>
                          Recovery day — gentle stretching, an easy walk and a good night's sleep.
                        </p>
                      ) : (
                        <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 6 }}>
                          {plan.exercises.filter((ex) => ex.name.trim()).map((ex) => (
                            <li key={ex.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                              <span className="text-small">{ex.name}</span>
                              <span className="text-mono text-muted text-small" style={{ flexShrink: 0 }}>{ex.sets}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {isCustomized(d) && (
                        <span className="text-caption text-muted" style={{ marginTop: 'auto', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Pencil size={10} /> customized
                        </span>
                      )}
                    </>
                  )}
                </div>
              )
            })}
          </div>

          {!editing && (
            <p className="text-caption text-muted" style={{ marginTop: 'var(--sp-4)' }}>
              Want your own split? Hit <strong>Edit plan</strong> to rename days, swap exercises and set your own sets — it saves to your account.
            </p>
          )}
        </>
      )}

      {tab === 'diet' && (
        <>
          <div className="df-grid df-grid--2" style={{ marginBottom: 'var(--sp-4)' }}>
            {INDIAN_DIET.map((meal, i) => {
              const items = mealItemsFor(meal.id)
              return (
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
                {editing ? (
                  <div className="df-stack" style={{ gap: 12 }}>
                    {items.map((item) => (
                      <div key={item.id} className="df-stack" style={{ gap: 4 }}>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <button
                            className="df-iconbtn df-iconbtn--sm"
                            aria-label={item.veg === false ? 'Mark as vegetarian' : 'Mark as non-vegetarian'}
                            onClick={() => updateDietItem(meal.id, item.id, { veg: item.veg === false })}
                            style={{ color: item.veg === false ? 'var(--color-faint)' : '#10b981', flexShrink: 0 }}
                          >
                            <Leaf size={13} />
                          </button>
                          <Input
                            value={item.name}
                            onChange={(e) => updateDietItem(meal.id, item.id, { name: e.target.value })}
                            placeholder="Food item"
                            aria-label="Food item"
                            style={{ flex: 1, minWidth: 0 }}
                          />
                          <button
                            className="df-iconbtn df-iconbtn--sm"
                            aria-label="Remove item"
                            onClick={() => removeDietItem(meal.id, item.id)}
                            style={{ color: 'var(--color-faint)', flexShrink: 0 }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                        <div style={{ display: 'flex', gap: 6, paddingLeft: 28 }}>
                          <Input
                            type="number"
                            min={0}
                            value={item.protein}
                            onChange={(e) => {
                              const n = parseInt(e.target.value, 10)
                              updateDietItem(meal.id, item.id, { protein: Number.isNaN(n) ? 0 : n })
                            }}
                            placeholder="0"
                            aria-label="Protein grams"
                            style={{ width: 76, flexShrink: 0 }}
                          />
                          <Input
                            value={item.portion}
                            onChange={(e) => updateDietItem(meal.id, item.id, { portion: e.target.value })}
                            placeholder="Portion (raw weight)"
                            aria-label="Portion"
                            style={{ flex: 1, minWidth: 0 }}
                          />
                        </div>
                      </div>
                    ))}
                    <Button size="xs" variant="ghost" onClick={() => addDietItem(meal.id)}>
                      <Plus size={13} /> Add item
                    </Button>
                    {isMealCustomized(meal.id) && (
                      <button className="df-linkbtn" onClick={() => resetMeal(meal.id)} style={{ justifySelf: 'start' }}>
                        <RotateCcw size={11} style={{ verticalAlign: -1 }} /> Reset this meal
                      </button>
                    )}
                  </div>
                ) : (
                  <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 10 }}>
                    {items.filter((item) => item.name.trim()).map((item) => (
                      <li key={item.id} style={{ display: 'grid', gap: 3 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                          <span className="text-small" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                            <Leaf size={12} aria-label="Vegetarian" style={{ color: item.veg === false ? 'var(--color-faint)' : '#10b981', flexShrink: 0 }} />
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
                          </span>
                          <Badge tone={item.protein >= 18 ? 'success' : 'neutral'}>{item.protein}g protein</Badge>
                        </div>
                        <div className="text-caption text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, paddingLeft: 18 }}>
                          <Scale size={11} style={{ flexShrink: 0, opacity: 0.7 }} />
                          <span>{item.portion}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                {!editing && isMealCustomized(meal.id) && (
                  <span className="text-caption text-muted" style={{ marginTop: 'auto', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Pencil size={10} /> customized
                  </span>
                )}
              </div>
              )
            })}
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

      {tab === 'calc' && <FitnessCalculator />}
    </div>
  )
}
