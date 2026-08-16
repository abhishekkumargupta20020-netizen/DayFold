import {
  Dumbbell,
  BookOpen,
  BookMarked,
  Code2,
  Sparkles,
  Droplets,
  Moon,
  Wallet,
  Coffee,
  Bike,
  Music,
  PenLine,
  GraduationCap,
  HeartPulse,
  Footprints,
  Brain,
  Puzzle,
  Layers,
  Leaf,
  Salad,
  Sun,
  Star,
  type LucideIcon,
} from 'lucide-react'

export const HABIT_ICONS: Record<string, LucideIcon> = {
  Dumbbell,
  BookOpen,
  BookMarked,
  Code2,
  Sparkles,
  Droplets,
  Moon,
  Wallet,
  Coffee,
  Bike,
  Music,
  PenLine,
  GraduationCap,
  HeartPulse,
  Footprints,
  Brain,
  Puzzle,
  Layers,
  Leaf,
  Salad,
  Sun,
  Star,
}

export function HabitIcon({ name, size = 16 }: { name: string; size?: number }) {
  const Icon = HABIT_ICONS[name] ?? Star
  return <Icon size={size} aria-hidden />
}

export const HABIT_ICON_NAMES = Object.keys(HABIT_ICONS)
