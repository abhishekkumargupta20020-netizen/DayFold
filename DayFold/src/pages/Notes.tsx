import { useMemo, useState } from 'react'
import {
  Plus,
  Search,
  Pin,
  Archive,
  ArchiveRestore,
  Trash2,
  StickyNote,
  CalendarDays,
  Eye,
  Pencil,
} from 'lucide-react'
import { useStore } from '../store/store'
import { useToast } from '../components/ui/Toast'
import { Button } from '../components/ui/Button'
import { Modal, ConfirmDialog } from '../components/ui/overlay'
import { Tabs } from '../components/ui/Tabs'
import { Input, Field, Select, Textarea } from '../components/ui/fields'
import { EmptyState } from '../components/ui/progress'
import { Badge } from '../components/ui/display'
import { formatDayLong, formatShort, monthKey, monthLabel, monthStart, today } from '../lib/date'
import type { Note, NoteKind } from '../store/types'

type Tab = 'all' | 'pinned' | 'daily' | 'monthly' | 'archive'

export function Notes({ onQuickAdd }: { onQuickAdd: (type: 'note') => void }) {
  const { state, actions } = useStore()
  const { toast } = useToast()
  const [tab, setTab] = useState<Tab>('all')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [editing, setEditing] = useState<{ mode: 'new' } | { mode: 'edit'; id: string } | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [viewingMonthly, setViewingMonthly] = useState(false)

  const allNotes = state.notes.filter((n) => !n.archived || tab === 'archive')
  const monthNote = state.notes.find((n) => n.kind === 'monthly' && n.month === monthKey(today()) && !n.archived)

  const categories = useMemo(() => {
    const set = new Set<string>()
    state.notes.forEach((n) => n.category && set.add(n.category))
    return Array.from(set)
  }, [state.notes])

  const filtered = useMemo(() => {
    return allNotes
      .filter((n) => {
        if (tab === 'pinned') return n.pinned && !n.archived
        if (tab === 'daily') return n.kind === 'daily'
        if (tab === 'monthly') return n.kind === 'monthly'
        if (tab === 'archive') return n.archived
        return !n.archived
      })
      .filter((n) => {
        if (!search.trim()) return true
        const q = search.toLowerCase()
        return n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
      })
      .filter((n) => (category ? n.category === category : true))
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
        return b.updatedAt.localeCompare(a.updatedAt)
      })
  }, [allNotes, tab, search, category])

  const pinnedCount = state.notes.filter((n) => n.pinned && !n.archived).length

  const noteToEdit = editing && editing.mode === 'edit' ? state.notes.find((n) => n.id === editing.id) : undefined
  const currentMonth = monthKey(today())

  return (
    <div className="df-page">
      <div className="df-pagehead">
        <div>
          <div className="df-pagehead__title">Notes</div>
          <div className="df-pagehead__sub">{allNotes.length} notes · {pinnedCount} pinned</div>
        </div>
        <div className="df-pagehead__actions">
          <Button onClick={() => onQuickAdd('note')}><Plus size={16} /> New note</Button>
        </div>
      </div>

      {/* Monthly planner highlight */}
      <div className="df-card df-card--hover" style={{ marginBottom: 16, cursor: 'pointer' }} onClick={() => setViewingMonthly(true)}>
        <div style={{ padding: 'var(--sp-5)', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'var(--color-primary-soft)', color: 'var(--color-primary)', flexShrink: 0 }}>
            <CalendarDays size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>Monthly planner · {monthLabel(currentMonth)}</div>
            <div className="text-caption text-muted" style={{ marginTop: 2 }}>
              {monthNote ? 'Review this month\u2019s priorities and reflection.' : 'Write your priorities and reflection for this month.'}
            </div>
          </div>
          <Badge tone={monthNote ? 'success' : 'neutral'}>{monthNote ? 'Written' : 'Empty'}</Badge>
          <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); monthNote ? setEditing({ mode: 'edit', id: monthNote.id }) : setEditing({ mode: 'new' }) }}>
            <Pencil size={14} /> {monthNote ? 'Edit' : 'Write'}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <Tabs
          items={[
            { id: 'all', label: 'All' },
            { id: 'pinned', label: 'Pinned' },
            { id: 'daily', label: 'Daily' },
            { id: 'monthly', label: 'Monthly' },
            { id: 'archive', label: 'Archive' },
          ]}
          active={tab}
          onChange={(id) => setTab(id as Tab)}
        />
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted)' }} />
            <Input placeholder="Search notes…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: 32, width: 220 }} aria-label="Search notes" />
          </div>
          {categories.length > 0 && (
            <Select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: 140 }} aria-label="Filter by category">
              <option value="">All categories</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="df-card">
          <EmptyState
            icon={<StickyNote size={24} />}
            title={search || category ? 'No matching notes' : 'No notes yet'}
            desc={search || category ? 'Try a different search or category.' : 'Capture ideas, daily notes, and reflections.'}
            action={!search && !category ? <Button onClick={() => onQuickAdd('note')}><Plus size={15} /> New note</Button> : undefined}
          />
        </div>
      ) : (
        <div className="notes-grid">
          {filtered.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onClick={() => setEditing({ mode: 'edit', id: note.id })}
              onPin={() => {
                actions.updateNote(note.id, { pinned: !note.pinned })
                toast(note.pinned ? 'Note unpinned' : 'Note pinned')
              }}
              onArchive={() => {
                actions.updateNote(note.id, { archived: !note.archived })
                toast(note.archived ? 'Note restored' : 'Note archived', 'info')
              }}
              onDelete={() => setDeleting(note.id)}
            />
          ))}
        </div>
      )}

      {/* Editor modal */}
      <NoteEditorModal
        key={editing?.mode === 'edit' ? editing.id : editing?.mode === 'new' ? 'new' : 'none'}
        open={editing !== null}
        onClose={() => setEditing(null)}
        note={noteToEdit}
      />

      {/* Monthly planner view */}
      <MonthlyPlannerView
        open={viewingMonthly}
        onClose={() => setViewingMonthly(false)}
        onEdit={() => {
          setViewingMonthly(false)
          monthNote ? setEditing({ mode: 'edit', id: monthNote.id }) : setEditing({ mode: 'new' })
        }}
      />

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            actions.removeNote(deleting)
            toast('Note deleted', 'warning')
          }
        }}
        title="Delete note?"
        desc="This note will be removed permanently."
        confirmLabel="Delete"
        danger
      />
    </div>
  )
}

