import { useState } from 'react'
import { Check, Plus, Send, X, Trash2 } from 'lucide-react'
import { useStore } from '../store/store'
import { useToast } from '../components/ui/Toast'
import { Card, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input, Field } from '../components/ui/fields'
import { Modal, ConfirmDialog } from '../components/ui/overlay'
import { Segmented } from '../components/ui/Tabs'
import { CHANNEL_META } from '../lib/constants'
import { EMAIL_COLORS, renderEmail } from '../lib/emailTemplate'
import { dispatchToChannels } from '../services/notificationService'
import type { NotificationChannel } from '../store/types'

export function Settings() {
  const { state, actions } = useStore()
  const { toast } = useToast()
  const [managing, setManaging] = useState<NotificationChannel | null>(null)
  const [value, setValue] = useState('')
  const [sending, setSending] = useState(false)
  const [newCategory, setNewCategory] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  const s = state.settings

  const connect = (ch: NotificationChannel, v?: string) => {
    actions.setChannel(ch, { connected: true, value: v })
    toast(`${CHANNEL_META.find((c) => c.id === ch)?.label} connected`)
  }

  const disconnect = (ch: NotificationChannel) => {
    actions.setChannel(ch, { connected: false, value: undefined })
    toast(`${CHANNEL_META.find((c) => c.id === ch)?.label} disconnected`, 'warning')
  }

  const sendTest = async () => {
    const target = value || s.channels.email?.value
    if (!target) {
      toast('Enter an email address first', 'warning')
      return
    }
    setSending(true)
    const result = await dispatchToChannels(['email'], {
      to: target,
      subject: 'Dayfold — your email notifications are working',
      html: renderEmail({
        preheader: 'This is a test email from Dayfold',
        title: 'Email notifications are working',
        subtitle: 'Dayfold · Test message',
        body: `
          <p style="margin:0 0 20px;font-size:16px;line-height:1.7;color:${EMAIL_COLORS.text};font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif">Hi there,</p>
          <p style="margin:0 0 20px;font-size:16px;line-height:1.7;color:${EMAIL_COLORS.text};font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif">This is a test email from <strong>Dayfold</strong> — your personal productivity tracker. If you can read this, email notifications are working end to end.</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0">
            <tr>
              <td style="background-color:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:14px 18px;font-size:14px;line-height:1.6;color:#065f46;font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif">
                <strong>&#10003; Status:</strong> Your email channel is connected and receiving messages.
              </td>
            </tr>
          </table>
          <p style="margin:0 0 8px;font-size:16px;line-height:1.7;color:${EMAIL_COLORS.text};font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif">You're all set. Open Dayfold to keep building your momentum.</p>
        `,
        ctaLabel: 'Open Dayfold',
        ctaUrl: window.location.origin,
        footerNote: 'You received this test email because you connected email notifications in Dayfold settings.',
      }),
    })
    setSending(false)
    if (result.email.ok) toast('Test email sent')
    else toast(result.email.error ?? 'Could not send test email', 'error')
  }

  return (
    <div className="df-page">
      <div className="df-pagehead">
        <div>
          <div className="df-pagehead__title">Settings</div>
          <div className="df-pagehead__sub">Preferences, notifications and data</div>
        </div>
      </div>

      <div className="df-stack" style={{ maxWidth: 720 }}>
        {/* Profile */}
        <Card>
          <CardHeader title="Profile" sub="How Dayfold greets you" />
          <div style={{ padding: 'var(--sp-4) var(--sp-5) var(--sp-5)' }}>
            <Field label="Your name">
              <Input
                value={s.name}
                onChange={(e) => actions.updateSettings({ name: e.target.value })}
                placeholder="e.g. Alex"
                style={{ maxWidth: 320 }}
              />
            </Field>
          </div>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader title="Appearance" sub="Theme preference" />
          <div className="setting-row">
            <div>
              <div className="setting-row__title">Theme</div>
              <div className="setting-row__desc">Light, dark, or follow your system.</div>
            </div>
            <Segmented
              options={[{ id: 'light', label: 'Light' }, { id: 'dark', label: 'Dark' }, { id: 'system', label: 'System' }]}
              value={s.theme}
              onChange={(v) => actions.updateSettings({ theme: v as 'light' | 'dark' | 'system' })}
            />
          </div>
        </Card>

        {/* Preferences */}
        <Card>
          <CardHeader title="Preferences" sub="Weeks and categories" />
          <div className="setting-row">
            <div>
              <div className="setting-row__title">Start of week</div>
              <div className="setting-row__desc">Used by the tracker and calendar.</div>
            </div>
            <Segmented
              options={[{ id: 'monday', label: 'Monday' }, { id: 'sunday', label: 'Sunday' }]}
              value={s.weekStart}
              onChange={(v) => actions.updateSettings({ weekStart: v as 'monday' | 'sunday' })}
            />
          </div>
          <div style={{ padding: 'var(--sp-4) var(--sp-5)' }}>
            <div className="setting-row__title" style={{ marginBottom: 8 }}>Categories</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              {s.categories.map((c) => (
                <span key={c} className="df-tag" style={{ gap: 6 }}>
                  {c}
                  <button
                    aria-label={`Remove ${c}`}
                    style={{ display: 'inline-flex', color: 'var(--color-muted)' }}
                    onClick={() => actions.updateSettings({ categories: s.categories.filter((x) => x !== c) })}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, maxWidth: 360 }}>
              <Input
                value={newCategory}
                placeholder="Add a category"
                onChange={(e) => setNewCategory(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newCategory.trim()) {
                    e.preventDefault()
                    actions.updateSettings({ categories: [...s.categories, newCategory.trim()] })
                    setNewCategory('')
                  }
                }}
              />
              <Button
                variant="secondary"
                onClick={() => {
                  if (newCategory.trim()) {
                    actions.updateSettings({ categories: [...s.categories, newCategory.trim()] })
                    setNewCategory('')
                  }
                }}
              >
                <Plus size={15} /> Add
              </Button>
            </div>
          </div>
        </Card>

        {/* Notification channels */}
        <Card>
          <CardHeader title="Notification channels" sub="Choose how you want to be reminded" />
          {CHANNEL_META.map((meta) => {
            const ch = s.channels[meta.id]
            const Icon = meta.icon
            return (
              <div key={meta.id} className="setting-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: 'var(--radius-sm)', background: ch.connected ? 'var(--color-success-soft)' : 'var(--color-surface-3)', color: ch.connected ? 'var(--color-success)' : 'var(--color-muted)', flexShrink: 0 }}>
                    <Icon size={17} />
                  </span>
                  <div>
                    <div className="setting-row__title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {meta.label}
                      {ch.connected ? (
                        <span className="df-badge df-badge--success" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          <Check size={10} /> Connected
                        </span>
                      ) : (
                        <span className="df-badge df-badge--neutral">Not connected</span>
                      )}
                    </div>
                    <div className="setting-row__desc">{ch.value || meta.desc}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {meta.id !== 'inApp' && (
                    <>
                      {ch.connected ? (
                        <Button size="sm" variant="ghost" onClick={() => setManaging(meta.id)}>Manage</Button>
                      ) : (
                        <Button size="sm" variant="secondary" onClick={() => setManaging(meta.id)}>Connect</Button>
                      )}
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </Card>

        {/* Reminder lead time */}
        <Card>
          <CardHeader title="Reminders" sub="Default reminder timing" />
          <div className="setting-row">
            <div>
              <div className="setting-row__title">Remind me ahead of time</div>
              <div className="setting-row__desc">Tasks get an automatic reminder this early.</div>
            </div>
            <Segmented
              options={[
                { id: '5', label: '5 min' },
                { id: '10', label: '10 min' },
                { id: '30', label: '30 min' },
                { id: '60', label: '1 hour' },
              ]}
              value={String(s.reminderLeadMins)}
              onChange={(v) => actions.updateSettings({ reminderLeadMins: Number(v) })}
            />
          </div>
        </Card>

        {/* Data */}
        <Card>
          <CardHeader title="Data" sub="Your information stays on this device" />
          <div className="setting-row">
            <div>
              <div className="setting-row__title">Reset everything</div>
              <div className="setting-row__desc">Clear all habits, tasks, notes and settings.</div>
            </div>
            <Button variant="danger" size="sm" onClick={() => setConfirmReset(true)}>
              <Trash2 size={14} /> Reset data
            </Button>
          </div>
        </Card>
      </div>

      {/* Manage channel modal */}
      <Modal open={managing !== null} onClose={() => setManaging(null)} title={managing ? `${CHANNEL_META.find((c) => c.id === managing)?.label} connection` : ''} labelledBy="channel-title">
        <div id="channel-title" className="sr-only">Manage channel</div>
        {managing && (
          <div className="df-stack">
            <Field label={managing === 'email' ? 'Email address' : 'Phone number'}>
              <Input
                value={value || s.channels[managing]?.value || ''}
                placeholder={CHANNEL_META.find((c) => c.id === managing)?.placeholder}
                onChange={(e) => setValue(e.target.value)}
              />
            </Field>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              {managing === 'email' && (
                <Button variant="ghost" onClick={sendTest} loading={sending} style={{ marginRight: 'auto' }}>
                  <Send size={14} /> Send test email
                </Button>
              )}
              <Button
                variant="secondary"
                onClick={() => {
                  disconnect(managing)
                  setManaging(null)
                  setValue('')
                }}
              >
                Disconnect
              </Button>
              <Button
                onClick={() => {
                  if (managing === 'browser') {
                    connect(managing)
                  } else {
                    const v = value || s.channels[managing]?.value
                    if (!v) {
                      toast('Enter a value first', 'warning')
                      return
                    }
                    connect(managing, v)
                  }
                  setManaging(null)
                  setValue('')
                }}
              >
                Save connection
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          actions.resetAll()
          toast('All data reset', 'warning')
        }}
        title="Reset all data?"
        desc="This permanently deletes everything. You can't undo this."
        confirmLabel="Reset everything"
        danger
      />
    </div>
  )
}
