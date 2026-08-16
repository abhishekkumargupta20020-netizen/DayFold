import { useEffect } from 'react'
import { useRoute, navigate } from '../router'

export function LandingPage() {
  const route = useRoute()

  // Navigate to dashboard after a moment if not onboarded
  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('dashboard')
    }, 3000)
    return () => clearTimeout(timer)
  }, [route])

  return null
}

// Dummy export for type imports
export interface QuickAddType {
  type: 'task' | 'goal' | 'habit'
}