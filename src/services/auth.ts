import { supabase } from '../lib/supabase'

export interface AuthUser {
  id: string
  name: string
  email: string
}

export interface AuthSession {
  token: string
  user: AuthUser
  issuedAt: number
  expiresAt: number
  remember: boolean
}

export interface LoginInput {
  email: string
  password: string
  remember: boolean
}

export interface SignupInput {
  name: string
  email: string
  password: string
  remember: boolean
}

export type AuthResult = { ok: true; session: AuthSession | null } | { ok: false; error: string }

/** Returned by signup when email confirmation is required (no session yet). */
export const EMAIL_VERIFICATION_PENDING = 'Check your inbox to confirm your email address.'

/**
 * Auth API backed by Supabase Auth. Passwords are hashed server-side
 * (bcrypt) by Supabase and sessions are signed JWTs — nothing sensitive
 * is ever stored on the client beyond the access token.
 */
export async function login({ email, password }: LoginInput): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  })
  if (error) return { ok: false, error: error.message }
  return { ok: true, session: data.session ? toAuthSession(data.session) : null }
}

export async function signup({ name, email, password }: SignupInput): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: { name: name.trim() },
    },
  })
  if (error) return { ok: false, error: error.message }
  // With email confirmation enabled, no session is issued until the user
  // clicks the confirmation link — session will be null in that case.
  return { ok: true, session: data.session ? toAuthSession(data.session) : null }
}

export async function logout(): Promise<void> {
  await supabase.auth.signOut()
}

/**
 * Sends a password-reset email via Supabase. The redirect URL lands back on
 * the app where Supabase picks up the reset token from the URL.
 */
export async function requestPasswordReset(email: string): Promise<string | null> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: window.location.origin,
  })
  return error?.message ?? null
}

function toAuthSession(s: NonNullable<Awaited<ReturnType<typeof supabase.auth.getSession>>['data']['session']>): AuthSession {
  return {
    token: s.access_token,
    user: {
      id: s.user.id,
      name: (s.user.user_metadata?.name as string | undefined) ?? '',
      email: s.user.email ?? '',
    },
    issuedAt: Date.now(),
    expiresAt: (s.expires_at ?? Math.floor(Date.now() / 1000) + 3600) * 1000,
    remember: true,
  }
}
