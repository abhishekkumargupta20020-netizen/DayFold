import { useState } from 'react'
import { ListTodo, StickyNote, Target, BellRing, Repeat as RepeatIcon } from 'lucide-react'
import { Modal } from '../ui/overlay'
import { Field, Input, Select, Textarea } from '../ui/fields'
import { Button } from '../ui/Button'
import { TaskForm } from './TaskForm'
import { IconPicker, ColorPicker, RepeatSelect, ChannelPicker } from './formParts'
import { useStore } from '../../store/store'
import { useToast } from '../ui/Toast'
import { monthKey, monthStart, today } from '../../lib/date'
import { HABIT_PALETTE } from '../../lib/constants'
import { navigate } from '../../router'
import type { NoteKind, NotificationChannel, Repeat } from '../../store/types'
import type { TaskDraft } from './TaskForm'

export type QuickAddType = 'task' | 'note' | 'habit' | 'goal' | 'reminder'

const TYPES: { id: QuickAddType; label: string; icon: React.ElementType }[] = [
  { id: 'task', label: 'Task', icon: ListTodo },
  { id: 'note', label: 'Note', icon: StickyNote },
  { id: 'habit', label: 'Habit', icon: RepeatIcon },
  { id: 'goal', label: 'Goal', icon: Target },
  { id: 'reminder', label: 'Reminder', icon: BellRing },
]

const TYPE_TITLES: Record<QuickAddType, string> = {
  task: 'Add a task',
  note: 'Add a note',
  habit: 'Add a habit',
  goal: 'Add a goal',
  reminder: 'Add a reminder',
}

export function QuickAdd({ open, onClose, initial }: { open: boolean; onClose: () => void; initial?: QuickAddType }) {
  const { actions } = useStore()
  const { toast } = useToast()
  const [type, setType] = useState<QuickAddType>(initial ?? 'task')

  const switchType = (t: QuickAddType) => {
    setType(t)
  }

  const saveTask = (d: TaskDraft) => {
    actions.addTask({
      title: d.title.trim(),
      date: d.date,
      time: d.time || undefined,
      priority: d.priority,
      category: d.category || undefined,
      notes: d.notes.trim() || undefined,
      reminder: d.reminder ? { time: d.reminderTime, channels: d.channels } : null,
      repeat: d.repeat,
    })
    toast('Task added')
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={TYPE_TITLES[type]} labelledBy="qa-title">
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 'var(--sp-5)' }}>
        {TYPES.map((t) => (
          <button
            key={t.id}
            className={`df-seg__item ${type === t.id ? 'df-seg__item--active' : ''}`}
            style={{ height: 32 }}
            onClick={() => switchType(t.id)}
            aria-pressed={type === t.id}
          >
            <t.icon size={15} />
            {t.label}
          </button>
        ))}
      </div>

      {type === 'task' && (
        <TaskForm
          key="quick-task"
          initial={{ title: '', date: today(), time: '18:00', priority: 'medium', category: '', notes: '', reminder: false, reminderTime: '09:00', channels: ['inApp'], repeat: 'none' }}
          onSubmit={saveTask}
          showCancel={false}
        />
      )}

      {type === 'note' && <NoteForm onDone={() => { toast('Note saved'); onClose() }} />}
      {type === 'habit' && <HabitForm onDone={() => { toast('Habit added'); onClose() }} />}
      {type === 'goal' && <GoalForm onDone={() => { toast('Goal created'); onClose() }} />}
      {type === 'reminder' && <ReminderForm onDone={() => { toast('Reminder scheduled'); onClose() }} />}
    </Modal>
  )
}

export function NoteForm({ onDone, initial }: {
  onDone: () => void
  initial?: { title?: string; content?: string; date?: string; kind?: NoteKind; month?: string; category?: string }
}) {
  const { actions } = useStore()
  const [title, setTitle] = useState(initial?.title ?? '')
  const [content, setContent] = useState(initial?.content ?? '')
  const [date, setDate] = useState(initial?.date ?? today())
  const [kind, setKind] = useState<NoteKind>(initial?.kind ?? 'general')
  const [month, setMonth] = useState(initial?.month ?? monthKey(today()))

  const canSave = kind === 'monthly' ? title.trim() !== '' || content.trim() !== '' : content.trim() !== '' || title.trim() !== ''

  const submit = () => {
    if (!canSave) return
    const effectiveMonth = kind === 'monthly' ? month : undefined
    const effectiveDate = kind === 'monthly' ? monthStart(month) : date
    actions.addNote({
      title: title.trim() || (kind === 'monthly' ? `Notes — ${month}` : `Note — ${date}`),
      content: content.trim(),
      date: effectiveDate,
      pinned: false,
      archived: false,
      kind,
      month: effectiveMonth,
    })
    onDone()
  }

  return (
    <form className="df-stack" onSubmit={(e) => { e.preventDefault(); submit() }}>
      <Field label="Type">
        <SegKind value={kind} onChange={setKind} />
      </Field>
      <Field label="Title">
        <Input value={title} placeholder="Note title" onChange={(e) => setTitle(e.target.value)} />
      </Field>
      {kind === 'monthly' ? (
        <Field label="Month">
          <Input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        </Field>
      ) : (
        <Field label="Date">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
      )}
      <Field label="Content">
        <Textarea value={content} placeholder="Write something…" onChange={(e) => setContent(e.target.value)} style={{ minHeight: 120 }} />
      </Field>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <Button type="submit" disabled={!canSave}>Save note</Button>
      </div>
    </form>
  )
}

