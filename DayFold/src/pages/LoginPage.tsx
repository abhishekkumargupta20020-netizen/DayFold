import { useMemo, useRef, useState } from 'react'
import type { FormEvent, MouseEvent as ReactMouseEvent } from 'react'
import { Mail, Lock, AtSign, User, Eye, EyeOff, Flame, Droplets, Check } from 'lucide-react'
import { useStore } from '../store/store'
import { Button } from '../components/ui/Button'
import { Input, Field } from '../components/ui/fields'
import { navigate } from '../router'
import { useAuth } from '../components/auth/AuthProvider'
import { useToast } from '../components/ui/Toast'
import { EMAIL_VERIFICATION_PENDING, requestPasswordReset } from '../services/auth'
import { validateEmail, validatePassword, validateName } from '../lib/validation'
import type { FieldErrors } from '../lib/validation'

type Mode = 'signin' | 'signup' | 'reset'

const PARTICLES = [
  { left: '8%', top: '18%', size: 3, dur: '5.2s', delay: '0s' },
  { left: '20%', top: '64%', size: 2, dur: '6.4s', delay: '1.1s' },
  { left: '31%', top: '30%', size: 4, dur: '4.8s', delay: '0.6s' },
  { left: '44%', top: '78%', size: 2, dur: '7s', delay: '2s' },
  { left: '55%', top: '12%', size: 3, dur: '5.6s', delay: '1.5s' },
  { left: '63%', top: '52%', size: 2, dur: '6.8s', delay: '0.3s' },
  { left: '74%', top: '24%', size: 3, dur: '5s', delay: '2.4s' },
  { left: '84%', top: '68%', size: 4, dur: '6.2s', delay: '0.9s' },
  { left: '91%', top: '38%', size: 2, dur: '7.4s', delay: '1.8s' },
  { left: '13%', top: '86%', size: 3, dur: '5.9s', delay: '2.7s' },
  { left: '50%', top: '40%', size: 2, dur: '6.6s', delay: '3.1s' },
  { left: '69%', top: '88%', size: 3, dur: '5.4s', delay: '0.4s' },
]

const BAR_HEIGHTS = [11, 17, 13, 21, 16, 23, 27]

