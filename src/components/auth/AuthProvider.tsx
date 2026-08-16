import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { supabase } from '../../lib/supabase'
import {
  login as apiLogin,
  signup as apiSignup,
  logout as apiLogout,
  EMAIL_VERIFICATION_PENDING,
  type AuthSession,
  type AuthUser,
  type LoginInput,
  type SignupInput,
} from '../../services/auth'

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

interface AuthContextValue {
  status: AuthStatus
  user: AuthUser | null
  session: AuthSession | null
  login: (input: LoginInput) => Promise<string | null>
  signup: (input: SignupInput) => Promise<string | null>
  loginWithGoogle: () => Promise<string | null>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function toAuthUser(session: AuthSession | null): AuthUser | null {
  return session?.user ?? null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')

  useEffect(() => {
    let active = true

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return
        const s = data.session ? toAuthSession(data.session) : null
        setSession(s)
        setStatus(s ? 'authenticated' : 'unauthenticated')
      })
      .catch(() => {
        if (!active) return
        setSession(null)
        setStatus('unauthenticated')
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, current) => {
      if (!active) return
      const s = current ? toAuthSession(current) : null
      setSession(s)
      setStatus(s ? 'authenticated' : 'unauthenticated')
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const login: AuthContextValue['login'] = async (input) => {
    const result = await apiLogin(input)
    if (!result.ok) return result.error
    return null
  }

  const signup: AuthContextValue['signup'] = async (input) => {
    const result = await apiSignup(input)
    if (!result.ok) return result.error
    if (!result.session) return EMAIL_VERIFICATION_PENDING
    return null
  }

  const loginWithGoogle: AuthContextValue['loginWithGoogle'] = async () => {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' })
    if (error) return error.message
    return null
  }

  const logout: AuthContextValue['logout'] = async () => {
    await apiLogout()
  }

  return (
    <AuthContext.Provider
      value={{ status, user: toAuthUser(session), session, login, signup, loginWithGoogle, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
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