function NoteCard({ note, onClick, onPin, onArchive, onDelete }: {
  note: Note
  onClick: () => void
  onPin: () => void
  onArchive: () => void
  onDelete: () => void
}) {
  return (
    <div className={`note-card ${note.pinned ? 'note-card--pinned' : ''}`} onClick={onClick}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div className="note-card__title" style={{ flex: 1 }}>{note.title}</div>
        {note.kind === 'monthly' && <Badge tone="primary">Monthly</Badge>}
        {note.kind === 'daily' && <Badge tone="neutral">Daily</Badge>}
      </div>
      <div className="note-card__content">{note.content}</div>
      <div className="note-card__meta">
        <span>{formatShort(note.date)}</span>
        {note.category && <span>· {note.category}</span>}
        <span style={{ marginLeft: 'auto', display: 'inline-flex', gap: 2 }} onClick={(e) => e.stopPropagation()}>
          <PinAction active={note.pinned} onClick={onPin} label={note.pinned ? 'Unpin' : 'Pin'} />
          <ArchiveAction archived={note.archived} onClick={onArchive} />
          <DeleteAction onClick={onDelete} />
        </span>
      </div>
    </div>
  )
}

function PinAction({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button className="df-iconbtn df-iconbtn--sm" onClick={onClick} aria-label={label} title={label} style={{ color: active ? 'var(--color-primary)' : undefined }}>
      <Pin size={13} fill={active ? 'currentColor' : 'none'} />
    </button>
  )
}

function ArchiveAction({ archived, onClick }: { archived: boolean; onClick: () => void }) {
  const label = archived ? 'Restore' : 'Archive'
  return (
    <button className="df-iconbtn df-iconbtn--sm" onClick={onClick} aria-label={label} title={label}>
      {archived ? <ArchiveRestore size={13} /> : <Archive size={13} />}
    </button>
  )
}

function DeleteAction({ onClick }: { onClick: () => void }) {
  return (
    <button className="df-iconbtn df-iconbtn--sm" onClick={onClick} aria-label="Delete" title="Delete" style={{ color: 'var(--color-faint)' }}>
      <Trash2 size={13} />
    </button>
  )
}

