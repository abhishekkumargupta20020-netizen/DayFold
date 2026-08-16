import { useState } from 'react'
import type { FormEvent } from 'react'
import { Mail, Lock, AtSign, User } from 'lucide-react'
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

export function LoginPage() {
  const { login, signup, loginWithGoogle } = useAuth()
  const { state } = useStore()
  const { toast } = useToast()

  const [mode, setMode] = useState<Mode>('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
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
    <div className="df-page">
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
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  required
                />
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
  )
}
