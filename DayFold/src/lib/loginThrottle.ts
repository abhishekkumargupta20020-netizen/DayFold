/**
 * Client-side brute-force protection for the login form.
 * After MAX_FAILS consecutive failures for one email, further attempts are
 * blocked for a lock window that doubles with every extra failure.
 */

const STORAGE_KEY = 'df_login_throttle'
const MAX_FAILS = 5
const BASE_LOCK_MS = 30_000
const MAX_LOCK_MS = 15 * 60_000

interface ThrottleEntry {
  fails: number
  lockedUntil: number
}

type ThrottleMap = Record<string, ThrottleEntry>

function normalize(email: string): string {
  return email.trim().toLowerCase()
}

function load(): ThrottleMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as ThrottleMap
    // Drop expired locks so the map does not grow unbounded.
    const now = Date.now()
    for (const key of Object.keys(parsed)) {
      if (parsed[key].lockedUntil && parsed[key].lockedUntil < now) parsed[key].lockedUntil = 0
      if (!parsed[key].fails && !parsed[key].lockedUntil) delete parsed[key]
    }
    return parsed
  } catch {
    return {}
  }
}

function save(map: ThrottleMap): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
  } catch {
    /* storage unavailable — throttle silently disabled */
  }
}

/** Milliseconds remaining in an active lock, or 0 when login is allowed. */
export function lockRemaining(email: string): number {
  const entry = load()[normalize(email)]
  if (!entry) return 0
  return Math.max(0, entry.lockedUntil - Date.now())
}

/** Record a failed attempt; returns the lock duration just triggered (0 if none). */
export function registerFailure(email: string): number {
  const map = load()
  const key = normalize(email)
  const entry = map[key] ?? { fails: 0, lockedUntil: 0 }
  entry.fails += 1
  let lockedMs = 0
  if (entry.fails >= MAX_FAILS) {
    lockedMs = Math.min(BASE_LOCK_MS * 2 ** (entry.fails - MAX_FAILS), MAX_LOCK_MS)
    entry.lockedUntil = Date.now() + lockedMs
  }
  map[key] = entry
  save(map)
  return lockedMs
}

/** Clear the record for an email after a successful login. */
export function registerSuccess(email: string): void {
  const map = load()
  delete map[normalize(email)]
  save(map)
}

/** Human-readable remaining time, e.g. "45s" or "12m 30s". */
export function formatLock(ms: number): string {
  const totalSec = Math.ceil(ms / 1000)
  if (totalSec < 60) return `${totalSec}s`
  const min = Math.floor(totalSec / 60)
  const sec = totalSec % 60
  return sec ? `${min}m ${sec}s` : `${min}m`
}
