import { useEffect, useRef, useState } from 'react'
import { Scale, Flame, Beef, Droplets, Calculator } from 'lucide-react'
import { useStore } from '../../store/store'
import { Badge } from '../ui/display'
import { Field, Select } from '../ui/fields'
import { Segmented } from '../ui/Tabs'
import {
  ACTIVITY_OPTIONS,
  DEFAULT_PROFILE,
  GOAL_OPTIONS,
  activityFactor,
  bmiCategory,
  bmiOf,
  bmiScalePct,
  bmrOf,
  calorieTargetOf,
  profileIsValid,
  proteinTargetOf,
} from '../../lib/calculators'
import type { FitnessProfile, GoalKind, Sex } from '../../lib/calculators'

/** Smoothly eases a displayed number toward its target (skipped for reduced motion). */
function useAnimatedNumber(target: number, decimals = 0): string {
  const [display, setDisplay] = useState(target)
  const currentRef = useRef(target)

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      currentRef.current = target
      setDisplay(target)
      return
    }
    const from = currentRef.current
    if (from === target) return
    let raf = 0
    const start = performance.now()
    const duration = 450
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      const value = from + (target - from) * eased
      currentRef.current = value
      setDisplay(value)
      if (t < 1) raf = requestAnimationFrame(tick)
      else currentRef.current = target
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target])

  return display.toFixed(decimals)
}