function NoteEditorModal({ open, onClose, note }: {
  open: boolean
  onClose: () => void
  note?: Note
}) {
  const { state, actions } = useStore()
  const { toast } = useToast()
  const isMonthly = note?.kind === 'monthly'

  const categoryOptions = useMemo(() => {
    const set = new Set(state.settings.categories)
    state.notes.forEach((n) => n.category && set.add(n.category))
    return Array.from(set)
  }, [state.settings.categories, state.notes])

  const [title, setTitle] = useState(note?.title ?? '')
  const [content, setContent] = useState(note?.content ?? '')
  const [date, setDate] = useState(note?.date ?? today())
  const [month, setMonth] = useState(note?.month ?? monthKey(today()))
  const [category, setCategory] = useState(note?.category ?? '')
  const [pinned, setPinned] = useState(note?.pinned ?? false)
  const [preview, setPreview] = useState(false)

  if (!open) return null

  const save = () => {
    if (isMonthly) {
      const payload = {
        title: title.trim() || `Notes — ${monthLabel(month)}`,
        content: content.trim(),
        category: category || undefined,
        pinned,
        kind: 'monthly' as NoteKind,
        month,
        date: monthStart(month),
      }
      if (note) actions.updateNote(note.id, payload)
      else actions.addNote({ ...payload, archived: false })
    } else {
      const payload = {
        title: title.trim() || `Note — ${formatDayLong(date)}`,
        content: content.trim(),
        category: category || undefined,
        pinned,
        kind: note?.kind ?? ('general' as NoteKind),
        date,
      }
      if (note) actions.updateNote(note.id, payload)
      else actions.addNote({ ...payload, archived: false, month: undefined })
    }
    toast('Note saved')
    onClose()
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={note ? 'Edit note' : 'New note'}
      wide
      labelledBy="note-editor-title"
      footer={
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
          <Button size="sm" variant="ghost" onClick={() => setPinned((p) => !p)}>
            <Pin size={13} fill={pinned ? 'currentColor' : 'none'} /> {pinned ? 'Pinned' : 'Pin'}
          </Button>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button onClick={save}>Save note</Button>
          </div>
        </div>
      }
    >
      <div id="note-editor-title" className="sr-only">{note ? 'Edit note' : 'New note'}</div>
      <div className="df-stack">
        {isMonthly && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <Badge tone="primary">Monthly note</Badge>
            <Button size="sm" variant="ghost" onClick={() => setPreview((p) => !p)}>
              {preview ? <Pencil size={13} /> : <Eye size={13} />} {preview ? 'Edit' : 'Preview'}
            </Button>
          </div>
        )}
        <div className="df-grid df-grid--2">
          <Field label="Title">
            <Input value={title} placeholder={isMonthly ? `Notes — ${monthLabel(month)}` : 'Note title'} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          {isMonthly ? (
            <Field label="Month">
              <Input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
            </Field>
          ) : (
            <Field label="Date">
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
          )}
        </div>
        <Field label="Content">
          {preview && isMonthly ? (
            <PlannerContent content={content || '_Nothing written yet._'} />
          ) : (
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                isMonthly
                  ? '# Important This Month\n- ...\n\n# Priorities\n1. ...\n\n# Reflection\nWhat went well?\nWhat needs improvement?\nWhat should carry forward?'
                  : 'Write something…'
              }
              style={{ minHeight: 280, fontFamily: 'var(--font-sans)' }}
            />
          )}
        </Field>
        <Field label="Category">
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">None</option>
            {categoryOptions.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        </Field>
      </div>
    </Modal>
  )
}

function MonthlyPlannerView({ open, onClose, onEdit }: {
  open: boolean
  onClose: () => void
  onEdit: () => void
}) {
  const { state } = useStore()
  if (!open) return null
  const month = monthKey(today())
  const note = state.notes.find((n) => n.kind === 'monthly' && n.month === month && !n.archived)

  return (
    <Modal
      open
      onClose={onClose}
      title={monthLabel(month)}
      wide
      labelledBy="planner-title"
      footer={
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button onClick={onEdit}>{note ? 'Edit' : 'Write'} planner</Button>
        </div>
      }
    >
      <div id="planner-title" className="sr-only">{monthLabel(month)}</div>
      {note ? (
        <PlannerContent content={note.content} />
      ) : (
        <EmptyState
          icon={<CalendarDays size={24} />}
          title={`No notes for ${monthLabel(month)}`}
          desc="Set your priorities and reflect on the month."
          action={<Button onClick={onEdit}>Write first note</Button>}
        />
      )}
    </Modal>
  )
}

/** Render planner-ish markdown: # H1, ## H2, - bullets, 1. numbered, blank lines. */
export function PlannerContent({ content }: { content: string }) {
  const lines = content.split('\n')
  const nodes: React.ReactNode[] = []
  let list: { type: 'ul' | 'ol'; items: string[] } | null = null

  const flush = () => {
    if (list) {
      nodes.push(
        list.type === 'ul' ? (
          <ul key={nodes.length}>{list.items.map((item, i) => <li key={i}>{item}</li>)}</ul>
        ) : (
          <ol key={nodes.length}>{list.items.map((item, i) => <li key={i}>{item}</li>)}</ol>
        ),
      )
      list = null
    }
  }

  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '')
    if (/^#{1,3}\s/.test(line)) {
      flush()
      const level = line.match(/^#+/)?.[0].length ?? 1
      const text = line.replace(/^#+\s/, '')
      if (level === 1) nodes.push(<h1 key={nodes.length}>{text}</h1>)
      else if (level === 2) nodes.push(<h2 key={nodes.length}>{text}</h2>)
      else nodes.push(<h3 key={nodes.length}>{text}</h3>)
    } else if (/^[-*]\s/.test(line)) {
      if (!list || list.type !== 'ul') { flush(); list = { type: 'ul', items: [] } }
      list.items.push(line.replace(/^[-*]\s/, ''))
    } else if (/^\d+[.)]\s/.test(line)) {
      if (!list || list.type !== 'ol') { flush(); list = { type: 'ol', items: [] } }
      list.items.push(line.replace(/^\d+[.)]\s/, ''))
    } else if (line.trim() === '') {
      flush()
    } else {
      flush()
      nodes.push(<p key={nodes.length}>{line}</p>)
    }
  }
  flush()

  return <div className="planner">{nodes.length ? nodes : <p className="text-muted">_Nothing written yet._</p>}</div>
}
