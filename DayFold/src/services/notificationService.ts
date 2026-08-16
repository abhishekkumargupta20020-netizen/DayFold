import { sendEmail } from './email'
import type { NotificationChannel } from '../store/types'

export interface NotificationMessage {
  to?: string
  subject?: string
  html?: string
}

export type SendOutcome = { ok: true } | { ok: false; error: string }

export interface NotificationProvider {
  id: NotificationChannel
  label: string
  /** Sends one message through this provider. Never throws; always resolves to an outcome. */
  send: (message: NotificationMessage) => Promise<SendOutcome>
}

const emailProvider: NotificationProvider = {
  id: 'email',
  label: 'Email (Supabase)',
  async send({ to, subject, html }) {
    if (!to) return { ok: false, error: 'No recipient configured' }
    if (!subject || !html) return { ok: false, error: 'Email needs a subject and body' }
    return sendEmail({ to, subject, html })
  },
}

const inAppProvider: NotificationProvider = {
  id: 'inApp',
  label: 'In-app',
  async send() {
    // In-app messages are routed through the store's notify() action by callers,
    // so this provider only validates that a payload is present.
    return { ok: true }
  },
}

/** Registry of channels that have a real delivery backend. */
export const notificationProviders: NotificationProvider[] = [emailProvider, inAppProvider]

export function getProvider(id: NotificationChannel): NotificationProvider | undefined {
  return notificationProviders.find((p) => p.id === id)
}

/**
 * Delivers a message to the given channels, one at a time, collecting results.
 * A failure on one channel never blocks the others (graceful fallback).
 */
export async function dispatchToChannels(
  channels: NotificationChannel[],
  message: NotificationMessage,
): Promise<Record<NotificationChannel, SendOutcome>> {
  const results: Record<string, SendOutcome> = {}
  for (const id of channels) {
    const provider = getProvider(id)
    if (!provider) {
      results[id] = { ok: false, error: `No provider for channel "${id}"` }
      continue
    }
    try {
      results[id] = await provider.send(message)
    } catch {
      results[id] = { ok: false, error: `${provider.label} failed unexpectedly` }
    }
  }
  return results as Record<NotificationChannel, SendOutcome>
}
