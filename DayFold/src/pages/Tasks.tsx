import { useMemo, useState } from 'react'
import { Plus, ListTodo, CheckCircle2, Trash2 } from 'lucide-react'
import { useStore } from '../store/store'
import { Button } from '../components/ui/Button'
import { Modal, ConfirmDialog } from '../components/ui/overlay'
import { Tabs } from '../components/ui/Tabs'
import { EmptyState } from '../components/ui/progress'
import { TaskRow } from '../components/common/TaskRow'
import { TaskForm, emptyDraft, draftFromTask } from '../components/features/TaskForm'
import { useToast } from '../components/ui/Toast'
import { useUI } from '../components/common/uiContext'
import { formatDayLong, today } from '../lib/date'
import type { TaskDraft } from '../components/features/TaskForm'
import type { Task } from '../store/types'

export type TaskFilter = 'today' | 'upcoming' | 'overdue' | 'all'

export function Tasks({ onQuickAdd }: { onQuickAdd: (type: 'task') => void }) {
  const { state, actions } = useStore()
  const { toast } = useToast()
  const { openTaskEditor } = useUI()
  const [filter, setFilter] = useState<TaskFilter>('today')
  const [adding, setAdding] = useState(false)
  const [showCompleted, setShowCompleted] = useState(false)

  const t = today()

  const groups = useMemo(() => {
    const pending = state.tasks.filter((x) => !x.completed)
    const done = state.tasks.filter((x) => x.completed)
    return { pending, done }
  }, [state.tasks])

  const visible = useMemo(() => {
    const pool = showCompleted ? [...groups.pending, ...groups.done] : groups.pending
    return pool
      .filter((x) => {
        if (filter === 'today') return x.date === t
        if (filter === 'upcoming') return x.date > t
        if (filter === 'overdue') return x.date < t
        return true
      })
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date)
        return (a.time ?? '').localeCompare(b.time ?? '')
      })
  }, [groups, filter, showCompleted, t])

  const sections = useMemo(() => {
    const out: { key: string; label: string; items: Task[] }[] = []
    let cursor: string | null = null
    for (const task of visible) {
      const key = task.date < t ? 'overdue' : task.date === t ? 'today' : task.date
      if (key !== cursor) {
        cursor = key
        const label =
          key === 'overdue'
            ? 'Overdue'
            : key === 'today'
              ? 'Today'
              : formatDayLong(key)
        out.push({ key, label, items: [] })
      }
      out[out.length - 1].items.push(task)
    }
    return out
  }, [visible, t])

  const saveNew = (d: TaskDraft) => {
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
    setAdding(false)
  }

  return (
    <div className="df-page">
      <div className="df-pagehead">
        <div>
          <div className="df-pagehead__title">Tasks</div>
          <div className="df-pagehead__sub">
            {groups.pending.length} open · {groups.done.length} completed
          </div>
        </div>
        <div className="df-pagehead__actions">
          <Button onClick={() => setAdding(true)}><Plus size={16} /> Add task</Button>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <Tabs
          items={[
            { id: 'today', label: 'Today' },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'overdue', label: 'Overdue' },
            { id: 'all', label: 'All' },
          ]}
          active={filter}
          onChange={(id) => setFilter(id as TaskFilter)}
        />
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8125rem', color: 'var(--color-muted)', cursor: 'pointer' }}>
          <input type="checkbox" checked={showCompleted} onChange={(e) => setShowCompleted(e.target.checked)} style={{ accentColor: 'var(--color-primary)', width: 15, height: 15 }} />
          Show completed
        </label>
      </div>

      {visible.length === 0 ? (
        <div className="df-card">
          <EmptyState
            icon={filter === 'overdue' ? <ListTodo size={24} /> : <CheckCircle2 size={24} />}
            title={filter === 'overdue' ? 'Nothing overdue' : 'All clear'}
            desc={filter === 'overdue' ? 'No tasks are past their date.' : `No ${filter === 'today' ? 'tasks' : 'tasks'} here right now.`}
            action={filter !== 'overdue' ? <Button onClick={() => onQuickAdd('task')}><Plus size={15} /> Add a task</Button> : undefined}
          />
        </div>
      ) : (
        <div className="df-stack">
          {sections.map((section) => (
            <div key={section.key}>
              <div className="text-caption" style={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: section.key === 'overdue' ? 'var(--color-danger)' : 'var(--color-faint)', marginBottom: 6, marginTop: 4 }}>
                {section.label} · {section.items.length}
              </div>
              <div className="df-card" style={{ padding: 'var(--sp-2)' }}>
                <div className="df-list">
                  {section.items.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      onToggle={() => {
                        actions.toggleTask(task.id)
                        if (!task.completed) toast('Task completed')
                      }}
                      onClick={() => openTaskEditor(task.id)}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a task" labelledBy="add-task-title">
        <div id="add-task-title" className="sr-only">Add a task</div>
        <TaskForm
          key={adding ? 'new' : 'closed'}
          initial={emptyDraft()}
          onSubmit={saveNew}
          onCancel={() => setAdding(false)}
        />
      </Modal>
    </div>
  )
}

export function TaskEditorModal() {
  const { state, actions } = useStore()
  const { toast } = useToast()
  const { editTaskId, closeTaskEditor } = useUI()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const task = editTaskId ? state.tasks.find((x) => x.id === editTaskId) : undefined

  if (!task) return null

  const save = (d: TaskDraft) => {
    actions.updateTask(task.id, {
      title: d.title.trim(),
      date: d.date,
      time: d.time || undefined,
      priority: d.priority,
      category: d.category || undefined,
      notes: d.notes.trim() || undefined,
      reminder: d.reminder ? { time: d.reminderTime, channels: d.channels } : null,
      repeat: d.repeat,
    })
    toast('Task updated')
    closeTaskEditor()
  }

  return (
    <>
      <Modal
        open
        onClose={closeTaskEditor}
        title="Edit task"
        labelledBy="edit-task-title"
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              <Trash2 size={15} /> Delete
            </Button>
            <Button onClick={() => closeTaskEditor()}>Done</Button>
          </div>
        }
      >
        <div id="edit-task-title" className="sr-only">Edit task</div>
        <TaskForm
          key={task.id}
          initial={draftFromTask(task)}
          onSubmit={save}
          onCancel={closeTaskEditor}
          submitLabel="Save changes"
        />
      </Modal>
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          actions.removeTask(task.id)
          toast('Task deleted', 'warning')
          closeTaskEditor()
        }}
        title="Delete this task?"
        desc={`"${task.title}" will be removed permanently.`}
        confirmLabel="Delete"
        danger
      />
    </>
  )
}
