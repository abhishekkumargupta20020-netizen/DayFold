import type { Habit, HabitEntry, Task } from './types'
import { addDays, fromISO, monthDays, monthStart, toISO, today } from '../lib/date'

/** Safe completion ratio: `done/total`, 0 when there is nothing to count. */
export const pct = (done: number, total: number): number => (total === 0 ? 0 : done / total)

/** Is the habit marked done on this date? */
export function isHabitDone(entries: HabitEntry[], habitId: string, date: string): boolean {
  return entries.some((e) => e.habitId === habitId && e.date === date && e.done)
}

export function habitEntry(entries: HabitEntry[], habitId: string, date: string): HabitEntry | undefined {
  return entries.find((e) => e.habitId === habitId && e.date === date)
}

/**
 * Current streak ending today (or any anchor date). Counts consecutive
 * done-days going backwards; a day with no entry counts as missed.
 */
export function currentStreak(entries: HabitEntry[], habitId: string, anchor: string = today()): number {
  let streak = 0
  let cursor = anchor
  for (let i = 0; i < 366; i++) {
    if (isHabitDone(entries, habitId, cursor)) {
      streak += 1
      cursor = addDays(cursor, -1)
    } else {
      break
    }
  }
  return streak
}

/** Longest streak over all recorded days up to anchor. */
export function bestStreak(entries: HabitEntry[], habitId: string, anchor: string = today()): number {
  let best = 0
  let run = 0
  const start = fromISO(monthStart(anchor))
  start.setFullYear(start.getFullYear() - 1)
  let cursor = toISO(start)
  const end = addDays(anchor, 1)
  while (cursor < end) {
    if (isHabitDone(entries, habitId, cursor)) {
      run += 1
      if (run > best) best = run
    } else {
      run = 0
    }
    cursor = addDays(cursor, 1)
  }
  return best
}

/** Completion % of a habit for a month (elapsed days only for current month). */
export function habitMonthlyRate(
  entries: HabitEntry[],
  habitId: string,
  iso: string,
  anchor: string = today(),
): { pct: number; done: number; total: number } {
  const days = monthDays(iso, anchor)
  const done = days.filter((d) => isHabitDone(entries, habitId, d)).length
  const total = days.length
  return { pct: pct(done, total), done, total }
}

export interface DayHabitStatus {
  done: number
  total: number
}

/** Overall habit completion for a single date. */
export function dayHabits(habits: Habit[], entries: HabitEntry[], date: string): DayHabitStatus {
  const active = habits.filter((h) => !h.archived && h.createdAt <= date)
  const done = active.filter((h) => isHabitDone(entries, h.id, date)).length
  return { done, total: active.length }
}

export interface MonthProgress {
  pct: number
  done: number
  total: number
  daysElapsed: number
}

/** Habit progress across a whole month (elapsed days only). */
export function monthHabitProgress(
  habits: Habit[],
  entries: HabitEntry[],
  iso: string,
  anchor: string = today(),
): MonthProgress {
  const days = monthDays(iso, anchor)
  const active = habits.filter((h) => !h.archived)
  let done = 0
  let total = 0
  for (const day of days) {
    for (const h of active) {
      if (h.createdAt <= day) {
        total += 1
        if (isHabitDone(entries, h.id, day)) done += 1
      }
    }
  }
  return { pct: pct(done, total), done, total, daysElapsed: days.length }
}

/** Task progress for a date. */
export function dayTasks(tasks: Task[], date: string) {
  const list = tasks.filter((t) => t.date === date)
  const done = list.filter((t) => t.completed).length
  return { done, total: list.length, list }
}

/** Combined task + habit completion for a date, as a 0–100 percentage. */
export function dayProgress(
  habits: Habit[],
  entries: HabitEntry[],
  tasks: Task[],
  date: string,
): { done: number; total: number; pct: number } {
  const h = dayHabits(habits, entries, date)
  const t = dayTasks(tasks, date)
  const done = h.done + t.done
  const total = h.total + t.total
  return { done, total, pct: pct(done, total) }
}

/** Task completion rate between two dates (inclusive). */
export function tasksCompletedBetween(tasks: Task[], from: string, to: string): number {
  return tasks.filter(
    (t) => t.completed && t.date >= from && t.date <= to,
  ).length
}

export function tasksCreatedBetween(tasks: Task[], from: string, to: string): number {
  return tasks.filter((t) => t.date >= from && t.date <= to).length
}

/** Per-day completed tasks for the last `days` days, oldest first. */
export function activitySeries(tasks: Task[], days: number): { date: string; count: number }[] {
  const out: { date: string; count: number }[] = []
  const t = today()
  for (let i = days - 1; i >= 0; i--) {
    const date = addDays(t, -i)
    out.push({ date, count: tasks.filter((x) => x.completed && x.date === date).length })
  }
  return out
}

/** Completion rate for each habit over the last `days` days. */
export function habitRates(
  habits: Habit[],
  entries: HabitEntry[],
  days: number,
  anchor: string = today(),
): { habit: Habit; rate: number; done: number; total: number; streak: number }[] {
  const start = addDays(anchor, -(days - 1))
  return habits
    .filter((h) => !h.archived)
    .map((h) => {
      let done = 0
      let total = 0
      let cursor = start
      while (cursor <= anchor) {
        if (h.createdAt <= cursor) {
          total += 1
          if (isHabitDone(entries, h.id, cursor)) done += 1
        }
        cursor = addDays(cursor, 1)
      }
      return {
        habit: h,
        rate: pct(done, total),
        done,
        total,
        streak: currentStreak(entries, h.id, anchor),
      }
    })
}

export type HeatLevel = 0 | 1 | 2 | 3 | 4

/** Productivity heatmap for last ~15 weeks. */
export function habitHeatmap(
  habits: Habit[],
  entries: HabitEntry[],
  weeks = 15,
  anchor: string = today(),
): { date: string; level: HeatLevel; pct: number }[] {
  const days = weeks * 7
  const start = addDays(anchor, -(days - 1))
  const out: { date: string; level: HeatLevel; pct: number }[] = []
  let cursor = start
  while (cursor <= anchor) {
    const { done, total } = dayHabits(habits, entries, cursor)
    const pct = total === 0 ? 0 : done / total
    let level: HeatLevel = 0
    if (pct > 0 && pct <= 0.25) level = 1
    else if (pct <= 0.5) level = 2
    else if (pct <= 0.75) level = 3
    else if (pct > 0.75) level = 4
    out.push({ date: cursor, level, pct })
    cursor = addDays(cursor, 1)
  }
  return out
}

/** Which weekday is the user most productive (completed tasks). */
export function productiveWeekday(tasks: Task[]): { day: string; count: number }[] {
  const counts = [0, 0, 0, 0, 0, 0, 0]
  for (const t of tasks) {
    if (!t.completed) continue
    counts[fromISO(t.date).getDay()] += 1
  }
  return [
    { day: 'Mon', count: counts[1] },
    { day: 'Tue', count: counts[2] },
    { day: 'Wed', count: counts[3] },
    { day: 'Thu', count: counts[4] },
    { day: 'Fri', count: counts[5] },
    { day: 'Sat', count: counts[6] },
    { day: 'Sun', count: counts[0] },
  ]
}
