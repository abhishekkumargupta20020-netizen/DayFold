import type { ISO } from '../lib/date'
import type { FitnessProfile } from '../lib/calculators'
import type { CustomPlan, CustomDiet } from '../lib/fitnessData'

export type Priority = 'high' | 'medium' | 'low'
export type Repeat = 'none' | 'daily' | 'weekdays' | 'weekly' | 'monthly'
export type Theme = 'light' | 'dark' | 'system'
export type NoteKind = 'general' | 'daily' | 'monthly'
export type NotificationChannel = 'inApp' | 'whatsapp' | 'sms' | 'email' | 'browser'

export interface Habit {
  id: string
  name: string
  icon: string
  color: string
  createdAt: ISO
  archived: boolean
  position: number
}

/** done = true means habit marked complete for that date */
export interface HabitEntry {
  habitId: string
  date: ISO
  done: boolean
}

export interface Task {
  id: string
  title: string
  date: ISO
  time?: string
  priority: Priority
  category?: string
  notes?: string
  completed: boolean
  completedAt?: ISO
  reminder?: { time: string; channels: NotificationChannel[] } | null
  repeat: Repeat
  createdAt: ISO
}

export interface Note {
  id: string
  title: string
  content: string
  date: ISO
  category?: string
  pinned: boolean
  archived: boolean
  kind: NoteKind
  month?: string
  createdAt: ISO
  updatedAt: ISO
}

export interface Goal {
  id: string
  title: string
  habitId?: string
  targetDays: number
  currentDays: number
  period: 'month' | 'custom'
  month?: string
  color: string
  createdAt: ISO
}

export interface Reminder {
  id: string
  title: string
  date: ISO
  time: string
  repeat: Repeat
  channels: NotificationChannel[]
  enabled: boolean
  fired: boolean
  createdAt: ISO
}

export interface AppNotification {
  id: string
  kind: 'reminder' | 'deadline' | 'milestone' | 'streak' | 'info'
  title: string
  body: string
  date: ISO
  time: string
  read: boolean
}

export interface ChannelState {
  connected: boolean
  value?: string
}

export interface Settings {
  name: string
  theme: Theme
  weekStart: 'monday' | 'sunday'
  categories: string[]
  onboarded: boolean
  channels: Record<NotificationChannel, ChannelState>
  reminderLeadMins: number
  /** Body stats saved from the fitness calculators. */
  fitnessProfile?: FitnessProfile
  /** User-customized weekly workout plan (missing days fall back to defaults). */
  customPlan?: CustomPlan
  /** User-customized Indian diet items (missing meals fall back to defaults). */
  customDiet?: CustomDiet
}

export interface AppState {
  habits: Habit[]
  habitEntries: HabitEntry[]
  tasks: Task[]
  notes: Note[]
  goals: Goal[]
  reminders: Reminder[]
  notifications: AppNotification[]
  settings: Settings
}
