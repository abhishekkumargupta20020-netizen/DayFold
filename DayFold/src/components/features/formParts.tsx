import { Check } from 'lucide-react'
import { Field, Select } from '../ui/fields'
import { useStore } from '../../store/store'
import { HABIT_ICON_NAMES, HabitIcon } from '../common/HabitIcon'
import { today } from '../../lib/date'
import { CHANNEL_IDS, CHANNEL_META, HABIT_COLORS, PRIORITY_LABELS } from '../../lib/constants'
import type { NotificationChannel, Priority, Repeat } from '../../store/types'

export function PrioritySelect({ value, onChange, label = 'Priority' }: {
  value: Priority
  onChange: (v: Priority) => void
  label?: string
}) {
  return (
    <Field label={label}>
      <SegmentedButtons
        value={value}
        onChange={onChange as (v: string) => void}
        options={(['low', 'medium', 'high'] as Priority[]).map((id) => ({ id, label: PRIORITY_LABELS[id] }))}
      />
    </Field>
  )
}

export function RepeatSelect({ value, onChange }: { value: Repeat; onChange: (v: Repeat) => void }) {
  return (
    <Field label="Repeat">
      <Select value={value} onChange={(e) => onChange(e.target.value as Repeat)}>
        <option value="none">Doesn't repeat</option>
        <option value="daily">Daily</option>
        <option value="weekdays">Weekdays</option>
        <option value="weekly">Weekly</option>
        <option value="monthly">Monthly</option>
      </Select>
    </Field>
  )
}

export function CategorySelect({ value, onChange, allowNone }: {
  value: string
  onChange: (v: string) => void
  allowNone?: boolean
}) {
  const { state } = useStore()
  return (
    <Field label="Category">
      <Select value={value} onChange={(e) => onChange(e.target.value)}>
        {allowNone && <option value="">None</option>}
        {state.settings.categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
        <option value="__add__">+ New category…</option>
      </Select>
    </Field>
  )
}

export function ChannelPicker({ value, onChange }: {
  value: NotificationChannel[]
  onChange: (v: NotificationChannel[]) => void
}) {
  const { state } = useStore()
  const toggle = (c: NotificationChannel) => {
    if (!state.settings.channels[c]?.connected) return
    onChange(value.includes(c) ? value.filter((x) => x !== c) : [...value, c])
  }
  return (
    <div style={{ display: 'grid', gap: 'var(--sp-1)' }}>
      <div className="df-field__label" style={{ marginBottom: 2 }}>Notify me via</div>
      {CHANNEL_IDS.map((c) => {
        const connected = state.settings.channels[c]?.connected
        const meta = CHANNEL_META.find((m) => m.id === c)
        return (
          <label key={c} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.8125rem', color: connected ? 'var(--color-text)' : 'var(--color-faint)', cursor: connected ? 'pointer' : 'not-allowed' }}>
            <input
              type="checkbox"
              checked={value.includes(c)}
              disabled={!connected}
              onChange={() => toggle(c)}
              style={{ accentColor: 'var(--color-primary)', width: 15, height: 15 }}
            />
            <span style={{ width: 56 }}>{meta?.label}</span>
            {!connected && <span className="text-caption text-faint">Connect in Settings</span>}
            {connected && <span className="text-caption text-success" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}><Check size={11} /> Connected</span>}
          </label>
        )
      })}
    </div>
  )
}

export function IconPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Field label="Icon">
      <div className="icon-grid" role="group" aria-label="Choose icon">
        {HABIT_ICON_NAMES.map((name) => (
          <button
            key={name}
            type="button"
            className={`icon-cell ${value === name ? 'icon-cell--active' : ''}`}
            onClick={() => onChange(name)}
            aria-pressed={value === name}
            aria-label={name}
          >
            <HabitIcon name={name} size={17} />
          </button>
        ))}
      </div>
    </Field>
  )
}

export function ColorPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Field label="Color">
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label="Choose color">
        {HABIT_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={c}
            aria-pressed={value === c}
            onClick={() => onChange(c)}
            style={{
              width: 26, height: 26, borderRadius: 'var(--radius-full)',
              background: c, border: value === c ? '2px solid var(--color-text)' : '2px solid transparent',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            {value === c && <Check size={13} color="#fff" />}
          </button>
        ))}
      </div>
    </Field>
  )
}

export function SegmentedButtons({ value, onChange, options }: {
  value: string
  onChange: (v: string) => void
  options: { id: string; label: string }[]
}) {
  return (
    <div className="df-seg" role="group">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className={`df-seg__item ${value === o.id ? 'df-seg__item--active' : ''}`}
          onClick={() => onChange(o.id)}
          aria-pressed={value === o.id}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function useToday() {
  return today()
}
