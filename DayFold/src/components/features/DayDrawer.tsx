import { useMemo, useState } from 'react'
import { ListTodo, Repeat, StickyNote, Plus, AlarmClock, Check } from 'lucide-react'
import { Drawer, Modal } from '../ui/overlay'
import { Button } from '../ui/Button'
import { Progress } from '../ui/progress'
import { useStore } from '../../store/store'
import { useToast } from '../ui/Toast'
import { formatDayLong, formatTime, today } from '../../lib/date'
import { dayTasks, dayHabits, dayProgress, isHabitDone } from '../../store/analytics'
import { PRIORITY_LABELS } from '../../lib/constants'
import { HabitIcon } from '../common/HabitIcon'
import { TaskCheckBox } from '../common/TaskCheckBox'
import { TaskForm, emptyDraft } from './TaskForm'
import type { TaskDraft } from './TaskForm'
import { NoteForm } from './QuickAdd'
import type { ISO } from '../../lib/date'

export function DayDrawer({ date, onClose, onEditTask }: {
  date: ISO
  onClose: () => void
  onEditTask?: (id: string) => void
}) {
  const { state, actions } = useStore()
  const { toast } = useToast()
  const [addingTask, setAddingTask] = useState(false)
  const [addingNote, setAddingNote] = useState(false)

  const tasks = useMemo(() => dayTasks(state.tasks, date), [state.tasks, date])
  const habits = useMemo(() => dayHabits(state.habits, state.habitEntries, date), [state.habits, state.habitEntries, date])
  const progressPct = useMemo(
    () => Math.round(dayProgress(state.habits, state.habitEntries, state.tasks, date).pct * 100),
    [state.habits, state.habitEntries, state.tasks, date],
  )
  const activeHabits = state.habits.filter((h) => !h.archived && h.createdAt <= date)
  const dayNotes = state.notes.filter((n) => n.date === date && n.kind !== 'monthly' && !n.archived)
  const dayReminders = state.reminders.filter((r) => r.date === date)
  const isToday = date === today()

  const toggleTask = (id: string, completed: boolean) => {
    actions.toggleTask(id)
    if (!completed) toast('Task completed')
    else toast('Task reopened')
  }

  const toggleHabit = (habitId: string) => {
    actions.toggleHabit(date, habitId)
    const nowDone = !isHabitDone(state.habitEntries, habitId, date)
    if (nowDone) toast('Habit completed')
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
    setAddingTask(false)
  }

  return (
    <Drawer
      open
      onClose={onClose}
      title={
        <div>
          <div style={{ fontSize: '1.0625rem', fontWeight: 650 }}>{formatDayLong(date)}</div>
          <div className="text-caption text-muted" style={{ marginTop: 1 }}>
            {isToday ? 'Today' : ''} · {tasks.done + habits.done} of {tasks.total + habits.total} completed
          </div>
        </div>
      }
      footer={
        <div style={{ display: 'flex', gap: 8, width: '100%' }}>
          <Button variant="secondary" block onClick={() => setAddingTask((v) => !v)}>
            <Plus size={15} /> {addingTask ? 'Close' : 'Add task'}
          </Button>
          <Button variant="secondary" block onClick={() => setAddingNote(true)}>
            <Plus size={15} /> Add note
          </Button>
        </div>
      }
    >
      <div className="df-stack" style={{ gap: 'var(--sp-5)' }}>
        {/* Progress */}
        <div className="df-card" style={{ padding: 'var(--sp-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span className="text-small" style={{ fontWeight: 600 }}>Daily progress</span>
            <span className="text-small tabular" style={{ fontWeight: 650 }}>{progressPct}%</span>
          </div>
          <Progress value={progressPct} tone={progressPct >= 70 ? 'success' : 'primary'} />
          <div className="text-caption text-muted" style={{ marginTop: 8 }}>
            {tasks.done} task{tasks.done === 1 ? '' : 's'} · {habits.done} habit{habits.done === 1 ? '' : 's'}
          </div>
        </div>

        {/* Tasks */}
        <Section icon={ListTodo} title="Tasks" count={tasks.total}>
          {tasks.total === 0 && !addingTask && (
            <div className="text-caption text-muted" style={{ padding: '6px 0' }}>
              No tasks planned for this day.
            </div>
          )}
          <div className="df-list">
            {tasks.list.map((t) => (
              <div
                key={t.id}
                className="df-row"
                style={{ padding: 'var(--sp-2) var(--sp-3)', cursor: 'pointer' }}
                onClick={() => onEditTask?.(t.id)}
              >
                <TaskCheckBox
                  checked={t.completed}
                  onChange={() => toggleTask(t.id, t.completed)}
                  label={`Toggle task ${t.title}`}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.875rem', textDecoration: t.completed ? 'line-through' : 'none', color: t.completed ? 'var(--color-muted)' : 'var(--color-text)', fontWeight: t.completed ? 400 : 500 }}>
                    {t.title}
                  </div>
                  <div className="text-caption text-muted">
                    {t.time && formatTime(t.time)} {t.priority === 'high' && <span className="text-danger" style={{ fontWeight: 600 }}>· {PRIORITY_LABELS[t.priority]}</span>}
                    {t.category ? ` · ${t.category}` : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
          {addingTask && (
            <div style={{ marginTop: 4 }}>
              <TaskForm key={date} initial={emptyDraft(date)} onSubmit={saveTask} onCancel={() => setAddingTask(false)} submitLabel="Add" />
            </div>
          )}
        </Section>

        {/* Habits */}
        <Section icon={Repeat} title="Habits" count={habits.total}>
          {activeHabits.length === 0 && (
            <div className="text-caption text-muted">No habits set up yet.</div>
          )}
          <div className="df-list">
            {activeHabits.map((h) => {
              const done = isHabitDone(state.habitEntries, h.id, date)
              return (
                <button
                  key={h.id}
                  className="df-row"
                  style={{ cursor: 'pointer' }}
                  onClick={() => toggleHabit(h.id)}
                >
                  <span
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      width: 32, height: 32, borderRadius: 'var(--radius-sm)', flexShrink: 0,
                      background: done ? h.color : 'var(--color-surface-3)', color: done ? '#fff' : h.color,
                      transition: 'background-color 150ms',
                    }}
                  >
                    <HabitIcon name={h.icon} size={15} />
                  </span>
                  <span style={{ flex: 1, textAlign: 'left', fontSize: '0.875rem', fontWeight: 500, color: done ? 'var(--color-muted)' : 'var(--color-text)' }}>
                    {h.name}
                  </span>
                  <span className={`df-habitcheck ${done ? 'df-habitcheck--on' : ''}`} aria-hidden>
                    {done && <Check size={13} strokeWidth={3} />}
                  </span>
                </button>
              )
            })}
          </div>
        </Section>

        {/* Notes */}
        <Section icon={StickyNote} title="Notes" count={dayNotes.length}>
          {dayNotes.length === 0 && (
            <div className="text-caption text-muted">No notes for this day.</div>
          )}
          <div className="df-list">
            {dayNotes.map((n) => (
              <div key={n.id} className="df-card" style={{ padding: 'var(--sp-3)', background: 'var(--color-surface-2)' }}>
                <div className="text-small" style={{ fontWeight: 600 }}>{n.title}</div>
                <div className="text-caption text-secondary" style={{ whiteSpace: 'pre-wrap', marginTop: 4 }}>{n.content}</div>
              </div>
            ))}
          </div>
        </Section>

        {/* Reminders */}
        <Section icon={AlarmClock} title="Reminders" count={dayReminders.length}>
          {dayReminders.length === 0 && (
            <div className="text-caption text-muted">No reminders scheduled.</div>
          )}
          <div className="df-list">
            {dayReminders.map((r) => (
              <div key={r.id} className="df-row" style={{ padding: 'var(--sp-2) var(--sp-3)' }}>
                <span className="text-mono" style={{ width: 52, flexShrink: 0 }}>{formatTime(r.time)}</span>
                <span style={{ flex: 1, fontSize: '0.875rem' }}>{r.title}</span>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <Modal open={addingNote} onClose={() => setAddingNote(false)} title={`Note — ${date}`}>
        <NoteForm
          onDone={() => { setAddingNote(false); toast('Note saved') }}
          initial={{ date, kind: 'daily' }}
        />
      </Modal>
    </Drawer>
  )
}

function Section({ icon: Icon, title, count, children }: {
  icon: React.ElementType
  title: string
  count?: number
  children: React.ReactNode
}) {
  return (
    <section>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
        <Icon size={14} style={{ color: 'var(--color-muted)' }} />
        <span className="text-caption" style={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-muted)' }}>
          {title}
        </span>
        {count !== undefined && <span className="text-caption text-faint tabular">({count})</span>}
      </div>
      {children}
    </section>
  )
}
