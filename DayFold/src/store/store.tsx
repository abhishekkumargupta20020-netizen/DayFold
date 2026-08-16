import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type {
  AppState,
  Goal,
  Habit,
  Note,
  NotificationChannel,
  Reminder,
  Settings,
  Task,
} from './types'
import type { ISO } from '../lib/date'
import { today } from '../lib/date'
import { buildSeedState, nowDateTime } from './seed'
import { uid } from '../lib/ids'
import { supabase } from '../lib/supabase'
import { useAuth } from '../components/auth/AuthProvider'

type Action =
  | { type: 'hydrate'; state: AppState }
  | { type: 'reset'; state: AppState }
  | { type: 'habits/add'; habit: Habit }
  | { type: 'habits/update'; id: string; patch: Partial<Habit> }
  | { type: 'habits/remove'; id: string }
  | { type: 'habits/toggle'; habitId: string; date: ISO }
  | { type: 'tasks/add'; task: Task }
  | { type: 'tasks/update'; id: string; patch: Partial<Task> }
  | { type: 'tasks/remove'; id: string }
  | { type: 'tasks/toggle'; id: string }
  | { type: 'notes/add'; note: Note }
  | { type: 'notes/update'; id: string; patch: Partial<Note> }
  | { type: 'notes/remove'; id: string }
  | { type: 'goals/add'; goal: Goal }
  | { type: 'goals/update'; id: string; patch: Partial<Goal> }
  | { type: 'goals/remove'; id: string }
  | { type: 'reminders/add'; reminder: Reminder }
  | { type: 'reminders/update'; id: string; patch: Partial<Reminder> }
  | { type: 'reminders/remove'; id: string }
  | { type: 'notifications/add'; notification: AppState['notifications'][number] }
  | { type: 'notifications/remove'; id: string }
  | { type: 'notifications/read'; id: string }
  | { type: 'notifications/readAll' }
  | { type: 'settings/update'; patch: Partial<Settings> }

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'hydrate':
    case 'reset':
      return action.state

    case 'habits/add':
      return { ...state, habits: [...state.habits, action.habit] }

    case 'habits/update':
      return {
        ...state,
        habits: state.habits.map((h) => (h.id === action.id ? { ...h, ...action.patch } : h)),
      }

    case 'habits/remove':
      return {
        ...state,
        habits: state.habits.filter((h) => h.id !== action.id),
        habitEntries: state.habitEntries.filter((e) => e.habitId !== action.id),
        goals: state.goals.filter((g) => g.habitId !== action.id),
      }

    case 'habits/toggle': {
      const existing = state.habitEntries.find(
        (e) => e.habitId === action.habitId && e.date === action.date,
      )
      if (existing) {
        return {
          ...state,
          habitEntries: state.habitEntries.map((e) =>
            e.habitId === action.habitId && e.date === action.date ? { ...e, done: !e.done } : e,
          ),
        }
      }
      return {
        ...state,
        habitEntries: [...state.habitEntries, { habitId: action.habitId, date: action.date, done: true }],
      }
    }

    case 'tasks/add':
      return { ...state, tasks: [...state.tasks, action.task] }

    case 'tasks/update':
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === action.id ? { ...t, ...action.patch } : t)),
      }

    case 'tasks/remove':
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.id) }

    case 'tasks/toggle':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.id
            ? {
                ...t,
                completed: !t.completed,
                completedAt: t.completed ? undefined : nowDateTime(),
              }
            : t,
        ),
      }

    case 'notes/add':
      return { ...state, notes: [action.note, ...state.notes] }

    case 'notes/update':
      return {
        ...state,
        notes: state.notes.map((n) =>
          n.id === action.id ? { ...n, ...action.patch, updatedAt: nowDateTime() } : n,
        ),
      }

    case 'notes/remove':
      return { ...state, notes: state.notes.filter((n) => n.id !== action.id) }

    case 'goals/add':
      return { ...state, goals: [...state.goals, action.goal] }

    case 'goals/update':
      return {
        ...state,
        goals: state.goals.map((g) => (g.id === action.id ? { ...g, ...action.patch } : g)),
      }

    case 'goals/remove':
      return { ...state, goals: state.goals.filter((g) => g.id !== action.id) }

    case 'reminders/add':
      return { ...state, reminders: [...state.reminders, action.reminder] }

    case 'reminders/update':
      return {
        ...state,
        reminders: state.reminders.map((r) =>
          r.id === action.id ? { ...r, ...action.patch } : r,
        ),
      }

    case 'reminders/remove':
      return { ...state, reminders: state.reminders.filter((r) => r.id !== action.id) }

    case 'notifications/add':
      return { ...state, notifications: [action.notification, ...state.notifications] }

    case 'notifications/remove':
      return { ...state, notifications: state.notifications.filter((n) => n.id !== action.id) }

    case 'notifications/read':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.id ? { ...n, read: true } : n,
        ),
      }

    case 'notifications/readAll':
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) }

    case 'settings/update':
      return { ...state, settings: { ...state.settings, ...action.patch } }

    default:
      return state
  }
}

