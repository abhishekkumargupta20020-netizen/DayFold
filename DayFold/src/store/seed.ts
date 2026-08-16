import type { AppState, Habit, Priority, Task, Reminder } from './types'
import { addDays, monthKey, monthStart, monthLabel, nowTime, pad2, today } from '../lib/date'
import { DEFAULT_CATEGORIES } from '../lib/constants'

/** Deterministic pseudo-random from a string seed. */
function hash(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return ((h >>> 0) % 1000) / 1000
}

export function buildSeedState(): AppState {
  const t = today()
  const month = monthKey(t)
  const habits: Habit[] = [
    { id: 'h-exercise', name: 'Exercise', icon: 'Dumbbell', color: '#6366f1', createdAt: addDays(t, -96), archived: false, position: 0 },
    { id: 'h-study', name: 'Study', icon: 'BookOpen', color: '#0ea5e9', createdAt: addDays(t, -96), archived: false, position: 1 },
    { id: 'h-reading', name: 'Reading', icon: 'BookMarked', color: '#8b5cf6', createdAt: addDays(t, -88), archived: false, position: 2 },
    { id: 'h-coding', name: 'Coding', icon: 'Code2', color: '#10b981', createdAt: addDays(t, -80), archived: false, position: 3 },
    { id: 'h-meditate', name: 'Meditation', icon: 'Sparkles', color: '#f59e0b', createdAt: addDays(t, -70), archived: false, position: 4 },
    { id: 'h-hydrate', name: 'Hydration', icon: 'Droplets', color: '#06b6d4', createdAt: addDays(t, -96), archived: false, position: 5 },
  ]

  // Reliability per habit → deterministic but varied completion.
  const reliability: Record<string, number> = {
    'h-exercise': 0.88,
    'h-study': 0.8,
    'h-reading': 0.62,
    'h-coding': 0.86,
    'h-meditate': 0.55,
    'h-hydrate': 0.9,
  }

  const habitEntries = []
  const weekdaysOnly = ['h-exercise', 'h-study', 'h-coding', 'h-reading', 'h-hydrate']

  for (let i = 96; i >= 0; i--) {
    const date = addDays(t, -i)
    const dow = new Date(date).getDay()
    for (const h of habits) {
      if (h.createdAt > date) continue
      let done = hash(`day:${date}:${h.id}`) < reliability[h.id]
      // Rest on Sundays for physical habits.
      if ((h.id === 'h-exercise' || h.id === 'h-meditate') && dow === 0) done = false
      if (h.id === 'h-reading' && dow === 6) done = false
      if (weekdaysOnly.includes(h.id) && (dow === 0 || dow === 6)) continue
      habitEntries.push({ habitId: h.id, date, done })
    }
  }

  // Force a clean 7-day streak ending today on Exercise.
  for (let i = 6; i >= 0; i--) {
    const date = addDays(t, -i)
    habitEntries.push({ habitId: 'h-exercise', date, done: true })
  }
  // Coding: 2-day streak.
  habitEntries.push({ habitId: 'h-coding', date: t, done: true })
  habitEntries.push({ habitId: 'h-coding', date: addDays(t, -1), done: true })
  // Reading: missed today and yesterday → broken streak.
  habitEntries.push({ habitId: 'h-reading', date: addDays(t, -3), done: true })
  habitEntries.push({ habitId: 'h-reading', date: addDays(t, -4), done: true })

  const tasks: Task[] = [
    { id: 'tk-1', title: 'Complete SOC documentation', date: t, time: '20:00', priority: 'high' as Priority, category: 'Work', notes: 'Final review before submission.', completed: true, completedAt: `${t}T09:12:00`, reminder: { time: '19:00', channels: ['inApp', 'whatsapp'] }, repeat: 'none' as const, createdAt: addDays(t, -2) },
    { id: 'tk-2', title: 'Finish React component library', date: t, time: '16:30', priority: 'medium' as Priority, category: 'Work', notes: '', completed: true, completedAt: `${t}T12:40:00`, reminder: null, repeat: 'none' as const, createdAt: addDays(t, -1) },
    { id: 'tk-3', title: 'Review cybersecurity CTF write-up', date: t, time: '18:00', priority: 'high' as Priority, category: 'Study', notes: '', completed: false, reminder: { time: '17:30', channels: ['inApp'] }, repeat: 'none' as const, createdAt: addDays(t, -1) },
    { id: 'tk-4', title: 'Prepare presentation slides', date: t, time: '21:00', priority: 'low' as Priority, category: 'Work', notes: '', completed: false, reminder: null, repeat: 'none' as const, createdAt: addDays(t, -1) },
    { id: 'tk-5', title: 'Morning run — 5k', date: t, time: '07:00', priority: 'low' as Priority, category: 'Health', notes: '', completed: true, completedAt: `${t}T07:24:00`, reminder: null, repeat: 'none' as const, createdAt: addDays(t, -3) },
    { id: 'tk-6', title: 'Submit assignment', date: addDays(t, 1), time: '23:59', priority: 'high' as Priority, category: 'Study', notes: '', completed: false, reminder: { time: '21:00', channels: ['inApp', 'whatsapp'] }, repeat: 'none' as const, createdAt: addDays(t, -3) },
    { id: 'tk-7', title: 'Weekly review with team', date: addDays(t, 1), time: '10:00', priority: 'medium' as Priority, category: 'Work', notes: '', completed: false, reminder: null, repeat: 'weekly' as const, createdAt: addDays(t, -10) },
    { id: 'tk-8', title: 'Gym — upper body', date: addDays(t, 2), time: '07:00', priority: 'low' as Priority, category: 'Health', notes: '', completed: false, reminder: null, repeat: 'none' as const, createdAt: addDays(t, -1) },
    { id: 'tk-9', title: 'Update portfolio site', date: addDays(t, 3), time: '19:00', priority: 'medium' as Priority, category: 'Personal', notes: 'Add CTF projects section.', completed: false, reminder: null, repeat: 'none' as const, createdAt: addDays(t, -1) },
    { id: 'tk-10', title: 'Pay electricity bill', date: addDays(t, -2), time: '12:00', priority: 'medium' as Priority, category: 'Finance', notes: '', completed: false, reminder: { time: '09:00', channels: ['inApp'] }, repeat: 'none' as const, createdAt: addDays(t, -5) },
    { id: 'tk-11', title: 'Send project proposal draft', date: addDays(t, 5), time: '11:00', priority: 'high' as Priority, category: 'Work', notes: '', completed: false, reminder: null, repeat: 'none' as const, createdAt: addDays(t, -1) },
    { id: 'tk-12', title: 'Call parents', date: addDays(t, -1), time: '19:30', priority: 'low' as Priority, category: 'Personal', notes: '', completed: true, completedAt: `${addDays(t, -1)}T19:35:00`, reminder: null, repeat: 'none' as const, createdAt: addDays(t, -7) },
  ]

  const notes = [
    {
      id: 'nt-1',
      title: `Daily note — ${new Date().getDate()}`,
      content: 'Solid day overall. Finished the component library and hit the gym.\n\nNeed to finish documentation before the evening review.',
      date: t,
      category: 'Work',
      pinned: false,
      archived: false,
      kind: 'daily' as const,
      createdAt: `${t}T08:30:00`,
      updatedAt: `${t}T08:30:00`,
    },
    {
      id: 'nt-2',
      title: `Monthly notes — ${monthLabel(month)}`,
      content:
        '# Important This Month\n- Finish project\n- Prepare presentation\n- Complete CTF goals\n\n# Priorities\n1. Cybersecurity project\n2. College work\n3. Portfolio\n\n# Reflection\n\nWhat went well?\nConsistent gym habit, steady coding output.\n\nWhat needs improvement?\nReading has slipped — protect the evening slot.\n\nWhat should carry forward?\nThe 30-minute morning focus block.',
      date: monthStart(t),
      category: 'Planning',
      pinned: true,
      archived: false,
      kind: 'monthly' as const,
      month,
      createdAt: `${monthStart(t)}T09:00:00`,
      updatedAt: `${monthStart(t)}T09:00:00`,
    },
    {
      id: 'nt-3',
      title: 'Idea — lightweight habit API',
      content: 'Consider building a tiny REST API around the habit model so future clients can sync. Keep the data model flat and idempotent.',
      date: addDays(t, -4),
      category: 'Ideas',
      pinned: false,
      archived: false,
      kind: 'general' as const,
      createdAt: `${addDays(t, -4)}T21:15:00`,
      updatedAt: `${addDays(t, -4)}T21:15:00`,
    },
    {
      id: 'nt-4',
      title: 'Books to read this quarter',
      content: '- The Pragmatic Programmer\n- Designing Data-Intensive Applications\n- Deep Work\n\nRead at least 20 minutes before bed.',
      date: addDays(t, -9),
      category: 'Reading',
      pinned: false,
      archived: false,
      kind: 'general' as const,
      createdAt: `${addDays(t, -9)}T20:00:00`,
      updatedAt: `${addDays(t, -9)}T20:00:00`,
    },
  ]

  const goals = [
    { id: 'gl-1', title: 'Cybersecurity practice', habitId: 'h-coding', targetDays: 25, currentDays: 16, period: 'month' as const, month, color: '#10b981', createdAt: addDays(t, -30) },
    { id: 'gl-2', title: 'Work out consistently', habitId: 'h-exercise', targetDays: 22, currentDays: 18, period: 'month' as const, month, color: '#6366f1', createdAt: addDays(t, -30) },
    { id: 'gl-3', title: 'Deep study blocks', habitId: 'h-study', targetDays: 20, currentDays: 13, period: 'month' as const, month, color: '#0ea5e9', createdAt: addDays(t, -30) },
    { id: 'gl-4', title: 'Read 4 books this quarter', targetDays: 30, currentDays: 12, period: 'custom' as const, month: undefined, color: '#8b5cf6', createdAt: addDays(t, -40) },
  ]

  const reminders: Reminder[] = [
    { id: 'rm-1', title: 'Project deadline — review', date: t, time: '20:00', repeat: 'none' as const, channels: ['inApp', 'whatsapp'] as const, enabled: true, fired: false, createdAt: addDays(t, -1) },
    { id: 'rm-2', title: 'Morning stand-up prep', date: addDays(t, 1), time: '09:00', repeat: 'daily' as const, channels: ['inApp'] as const, enabled: true, fired: false, createdAt: addDays(t, -1) },
    { id: 'rm-3', title: 'Submit assignment', date: addDays(t, 1), time: '21:00', repeat: 'none' as const, channels: ['inApp', 'whatsapp'] as const, enabled: true, fired: false, createdAt: addDays(t, -3) },
    { id: 'rm-4', title: 'Weekly review', date: addDays(t, 5), time: '18:00', repeat: 'weekly' as const, channels: ['inApp'] as const, enabled: true, fired: false, createdAt: addDays(t, -8) },
  ]

  const notifications = [
    {
      id: 'no-1', kind: 'reminder' as const, title: 'Task reminder', body: 'Review cybersecurity CTF write-up at 6:00 PM.',
      date: t, time: '11:00', read: false,
    },
    {
      id: 'no-2', kind: 'streak' as const, title: '7-day streak', body: 'Exercise — 7 days in a row. Keep it going.',
      date: t, time: '07:30', read: false,
    },
    {
      id: 'no-3', kind: 'deadline' as const, title: 'Deadline approaching', body: 'Assignment is due tomorrow.',
      date: addDays(t, -1), time: '18:00', read: true,
    },
    {
      id: 'no-4', kind: 'milestone' as const, title: 'Habit completed', body: 'Your study habit hit 80% completion this month.',
      date: addDays(t, -2), time: '20:10', read: true,
    },
  ]

  return {
    habits,
    habitEntries,
    tasks,
    notes,
    goals,
    reminders,
    notifications,
    settings: {
      name: 'Alex',
      theme: 'system',
      weekStart: 'monday',
      categories: DEFAULT_CATEGORIES,
      onboarded: false,
      channels: {
        inApp: { connected: true },
        whatsapp: { connected: true, value: '+91 98XXX XXXXX' },
        sms: { connected: false },
        email: { connected: true, value: 'alex@example.com' },
        browser: { connected: false },
      },
      reminderLeadMins: 10,
    },
  }
}

export function nowDateTime(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${nowTime()}`
}
