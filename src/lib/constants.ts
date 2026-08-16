import type { ElementType } from 'react'
import { Bell, Globe, Mail, MessageCircle, Smartphone } from 'lucide-react'
import type { NotificationChannel, Priority } from '../store/types'

/** Habit presets offered across the app (icon + color). */
export const HABIT_PALETTE = [
  { icon: 'Dumbbell', color: '#6366f1' },
  { icon: 'BookOpen', color: '#0ea5e9' },
  { icon: 'BookMarked', color: '#8b5cf6' },
  { icon: 'Code2', color: '#10b981' },
  { icon: 'Sparkles', color: '#f59e0b' },
  { icon: 'Droplets', color: '#06b6d4' },
  { icon: 'Moon', color: '#6366f1' },
  { icon: 'Wallet', color: '#f43f5e' },
] as const

/** Distinct colors offered in the habit ColorPicker (palette + neutral). */
export const HABIT_COLORS = [...new Set(HABIT_PALETTE.map((p) => p.color)), '#64748b']

export const DEFAULT_CATEGORIES = ['Work', 'Study', 'Health', 'Personal', 'Finance', 'Household']

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export const PRIORITY_TONE: Record<Priority, string> = {
  low: 'var(--color-faint)',
  medium: 'var(--color-warning)',
  high: 'var(--color-danger)',
}

export const CHANNEL_IDS: NotificationChannel[] = ['inApp', 'whatsapp', 'sms', 'email', 'browser']

export const CHANNEL_META: {
  id: NotificationChannel
  label: string
  desc: string
  icon: ElementType
  placeholder: string
}[] = [
  { id: 'inApp', label: 'In-app', desc: 'Notifications inside Dayfold.', icon: Bell, placeholder: '' },
  { id: 'whatsapp', label: 'WhatsApp', desc: 'Reminders delivered to WhatsApp.', icon: MessageCircle, placeholder: '+91 XXXXX XXXXX' },
  { id: 'sms', label: 'SMS', desc: 'Text-message reminders.', icon: Smartphone, placeholder: '+91 XXXXX XXXXX' },
  { id: 'email', label: 'Email', desc: 'Email digests and reminders.', icon: Mail, placeholder: 'you@example.com' },
  { id: 'browser', label: 'Browser', desc: 'Desktop browser notifications.', icon: Globe, placeholder: '' },
]