export interface Store {
  state: AppState
  dispatch: (a: Action) => void
  actions: {
    toggleHabit: (date: ISO, habitId: string) => void
    setHabit: (date: ISO, habitId: string, done: boolean) => void
    addHabit: (habit: Omit<Habit, 'id' | 'position' | 'createdAt'>) => void
    updateHabit: (id: string, patch: Partial<Habit>) => void
    removeHabit: (id: string) => void

    addTask: (t: Omit<Task, 'id' | 'createdAt' | 'completed' | 'completedAt'>) => void
    updateTask: (id: string, patch: Partial<Task>) => void
    removeTask: (id: string) => void
    toggleTask: (id: string) => void

    addNote: (n: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void
    updateNote: (id: string, patch: Partial<Note>) => void
    removeNote: (id: string) => void

    addGoal: (g: Omit<Goal, 'id' | 'createdAt'>) => void
    updateGoal: (id: string, patch: Partial<Goal>) => void
    removeGoal: (id: string) => void

    addReminder: (r: Omit<Reminder, 'id' | 'createdAt' | 'fired'>) => void
    updateReminder: (id: string, patch: Partial<Reminder>) => void
    removeReminder: (id: string) => void

    notify: (n: { kind: 'reminder' | 'deadline' | 'milestone' | 'streak' | 'info'; title: string; body: string }) => void
    markNotificationRead: (id: string) => void
    markAllNotificationsRead: () => void
    removeNotification: (id: string) => void

    updateSettings: (patch: Partial<Settings>) => void
    setChannel: (ch: NotificationChannel, patch: Partial<Settings['channels'][NotificationChannel]>) => void
    resetAll: () => void
  }
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [state, dispatch] = useReducer(reducer, undefined, buildSeedState)
  const [booted, setBooted] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const skipNextSave = useRef(true)

  // Simulated boot so loading skeletons are visible rather than a blank flash.
  useEffect(() => {
    const id = window.setTimeout(() => setBooted(true), 420)
    return () => window.clearTimeout(id)
  }, [])

  // Hydrate from Supabase whenever the authenticated user changes.
  useEffect(() => {
    let active = true

    if (!user) {
      setHydrated(false)
      skipNextSave.current = true
      dispatch({ type: 'reset', state: buildSeedState() })
      return
    }

    setHydrated(false)
    ;(async () => {
      const { data, error } = await supabase
        .from('user_state')
        .select('state')
        .eq('user_id', user.id)
        .maybeSingle()

      if (!active) return

      if (!error && data?.state) {
        const stored = data.state as AppState
        if (stored.settings && Array.isArray(stored.tasks)) {
          skipNextSave.current = true
          dispatch({ type: 'hydrate', state: stored })
        }
      } else {
        // New account (or no row yet): start from the seed, persist below.
        skipNextSave.current = false
        dispatch({ type: 'hydrate', state: buildSeedState() })
      }
      setHydrated(true)
    })()

    return () => {
      active = false
    }
  }, [user?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // Persist to Supabase (debounced) while signed in. Row Level Security
  // guarantees each user can only read/write their own row.
  useEffect(() => {
    if (!user || !hydrated) return
    if (skipNextSave.current) {
      skipNextSave.current = false
      return
    }
    const id = window.setTimeout(() => {
      void supabase
        .from('user_state')
        .upsert({ user_id: user.id, state, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
        .then(({ error }) => {
          if (error) console.error('Failed to sync state:', error.message)
        })
    }, 500)
    return () => window.clearTimeout(id)
  }, [state, user, hydrated])

  const actions = useMemo<Store['actions']>(
    () => ({
      toggleHabit: (date, habitId) => dispatch({ type: 'habits/toggle', date, habitId }),
      setHabit: (date, habitId, done) => {
        const cur = state.habitEntries.some((e) => e.habitId === habitId && e.date === date)
        if (cur === done) return
        dispatch({ type: 'habits/toggle', date, habitId })
      },
      addHabit: (h) =>
        dispatch({
          type: 'habits/add',
          habit: { ...h, id: uid('h'), position: state.habits.length, createdAt: today() },
        }),
      updateHabit: (id, patch) => dispatch({ type: 'habits/update', id, patch }),
      removeHabit: (id) => dispatch({ type: 'habits/remove', id }),

      addTask: (t) =>
        dispatch({
          type: 'tasks/add',
          task: { ...t, id: uid('tk'), createdAt: today(), completed: false },
        }),
      updateTask: (id, patch) => dispatch({ type: 'tasks/update', id, patch }),
      removeTask: (id) => dispatch({ type: 'tasks/remove', id }),
      toggleTask: (id) => dispatch({ type: 'tasks/toggle', id }),

      addNote: (n) =>
        dispatch({
          type: 'notes/add',
          note: { ...n, id: uid('nt'), createdAt: nowDateTime(), updatedAt: nowDateTime() },
        }),
      updateNote: (id, patch) => dispatch({ type: 'notes/update', id, patch }),
      removeNote: (id) => dispatch({ type: 'notes/remove', id }),

      addGoal: (g) =>
        dispatch({ type: 'goals/add', goal: { ...g, id: uid('gl'), createdAt: today() } }),
      updateGoal: (id, patch) => dispatch({ type: 'goals/update', id, patch }),
      removeGoal: (id) => dispatch({ type: 'goals/remove', id }),

      addReminder: (r) =>
        dispatch({
          type: 'reminders/add',
          reminder: { ...r, id: uid('rm'), createdAt: today(), fired: false },
        }),
      updateReminder: (id, patch) => dispatch({ type: 'reminders/update', id, patch }),
      removeReminder: (id) => dispatch({ type: 'reminders/remove', id }),

      notify: (n) =>
        dispatch({
          type: 'notifications/add',
          notification: {
            ...n,
            id: uid('no'),
            read: false,
            date: today(),
            time: new Date().toTimeString().slice(0, 5),
          },
        }),
      markNotificationRead: (id) => dispatch({ type: 'notifications/read', id }),
      markAllNotificationsRead: () => dispatch({ type: 'notifications/readAll' }),
      removeNotification: (id) => dispatch({ type: 'notifications/remove', id }),

      updateSettings: (patch) => dispatch({ type: 'settings/update', patch }),
      setChannel: (ch, patch) =>
        dispatch({
          type: 'settings/update',
          patch: { channels: { ...state.settings.channels, [ch]: { ...state.settings.channels[ch], ...patch } } },
        }),
      resetAll: () => {
        if (user?.id) {
          void supabase.from('user_state').delete().eq('user_id', user.id)
        }
        skipNextSave.current = true
        dispatch({ type: 'reset', state: buildSeedState() })
      },
    }),
    [state, user],
  )

  const value = useMemo(() => ({ state, dispatch, actions }), [state, actions])

  return <StoreContext.Provider value={value}>{booted ? children : <BootSkeleton />}</StoreContext.Provider>
}

function BootSkeleton() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '244px 1fr', height: '100vh' }}>
      <div className="df-skeleton" style={{ borderRadius: 0 }} />
      <div style={{ padding: 'var(--sp-6)' }}>
        <div className="df-skeleton" style={{ width: 220, height: 24, marginBottom: 16 }} />
        <div className="df-skeleton" style={{ width: 320, height: 96, marginBottom: 16 }} />
        <div className="df-skeleton" style={{ width: '100%', height: 220 }} />
      </div>
    </div>
  )
}

export function useStore(): Store {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