export function LoginPage() {
  const { login, signup, loginWithGoogle } = useAuth()
  const { state } = useStore()
  const { toast } = useToast()

  const [mode, setMode] = useState<Mode>('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const afterAuth = () => {
    if (state.settings.onboarded) {
      navigate('dashboard')
    } else {
      navigate('onboarding')
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (mode === 'reset') {
      const emailError = validateEmail(email)
      if (emailError) {
        setErrors({ email: emailError })
        return
      }
      setErrors({})
      setSubmitting(true)
      const resetError = await requestPasswordReset(email)
      setSubmitting(false)
      if (resetError) {
        setFormError(resetError)
        return
      }
      setFormError('Password reset email sent — check your inbox')
      toast('Password reset email sent')
      setMode('signin')
      return
    }

    const next: FieldErrors = {}
    if (mode === 'signup') {
      const nameError = validateName(name)
      if (nameError) next.name = nameError
    }
    const emailError = validateEmail(email)
    if (emailError) next.email = emailError
    const passwordError = validatePassword(password)
    if (passwordError) next.password = passwordError
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    const error =
      mode === 'signup'
        ? await signup({ name, email, password, remember })
        : await login({ email, password, remember })
    setSubmitting(false)

    if (error) {
      setFormError(error)
      return
    }
    toast(mode === 'signup' ? 'Welcome to Dayfold' : 'Signed in successfully')
    afterAuth()
  }

  const switchMode = (next: Mode) => {
    setMode(next)
    setErrors({})
    setFormError(null)
  }

  return (
    <div className="df-login">
      <LoginHero />
      <div className="df-login-panel">
        <div className="df-auth">
          <div className="df-auth-header">
            <div className="df-auth-logo">
              <svg width="44" height="44" viewBox="0 0 32 32" fill="none">
                <path d="M16 7.5 24.5 13v7L16 24.5 7.5 20v-7L16 7.5Z" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
                <path d="M11.5 15.5 15 19l5.5-7" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div style={{ textAlign: 'center' }}>
              <h1 className="text-h1" style={{ marginLeft: 0, marginBottom: 4 }}>Dayfold</h1>
              <p className="text-caption text-muted">
                {mode === 'signin' && 'Sign in to continue to your day'}
                {mode === 'signup' && 'Create your account to get started'}
                {mode === 'reset' && 'We will email you a reset link'}
              </p>
            </div>
          </div>

          <form className="df-auth-form" onSubmit={handleSubmit} noValidate>
            {mode === 'signup' && (
              <Field label="Name" error={errors.name}>
                <div className="df-input-wrap">
                  <User size={16} className="df-input-icon" />
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Carter"
                    autoComplete="name"
                    required
                  />
                </div>
              </Field>
            )}

            <Field label="Email address" error={errors.email}>
              <div className="df-input-wrap">
                <AtSign size={16} className="df-input-icon" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  autoComplete="email"
                  required
                />
              </div>
            </Field>

            {mode !== 'reset' && (
              <Field label="Password" error={errors.password}>
                <div className="df-input-wrap">
                  <Lock size={16} className="df-input-icon" />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    className="df-input--trail"
                    required
                  />
                  <button
                    type="button"
                    className="df-input-trail"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </Field>
            )}

            {mode !== 'reset' && (
              <div className="df-auth-row">
                <label className="df-auth-check">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>
                {mode === 'signin' && (
                  <button type="button" className="df-auth-link" onClick={() => switchMode('reset')}>
                    Forgot password?
                  </button>
                )}
              </div>
            )}

            {formError && (
              <p
                className={
                  formError === EMAIL_VERIFICATION_PENDING || formError.startsWith('Password reset email sent')
                    ? 'df-auth-info'
                    : 'df-auth-error'
                }
              >
                {formError}
              </p>
            )}

            <Button type="submit" block loading={submitting} size="lg">
              {mode === 'signin' && 'Sign In'}
              {mode === 'signup' && 'Create Account'}
              {mode === 'reset' && 'Send Reset Link'}
            </Button>

            <div className="df-auth-switch">
              {mode === 'signin' && (
                <p className="text-caption text-muted">
                  Don't have an account?{' '}
                  <button type="button" className="df-auth-link" onClick={() => switchMode('signup')}>
                    Sign up
                  </button>
                </p>
              )}
              {mode === 'signup' && (
                <p className="text-caption text-muted">
                  Already have an account?{' '}
                  <button type="button" className="df-auth-link" onClick={() => switchMode('signin')}>
                    Sign in
                  </button>
                </p>
              )}
              {mode === 'reset' && (
                <p className="text-caption text-muted">
                  Remembered it?{' '}
                  <button type="button" className="df-auth-link" onClick={() => switchMode('signin')}>
                    Back to sign in
                  </button>
                </p>
              )}
            </div>
          </form>

          {mode !== 'reset' && (
            <>
              <div className="df-auth-divider">
                <span>or continue with</span>
              </div>
              <div className="df-auth-social">
                <Button variant="secondary" block size="md" onClick={() => void loginWithGoogle()}>
                  <Mail size={18} />
                  <span style={{ marginLeft: 8 }}>Continue with Google</span>
                </Button>
              </div>
            </>
          )}

          <p className="df-auth-terms">
            By continuing, you agree to our{' '}
            <a href="#" className="df-auth-link">Terms of Service</a> and{' '}
            <a href="#" className="df-auth-link">Privacy Policy</a>
          </p>
        </div>
      </div>
    </div>
  )
}

/** Brand showcase panel with a pointer-parallax 3D scene. */
function LoginHero() {
  const sceneRef = useRef<HTMLDivElement>(null)

  const motionOk = useMemo(() => {
    if (typeof window === 'undefined') return false
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return fine && !reduced
  }, [])

  const onMove = (e: ReactMouseEvent<HTMLElement>) => {
    if (!motionOk || !sceneRef.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1
    sceneRef.current.style.setProperty('--tilt-x', `${(-y * 4).toFixed(2)}deg`)
    sceneRef.current.style.setProperty('--tilt-y', `${(x * 6).toFixed(2)}deg`)
  }

  const onLeave = () => {
    if (!sceneRef.current) return
    sceneRef.current.style.setProperty('--tilt-x', '0deg')
    sceneRef.current.style.setProperty('--tilt-y', '0deg')
  }

  return (
    <section className="df-login-hero" onMouseMove={onMove} onMouseLeave={onLeave} aria-hidden>
      <div className="df-hero-blob df-hero-blob--a" />
      <div className="df-hero-blob df-hero-blob--b" />
      <div className="df-hero-blob df-hero-blob--c" />

      <div className="df-scene-wrap">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="df-dot"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              ['--dur' as string]: p.dur,
              ['--delay' as string]: p.delay,
            }}
          />
        ))}

        <div className="df-scene-core" ref={sceneRef}>
          <div className="df-ring df-ring--a"><span className="df-ring-sat" /></div>
          <div className="df-ring df-ring--b"><span className="df-ring-sat" /></div>

          <div className="df-orb">
            <svg width="52" height="52" viewBox="0 0 32 32" fill="none">
              <path d="M16 7.5 24.5 13v7L16 24.5 7.5 20v-7L16 7.5Z" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
              <path d="M11.5 15.5 15 19l5.5-7" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <div className="df-hc df-hc--streak">
            <div className="df-hc-body">
              <span className="df-hc-icon" style={{ background: 'rgba(245, 158, 11, 0.16)', color: '#fbbf24' }}>
                <Flame size={17} />
              </span>
              <div>
                <div className="df-hc-title">Current streak</div>
                <div className="df-hc-value">7 days strong</div>
              </div>
              <div className="df-hc-bars">
                {BAR_HEIGHTS.map((h, i) => (
                  <span key={i} style={{ height: h, animationDelay: `${i * 0.18}s` }} />
                ))}
              </div>
            </div>
          </div>

          <div className="df-hc df-hc--tasks">
            <div className="df-hc-body" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 9 }}>
              <div className="df-hc-taskrow">
                <span className="df-hc-taskdot df-hc-taskdot--done" />
                <span className="df-hc-taskline" style={{ opacity: 0.45 }} />
              </div>
              <div className="df-hc-taskrow">
                <span className="df-hc-taskdot" />
                <span className="df-hc-taskline" />
              </div>
              <div className="df-hc-title" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Check size={11} style={{ color: '#34d399' }} /> 2 of 3 tasks done
              </div>
            </div>
          </div>

          <div className="df-hc df-hc--hydro">
            <div className="df-hc-body">
              <svg className="df-hc-ring" width="36" height="36" viewBox="0 0 36 36">
                <circle className="df-hc-ring-track" cx="18" cy="18" r="14" />
                <circle className="df-hc-ring-fill" cx="18" cy="18" r="14" />
              </svg>
              <span className="df-hc-icon" style={{ background: 'rgba(34, 211, 238, 0.14)', color: '#22d3ee', width: 28, height: 28 }}>
                <Droplets size={14} />
              </span>
              <div>
                <div className="df-hc-title">Hydration</div>
                <div className="df-hc-value">65% today</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="df-hero-copy">
        <h2>Plan your day.<br /><em>Fold your weeks.</em></h2>
        <p>Habits, tasks, notes and goals — one calm workspace that keeps every day in shape.</p>
        <ul className="df-hero-points">
          <li><Check size={13} /> Habit streaks</li>
          <li><Check size={13} /> Smart reminders</li>
          <li><Check size={13} /> Monthly insights</li>
        </ul>
      </div>

      <footer className="df-hero-footer">© {new Date().getFullYear()} Dayfold — your data stays yours.</footer>
    </section>
  )
}
