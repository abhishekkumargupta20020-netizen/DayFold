import { useState } from 'react'
import { Button } from '../ui/Button'
import { Field, Input, Select } from '../ui/fields'
import { PrioritySelect, RepeatSelect, ChannelPicker } from './formParts'
import { useStore } from '../../store/store'
import { nowTime, today } from '../../lib/date'
import type { NotificationChannel, Priority, Repeat, Task } from '../../store/types'

export interface TaskDraft {
  title: string
  date: string
  time: string
  priority: Priority
  category: string
  notes: string
  reminder: boolean
  reminderTime: string
  channels: NotificationChannel[]
  repeat: Repeat
}

export function emptyDraft(date = today()): TaskDraft {
  return {
    title: '',
    date,
    time: '18:00',
    priority: 'medium',
    category: '',
    notes: '',
    reminder: false,
    reminderTime: nowTime(),
    channels: ['inApp'],
    repeat: 'none',
  }
}

export function draftFromTask(t: Task): TaskDraft {
  return {
    title: t.title,
    date: t.date,
    time: t.time ?? '18:00',
    priority: t.priority,
    category: t.category ?? '',
    notes: t.notes ?? '',
    reminder: !!t.reminder,
    reminderTime: t.reminder?.time ?? nowTime(),
    channels: t.reminder?.channels ?? ['inApp'],
    repeat: t.repeat,
  }
}

export function TaskForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel = 'Add task',
  cancelLabel = 'Cancel',
  showCancel = true,
  autoFocus = true,
}: {
  initial: TaskDraft
  onSubmit: (d: TaskDraft) => void
  onCancel?: () => void
  submitLabel?: string
  cancelLabel?: string
  showCancel?: boolean
  autoFocus?: boolean
}) {
  const { state } = useStore()
  const [draft, setDraft] = useState<TaskDraft>(initial)
  const [touched, setTouched] = useState(false)
  const error = draft.title.trim() === '' ? 'Give your task a short title.' : ''

  const set = (patch: Partial<TaskDraft>) => setDraft((d) => ({ ...d, ...patch }))

  const submit = () => {
    setTouched(true)
    if (draft.title.trim() === '') return
    onSubmit(draft)
  }

  return (
    <form
      className="df-stack"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      noValidate
    >
      <Field label="Task" required>
        <Input
          autoFocus={autoFocus}
          value={draft.title}
          placeholder="e.g. Complete project documentation"
          onChange={(e) => set({ title: e.target.value })}
          invalid={touched && !!error}
          aria-invalid={touched && !!error}
        />
      </Field>

      <div className="df-grid df-grid--2">
        <Field label="Date">
          <Input type="date" value={draft.date} onChange={(e) => set({ date: e.target.value })} />
        </Field>
        <Field label="Time">
          <Input type="time" value={draft.time} onChange={(e) => set({ time: e.target.value })} />
        </Field>
      </div>

      <div className="df-grid df-grid--2">
        <PrioritySelect value={draft.priority} onChange={(v) => set({ priority: v })} />
        <Field label="Category">
          <Select value={draft.category} onChange={(e) => set({ category: e.target.value })}>
            <option value="">None</option>
            {state.settings.categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
        </Field>
      </div>

      <RepeatSelect value={draft.repeat} onChange={(v) => set({ repeat: v })} />

      <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.875rem', cursor: 'pointer' }}>
        <input
          type="checkbox"
          checked={draft.reminder}
          onChange={(e) => set({ reminder: e.target.checked })}
          style={{ accentColor: 'var(--color-primary)', width: 16, height: 16 }}
        />
        Set a reminder
      </label>

      {draft.reminder && (
        <div className="df-stack" style={{ gap: 'var(--sp-3)' }}>
          <Field label="Reminder time">
            <Input type="time" value={draft.reminderTime} onChange={(e) => set({ reminderTime: e.target.value })} />
          </Field>
          <ChannelPicker value={draft.channels} onChange={(v) => set({ channels: v })} />
        </div>
      )}

      {error && touched && (
        <div className="df-field__error" role="alert" style={{ fontSize: '0.8125rem' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', paddingTop: 4 }}>
        {showCancel && onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>{cancelLabel}</Button>
        )}
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  )
}
