import { useState } from 'react'
import { Plus, Target, TrendingUp, Pencil, Trash2, Minus } from 'lucide-react'
import { useStore } from '../store/store'
import { useToast } from '../components/ui/Toast'
import { Button } from '../components/ui/Button'
import { Modal, ConfirmDialog } from '../components/ui/overlay'
import { Progress } from '../components/ui/progress'
import { EmptyState } from '../components/ui/progress'
import { Badge } from '../components/ui/display'
import { HabitIcon } from '../components/common/HabitIcon'
import { GoalForm } from '../components/features/QuickAdd'
import { monthKey, monthLabel, today } from '../lib/date'
import type { Goal } from '../store/types'

export function Goals() {
  const { state, actions } = useStore()
  const { toast } = useToast()
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Goal | null>(null)
  const [deleting, setDeleting] = useState<Goal | null>(null)

  const sorted = [...state.goals].sort((a, b) => (a.currentDays / Math.max(1, a.targetDays)) - (b.currentDays / Math.max(1, b.targetDays)))

  const adjust = (g: Goal, delta: number) => {
    const next = Math.min(Math.max(0, g.currentDays + delta), g.targetDays)
    actions.updateGoal(g.id, { currentDays: next })
    if (delta > 0) toast(`Progress updated — ${next}/${g.targetDays}`)
  }

  return (
    <div className="df-page">
      <div className="df-pagehead">
        <div>
          <div className="df-pagehead__title">Goals</div>
          <div className="df-pagehead__sub">
            {state.goals.length} goals · {monthLabel(monthKey(today()))}
          </div>
        </div>
        <div className="df-pagehead__actions">
          <Button onClick={() => setCreating(true)}><Plus size={16} /> New goal</Button>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="df-card">
          <EmptyState
            icon={<Target size={24} />}
            title="No goals yet"
            desc="Set a monthly target and watch your consistency grow."
            action={<Button onClick={() => setCreating(true)}>Create goal</Button>}
          />
        </div>
      ) : (
        <div className="df-grid df-grid--3">
          {sorted.map((g) => {
            const habit = g.habitId ? state.habits.find((h) => h.id === g.habitId) : undefined
            const pct = Math.min(100, Math.round((g.currentDays / Math.max(1, g.targetDays)) * 100))
            const remaining = g.targetDays - g.currentDays
            const done = g.currentDays >= g.targetDays
            return (
              <div key={g.id} className="df-card" style={{ padding: 'var(--sp-5)', display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 34, height: 34, borderRadius: 'var(--radius-sm)', background: 'var(--color-surface-3)', color: g.color, flexShrink: 0 }}>
                      {habit ? <HabitIcon name={habit.icon} size={16} /> : <Target size={16} />}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div className="text-small" style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.title}</div>
                      <div className="text-caption text-muted" style={{ marginTop: 1 }}>
                        {habit ? habit.name : g.period === 'custom' ? 'Custom period' : `This month`}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'inline-flex', gap: 2, flexShrink: 0 }}>
                    <button className="df-iconbtn df-iconbtn--sm" aria-label="Edit goal" onClick={() => setEditing(g)}><Pencil size={13} /></button>
                    <button className="df-iconbtn df-iconbtn--sm" aria-label="Delete goal" onClick={() => setDeleting(g)} style={{ color: 'var(--color-faint)' }}><Trash2 size={13} /></button>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
                    <span className="text-h4 tabular" style={{ fontWeight: 650 }}>
                      {g.currentDays}<span style={{ color: 'var(--color-muted)', fontSize: '0.8125rem', fontWeight: 500 }}> / {g.targetDays} days</span>
                    </span>
                    {done ? <Badge tone="success">Complete</Badge> : <Badge tone="neutral">{remaining} remaining</Badge>}
                  </div>
                  <Progress value={g.currentDays} max={g.targetDays} tone={pct >= 70 ? 'success' : pct >= 40 ? 'warning' : 'primary'} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 'auto' }}>
                  <Button size="xs" variant="secondary" onClick={() => adjust(g, -1)} disabled={g.currentDays === 0} aria-label="Decrease progress">
                    <Minus size={13} />
                  </Button>
                  <Button size="xs" onClick={() => adjust(g, 1)} disabled={done} style={{ flex: 1 }}>
                    <TrendingUp size={13} /> Log a day
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="Create a goal" labelledBy="new-goal-title">
        <div id="new-goal-title" className="sr-only">Create a goal</div>
        <GoalForm onDone={() => { setCreating(false); toast('Goal created') }} />
      </Modal>

      {editing && (
        <Modal open onClose={() => setEditing(null)} title="Edit goal" labelledBy="edit-goal-title">
          <div id="edit-goal-title" className="sr-only">Edit goal</div>
          <GoalForm
            onDone={() => { setEditing(null); toast('Goal updated') }}
            initial={{ title: editing.title, habitId: editing.habitId, targetDays: editing.targetDays, currentDays: editing.currentDays }}
          />
        </Modal>
      )}

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            actions.removeGoal(deleting.id)
            toast('Goal removed', 'warning')
          }
        }}
        title="Delete this goal?"
        desc={`"${deleting?.title}" will be removed.`}
        confirmLabel="Delete"
        danger
      />
    </div>
  )
}