export function FitnessCalculator() {
  const { state, actions } = useStore()
  const [profile, setProfile] = useState<FitnessProfile>(state.settings.fitnessProfile ?? DEFAULT_PROFILE)

  const update = (patch: Partial<FitnessProfile>) => {
    const next = { ...profile, ...patch }
    setProfile(next)
    actions.updateSettings({ fitnessProfile: next })
  }

  const valid = profileIsValid(profile)

  const bmi = valid ? bmiOf(profile.weightKg, profile.heightCm) : 0
  const bmr = valid ? Math.round(bmrOf(profile)) : 0
  const tdee = valid ? Math.round(bmrOf(profile) * activityFactor(profile.activity)) : 0
  const calories = valid ? calorieTargetOf(profile) : 0
  const protein = valid ? proteinTargetOf(profile) : 0

  // Macros: protein is fixed by goal, fat at 25% of calories, carbs fill the rest.
  const fatG = valid ? Math.round((calories * 0.25) / 9) : 0
  const carbG = valid ? Math.max(0, Math.round((calories - protein * 4 - calories * 0.25) / 4)) : 0
  const macroPct = (grams: number) => (calories > 0 ? Math.min(100, Math.round(((grams * 4) / calories) * 100)) : 0)

  const healthyMin = valid ? (18.5 * (profile.heightCm / 100) ** 2).toFixed(1) : ''
  const healthyMax = valid ? (24.9 * (profile.heightCm / 100) ** 2).toFixed(1) : ''
  const waterL = valid ? ((profile.weightKg * 35) / 1000).toFixed(1) : ''

  const bmiText = useAnimatedNumber(bmi, 1)
  const kcalText = useAnimatedNumber(calories)
  const proteinText = useAnimatedNumber(protein)

  return (
    <div className="df-calc-grid">
      {/* ---- Inputs ---- */}
      <section className="df-card" style={{ padding: 'var(--sp-5)', display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 34, height: 34, borderRadius: 'var(--radius-sm)', background: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}>
            <Calculator size={16} />
          </span>
          <div>
            <div style={{ fontWeight: 650 }}>Your body stats</div>
            <div className="text-caption text-muted">Saved to your account · results update live</div>
          </div>
        </div>

        <StatField label="Height" unit="cm" min={120} max={220} step={1} value={profile.heightCm} onChange={(v) => update({ heightCm: v })} />
        <StatField label="Weight" unit="kg" min={30} max={180} step={0.5} value={profile.weightKg} onChange={(v) => update({ weightKg: v })} />
        <StatField label="Age" unit="yrs" min={10} max={90} step={1} value={profile.age} onChange={(v) => update({ age: v })} />

        <Field label="Sex">
          <Segmented
            value={profile.sex}
            onChange={(id) => update({ sex: id as Sex })}
            options={[
              { id: 'male', label: 'Male' },
              { id: 'female', label: 'Female' },
            ]}
          />
        </Field>

        <Field label="Activity level">
          <Select value={profile.activity} onChange={(e) => update({ activity: e.target.value as typeof profile.activity })}>
            {ACTIVITY_OPTIONS.map((a) => (
              <option key={a.id} value={a.id}>{a.label}</option>
            ))}
          </Select>
        </Field>

        <Field label="Goal">
          <Segmented
            value={profile.goal}
            onChange={(id) => update({ goal: id as GoalKind })}
            options={GOAL_OPTIONS.map((g) => ({ id: g.id, label: g.label }))}
          />
        </Field>

        {!valid && (
          <p className="df-auth-error" style={{ margin: 0 }}>
            Height must be 90–250 cm, weight 25–300 kg and age 10–100 for results to compute.
          </p>
        )}
      </section>

      {/* ---- Results ---- */}
      <div className="df-stack" style={{ gap: 'var(--sp-4)' }}>
        <div className="df-card" style={{ padding: 'var(--sp-5)', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 34, height: 34, borderRadius: 'var(--radius-sm)', background: 'var(--color-surface-3)', color: 'var(--color-primary)' }}>
                <Scale size={16} />
              </span>
              <span style={{ fontWeight: 650 }}>Body Mass Index</span>
            </span>
            {valid && <Badge tone={bmiCategory(bmi).tone}>{bmiCategory(bmi).label}</Badge>}
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span className="text-h2 tabular" style={{ fontWeight: 700 }}>{valid ? bmiText : '—'}</span>
            <span className="text-caption text-muted">kg/m²</span>
          </div>

          <div className="df-calc-scale" role="img" aria-label={`BMI ${valid ? bmi.toFixed(1) : ''}, ${valid ? bmiCategory(bmi).label : ''}`}>
            <i style={{ left: `${valid ? bmiScalePct(bmi) : 0}%` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }} className="text-caption text-muted">
            <span>14</span><span>18.5</span><span>25</span><span>30</span><span>36</span>
          </div>

          {valid && (
            <p className="text-caption text-secondary" style={{ margin: 0 }}>
              Healthy weight for {profile.heightCm} cm:&nbsp;
              <strong className="tabular">{healthyMin} – {healthyMax} kg</strong>
            </p>
          )}
        </div>

        <div className="df-grid df-grid--2">
          <div className="df-card" style={{ padding: 'var(--sp-5)', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 34, height: 34, borderRadius: 'var(--radius-sm)', background: 'color-mix(in srgb, #f59e0b 15%, transparent)', color: '#f59e0b' }}>
                  <Flame size={16} />
                </span>
                <span style={{ fontWeight: 650 }}>Daily calories</span>
              </span>
              {valid && <Badge tone="neutral">{GOAL_OPTIONS.find((g) => g.id === profile.goal)?.label}</Badge>}
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span className="text-h2 tabular" style={{ fontWeight: 700 }}>{valid ? kcalText : '—'}</span>
              <span className="text-caption text-muted">kcal / day</span>
            </div>

            <dl className="df-calc-breakdown">
              <div><span className="k">BMR (at rest)</span><span className="v tabular">{valid ? bmr.toLocaleString() : '—'} kcal</span></div>
              <div><span className="k">With activity</span><span className="v tabular">{valid ? tdee.toLocaleString() : '—'} kcal</span></div>
              <div>
                <span className="k">Goal adjustment</span>
                <span className="v tabular">
                  {profile.goal === 'cut' ? '− 400' : profile.goal === 'bulk' ? '+ 300' : '± 0'} kcal
                </span>
              </div>
            </dl>

            <div className="df-macro">
              <MacroRow label="Protein" grams={protein} pct={macroPct(protein)} color="#10b981" />
              <MacroRow label="Carbs" grams={carbG} pct={macroPct(carbG)} color="#6366f1" />
              <MacroRow label="Fat" grams={fatG} pct={Math.round(25)} color="#f59e0b" />
            </div>
          </div>

          <div className="df-stack" style={{ gap: 'var(--sp-4)' }}>
            <div className="df-card" style={{ padding: 'var(--sp-5)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 34, height: 34, borderRadius: 'var(--radius-sm)', background: 'color-mix(in srgb, #10b981 15%, transparent)', color: '#10b981' }}>
                  <Beef size={16} />
                </span>
                <span style={{ fontWeight: 650 }}>Protein target</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span className="text-h2 tabular" style={{ fontWeight: 700 }}>{valid ? proteinText : '—'}</span>
                <span className="text-caption text-muted">g / day</span>
              </div>
              {valid && (
                <p className="text-caption text-secondary" style={{ margin: 0 }}>
                  {(GOAL_OPTIONS.find((g) => g.id === profile.goal)?.proteinPerKg ?? 1.6).toFixed(1)} g per kg ·{' '}
                  ≈ {Math.round(protein / 4)} g × 4 meals — build it from the Indian Diet tab.
                </p>
              )}
            </div>

            <div className="df-card" style={{ padding: 'var(--sp-5)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 34, height: 34, borderRadius: 'var(--radius-sm)', background: 'color-mix(in srgb, #06b6d4 15%, transparent)', color: '#06b6d4' }}>
                  <Droplets size={16} />
                </span>
                <span style={{ fontWeight: 650 }}>Water intake</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span className="text-h2 tabular" style={{ fontWeight: 700 }}>{valid ? waterL : '—'}</span>
                <span className="text-caption text-muted">L / day</span>
              </div>
              {valid && (
                <p className="text-caption text-secondary" style={{ margin: 0 }}>
                  ≈ 35 ml per kg body weight, more on workout days.
                </p>
              )}
            </div>
          </div>
        </div>

        <p className="df-calc-note">
          Estimates use the Mifflin-St Jeor equation and WHO BMI bands — population-level formulas, not medical advice. Adjust with a professional for specific health conditions.
        </p>
      </div>
    </div>
  )
}

function StatField({ label, unit, min, max, step, value, onChange }: {
  label: string
  unit: string
  min: number
  max: number
  step: number
  value: number
  onChange: (v: number) => void
}) {
  return (
    <div className="df-calc-stat">
      <div className="df-calc-stat__head">
        <span className="df-calc-stat__label">{label}</span>
        <span className="df-calc-stat__value">
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            aria-label={`${label} in ${unit}`}
          />
          <span className="df-calc-stat__unit">{unit}</span>
        </span>
      </div>
      <input
        type="range"
        className="df-calc-range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={`${label} slider`}
      />
    </div>
  )
}

function MacroRow({ label, grams, pct, color }: {
  label: string
  grams: number
  pct: number
  color: string
}) {
  return (
    <div className="df-macro__row">
      <span>{label}</span>
      <span className="df-macro__bar">
        <span style={{ width: `${pct}%`, background: color }} />
      </span>
      <span className="df-macro__g">{grams} g · {pct}%</span>
    </div>
  )
}
