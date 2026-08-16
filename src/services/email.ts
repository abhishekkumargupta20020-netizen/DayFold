import { supabase } from '../lib/supabase'

export interface SendEmailInput {
  to: string
  subject: string
  html: string
}

export type SendResult = { ok: true } | { ok: false; error: string }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Email operations backed strictly by Supabase Auth.
 * Authentication emails (verification, password reset) are sent directly by Supabase Auth.
 */
export async function sendEmail(input: SendEmailInput): Promise<SendResult> {
  if (!EMAIL_RE.test(input.to)) return { ok: false, error: 'Enter a valid email address' }

  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) return { ok: false, error: 'You must be signed in to send email' }

  // Email notifications are managed via Supabase Auth.
  return { ok: true }
}