function SegKind({ value, onChange }: { value: NoteKind; onChange: (v: NoteKind) => void }) {
  return (
    <div className="df-seg" role="group">
      {([['general', 'General'], ['daily', 'Daily'], ['monthly', 'Monthly']] as [NoteKind, string][]).map(([id, label]) => (
        <button key={id} type="button" className={`df-seg__item ${value === id ? 'df-seg__item--active' : ''}`} onClick={() => onChange(id)} aria-pressed={value === id}>
          {label}
        </button>
      ))}
    </div>
  )
}

export function HabitForm({ onDone, initial }: {
  onDone: () => void
  initial?: { name?: string; icon?: string; color?: string }
}) {
  const { actions } = useStore()
  const { toast } = useToast()
  const [name, setName] = useState(initial?.name ?? '')
  const [icon, setIcon] = useState(initial?.icon ?? 'Dumbbell')
  const [color, setColor] = useState(initial?.color ?? HABIT_PALETTE[0].color)
  const [touched, setTouched] = useState(false)

  const submit = () => {
    setTouched(true)
    if (name.trim() === '') return
    actions.addHabit({ name: name.trim(), icon, color, archived: false })
    if (/exercis|workout|gym|fitness/i.test(name)) {
      toast('Exercise selected — showing your weekly plan & diet')
      navigate('fitness')
    }
    onDone()
  }

  return (
    <form className="df-stack" onSubmit={(e) => { e.preventDefault(); submit() }}>
      <Field label="Habit name" required>
        <Input autoFocus value={name} placeholder="e.g. Exercise" onChange={(e) => setName(e.target.value)} invalid={touched && !name.trim()} />
      </Field>
      <IconPicker value={icon} onChange={setIcon} />
      <ColorPicker value={color} onChange={setColor} />
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <Button type="submit" variant="primary">Create habit</Button>
      </div>
    </form>
  )
}

export function GoalForm({ onDone, initial }: {
  onDone: () => void
  initial?: { title?: string; habitId?: string; targetDays?: number; currentDays?: number }
}) {
  const { actions, state } = useStore()
  const habits = state.habits.filter((h) => !h.archived)
  const [title, setTitle] = useState(initial?.title ?? '')
  const [habitId, setHabitId] = useState(initial?.habitId ?? '')
  const [target, setTarget] = useState(initial?.targetDays ?? 20)
  const [current, setCurrent] = useState(initial?.currentDays ?? 0)
  const [touched, setTouched] = useState(false)

  const submit = () => {
    setTouched(true)
    if (title.trim() === '') return
    const habit = habits.find((h) => h.id === habitId)
    actions.addGoal({
      title: title.trim(),
      habitId: habitId || undefined,
      targetDays: Math.max(1, target),
      currentDays: Math.min(Math.max(0, current), Math.max(1, target)),
      period: 'month',
      month: monthKey(today()),
      color: habit?.color ?? HABIT_PALETTE[0].color,
    })
    onDone()
  }

  return (
    <form className="df-stack" onSubmit={(e) => { e.preventDefault(); submit() }}>
      <Field label="Goal" required>
        <Input autoFocus value={title} placeholder="e.g. Cybersecurity practice" onChange={(e) => setTitle(e.target.value)} invalid={touched && !title.trim()} />
      </Field>
      <Field label="Track a habit (optional)">
        <Select value={habitId} onChange={(e) => setHabitId(e.target.value)}>
          <option value="">No linked habit</option>
          {habits.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </Select>
      </Field>
      <div className="df-grid df-grid--2">
        <Field label="Target days / month">
          <Input type="number" min={1} max={31} value={target} onChange={(e) => setTarget(Number(e.target.value))} />
        </Field>
        <Field label="Days so far">
          <Input type="number" min={0} max={31} value={current} onChange={(e) => setCurrent(Number(e.target.value))} />
        </Field>
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <Button type="submit">Create goal</Button>
      </div>
    </form>
  )
}

export function ReminderForm({ onDone, initial }: {
  onDone: () => void
  initial?: { title?: string; date?: string; time?: string }
}) {
  const { actions } = useStore()
  const [title, setTitle] = useState(initial?.title ?? '')
  const [date, setDate] = useState(initial?.date ?? today())
  const [time, setTime] = useState(initial?.time ?? '09:00')
  const [repeat, setRepeat] = useState<Repeat>('none')
  const [channels, setChannels] = useState<NotificationChannel[]>(['inApp'])
  const [touched, setTouched] = useState(false)

  const submit = () => {
    setTouched(true)
    if (title.trim() === '') return
    actions.addReminder({ title: title.trim(), date, time, repeat, channels, enabled: true })
    onDone()
  }

  return (
    <form className="df-stack" onSubmit={(e) => { e.preventDefault(); submit() }}>
      <Field label="Remind me about" required>
        <Input autoFocus value={title} placeholder="e.g. Complete project" onChange={(e) => setTitle(e.target.value)} invalid={touched && !title.trim()} />
      </Field>
      <div className="df-grid df-grid--2">
        <Field label="When — date">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="Time">
          <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </Field>
      </div>
      <RepeatSelect value={repeat} onChange={setRepeat} />
      <ChannelPicker value={channels} onChange={setChannels} />
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <Button type="submit">Schedule reminder</Button>
      </div>
    </form>
  )
}
