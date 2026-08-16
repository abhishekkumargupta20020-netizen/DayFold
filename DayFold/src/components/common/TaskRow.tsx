import { Clock, Repeat2 } from 'lucide-react'
import type { Task } from '../../store/types'
import { formatTime } from '../../lib/date'
import { PRIORITY_LABELS, PRIORITY_TONE } from '../../lib/constants'
import { TaskCheckBox } from './TaskCheckBox'

export function PriorityDot({ priority }: { priority: Task['priority'] }) {
  return (
    <span
      className="df-dot-priority"
      style={{ width: 8, height: 8, borderRadius: '50%', background: PRIORITY_TONE[priority], flexShrink: 0 }}
      aria-hidden
    />
  )
}

export function TaskRow({ task, onToggle, onClick, showDate = false, dense = false }: {
  task: Task
  onToggle: () => void
  onClick: () => void
  showDate?: boolean
  dense?: boolean
}) {
  return (
    <div className="df-row" style={{ padding: dense ? 'var(--sp-2) var(--sp-3)' : 'var(--sp-3) var(--sp-4)', cursor: 'pointer' }} onClick={onClick}>
      <TaskCheckBox checked={task.completed} onChange={onToggle} label={`Toggle ${task.title}`} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: dense ? '0.8125rem' : '0.875rem',
            fontWeight: task.completed ? 400 : 500,
            color: task.completed ? 'var(--color-muted)' : 'var(--color-text)',
            textDecoration: task.completed ? 'line-through' : 'none',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {task.title}
        </div>
        <div className="text-caption text-muted" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 1 }}>
          {task.time && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <Clock size={11} /> {formatTime(task.time)}
            </span>
          )}
          {task.priority !== 'low' && (
            <span className={task.priority === 'high' ? 'text-danger' : 'text-warning'} style={{ fontWeight: 600 }}>
              {PRIORITY_LABELS[task.priority]}
            </span>
          )}
          {showDate && <span>{task.date}</span>}
          {task.category && <span>· {task.category}</span>}
          {task.repeat !== 'none' && <Repeat2 size={11} aria-label={`Repeats ${task.repeat}`} />}
        </div>
      </div>
    </div>
  )
}
