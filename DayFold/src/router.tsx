import { useEffect, useState } from 'react'

export type RouteName =
  | 'dashboard'
  | 'tracker'
  | 'tasks'
  | 'calendar'
  | 'notes'
  | 'goals'
  | 'fitness'
  | 'analytics'
  | 'settings'
  | 'onboarding'
  | 'landing'
  | 'login'

export const ROUTES: { name: RouteName; label: string }[] = [
  { name: 'dashboard', label: 'Dashboard' },
  { name: 'tracker', label: 'Tracker' },
  { name: 'tasks', label: 'Tasks' },
  { name: 'calendar', label: 'Calendar' },
  { name: 'notes', label: 'Notes' },
  { name: 'goals', label: 'Goals' },
  { name: 'fitness', label: 'Fitness Plan' },
  { name: 'analytics', label: 'Analytics' },
  { name: 'settings', label: 'Settings' },
  { name: 'landing', label: 'Landing' },
  { name: 'login', label: 'Login' },
]

function parse(hash: string): RouteName {
  const path = hash.replace(/^#\/?/, '').split('?')[0] || 'dashboard'
  const known: RouteName[] = [
    'dashboard',
    'tracker',
    'tasks',
    'calendar',
    'notes',
    'goals',
    'fitness',
    'analytics',
    'settings',
    'onboarding',
  ]
  return known.includes(path as RouteName) ? (path as RouteName) : 'dashboard'
}

export function navigate(route: RouteName | string) {
  window.location.hash = `/${route}`
}

export function useRoute(): RouteName {
  const [route, setRoute] = useState<RouteName>(() => parse(window.location.hash))
  useEffect(() => {
    const onHash = () => setRoute(parse(window.location.hash))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return route
}
