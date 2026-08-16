const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const MIN_PASSWORD = 8
const MIN_NAME = 2

export type FieldErrors = Record<string, string>

export function validateEmail(email: string): string | null {
  if (!email.trim()) return 'Enter your email address'
  if (!EMAIL_RE.test(email.trim())) return 'Enter a valid email address'
  return null
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Enter your password'
  if (password.length < MIN_PASSWORD) return `Password must be at least ${MIN_PASSWORD} characters`
  return null
}

export function validateName(name: string): string | null {
  if (!name.trim()) return 'Enter your name'
  if (name.trim().length < MIN_NAME) return `Name must be at least ${MIN_NAME} characters`
  return null
}

export function isEmailValid(email: string): boolean {
  return validateEmail(email) === null
}
