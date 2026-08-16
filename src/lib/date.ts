export type ISO = string

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export const WEEKDAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** Zero-pad a number to two digits. */
export const pad2 = (n: number) => String(n).padStart(2, '0')

/** Convert a Date to a local YYYY-MM-DD string. */
export function toISO(date: Date): ISO {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

/** Parse YYYY-MM-DD into a local Date at midnight. */
export function fromISO(iso: ISO): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function today(): ISO {
  return toISO(new Date())
}

export function addDays(iso: ISO, days: number): ISO {
  const d = fromISO(iso)
  d.setDate(d.getDate() + days)
  return toISO(d)
}

export function addMonths(iso: ISO, months: number): ISO {
  const d = fromISO(iso)
  d.setDate(1)
  d.setMonth(d.getMonth() + months)
  return toISO(d)
}

export function addYears(iso: ISO, years: number): ISO {
  const d = fromISO(iso)
  d.setFullYear(d.getFullYear() + years)
  return toISO(d)
}

/** Days in the month containing `iso`. */
export function daysInMonth(iso: ISO): number {
  const d = fromISO(iso)
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
}

export function monthKey(iso: ISO): string {
  return iso.slice(0, 7)
}

export function monthLabel(iso: ISO): string {
  const d = fromISO(iso.length === 7 ? `${iso}-01` : iso)
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export function weekdayOf(iso: ISO): number {
  return fromISO(iso).getDay()
}

/** Build a calendar grid for the month, each cell ISO or null. */
export function monthGrid(iso: ISO, weekStartsMonday = true): (ISO | null)[] {
  const year = Number(iso.slice(0, 4))
  const month = Number(iso.slice(5, 7))
  const first = new Date(year, month - 1, 1)
  const startDow = (first.getDay() + (weekStartsMonday ? 6 : 0)) % 7
  const cells: (ISO | null)[] = []
  const days = new Date(year, month, 0).getDate()

  for (let i = 0; i < startDow; i++) cells.push(null)
  for (let d = 1; d <= days; d++) cells.push(`${year}-${pad2(month)}-${pad2(d)}`)
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export function isSameDay(a: ISO, b: ISO): boolean {
  return a === b
}

export function isWeekend(iso: ISO): boolean {
  const d = fromISO(iso).getDay()
  return d === 0 || d === 6
}

/** Format ISO as "Friday, August 8" */
export function formatDay(iso: ISO): string {
  const d = fromISO(iso)
  return `${WEEKDAYS[(d.getDay() + 6) % 7]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`
}

/** Format ISO as "Friday, August 8, 2026" */
export function formatDayLong(iso: ISO): string {
  const d = fromISO(iso)
  return `${WEEKDAYS[(d.getDay() + 6) % 7]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}

/** Short date label "Aug 8" */
export function formatShort(iso: ISO): string {
  const d = fromISO(iso)
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`
}

/** "8 Aug" */
export function formatShortReversed(iso: ISO): string {
  const d = fromISO(iso)
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`
}

/** Relative time for notifications: "10 minutes ago", "Yesterday", etc. */
export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime()
  const now = Date.now()
  const diff = now - then
  if (diff < 0) return 'just now'
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min} minute${min === 1 ? '' : 's'} ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr} hour${hr === 1 ? '' : 's'} ago`
  const day = Math.floor(hr / 24)
  if (day === 1) return 'yesterday'
  if (day < 7) return `${day} days ago`
  const wk = Math.floor(day / 7)
  if (wk < 5) return `${wk} week${wk === 1 ? '' : 's'} ago`
  return formatShort(toISO(new Date(then)))
}

export function timeAgoGroup(iso: string): 'today' | 'yesterday' | 'earlier' {
  const then = toISO(fromISO(toISO(new Date(iso))))
  const t = today()
  if (then === t) return 'today'
  if (then === addDays(t, -1)) return 'yesterday'
  return 'earlier'
}

/** Format 24h "14:05" as "2:05 PM". */
export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 === 0 ? 12 : h % 12
  return `${hour}:${pad2(m)} ${period}`
}

export function nowTime(): string {
  const d = new Date()
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

/** Name of the day of week for a weekday index 0-6 (Mon-first). */
export function weekdayName(idx: number): string {
  return WEEKDAYS[idx % 7]
}

export function weekdayShortName(idx: number): string {
  return WEEKDAYS_SHORT[idx % 7]
}

export const DAY_KEYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const

/** Greeting based on hour of day. */
export function greeting(): string {
  const h = new Date().getHours()
  if (h < 5) return 'Good evening'
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export function fullDateToday(): string {
  const d = new Date()
  return `${WEEKDAYS[(d.getDay() + 6) % 7]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`
}

export function monthStart(iso: ISO): ISO {
  return iso.slice(0, 7) + '-01'
}

/**
 * Every day of the month containing `iso`, as local ISO strings, up to and
 * including `anchor` (only elapsed days for the current month). ISO strings
 * sort lexically, so simple comparisons work.
 */
export function monthDays(iso: ISO, anchor: ISO = today()): ISO[] {
  const days: ISO[] = []
  const count = daysInMonth(iso)
  const prefix = iso.slice(0, 7)
  for (let d = 1; d <= count; d++) {
    const day = `${prefix}-${pad2(d)}`
    if (day <= anchor) days.push(day)
  }
  return days
}
