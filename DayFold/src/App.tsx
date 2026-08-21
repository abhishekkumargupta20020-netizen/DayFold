import { useEffect, useState } from 'react'
import { StoreProvider, useStore } from './store/store'
import { AuthProvider, useAuth } from './components/auth/AuthProvider'
import { ToastProvider } from './components/ui/Toast'
import { UIContextProvider, useUI } from './components/common/uiContext'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import { NetworkStatus } from './components/common/NetworkStatus'
import { Sidebar } from './components/layout/Sidebar'
import { TopBar } from './components/layout/TopBar'
import { BottomNav } from './components/layout/BottomNav'
import { NotificationsDrawer } from './components/features/NotificationsDrawer'
import { QuickAdd } from './components/features/QuickAdd'
import type { QuickAddType } from './components/features/QuickAdd'
import { DayDrawer } from './components/features/DayDrawer'
import { TaskEditorModal } from './pages/Tasks'
import { Dashboard } from './pages/Dashboard'
import { Tracker } from './pages/Tracker'
import { Tasks } from './pages/Tasks'
import { CalendarPage } from './pages/CalendarPage'
import { Notes } from './pages/Notes'
import { Goals } from './pages/Goals'
import { FitnessPlan } from './pages/FitnessPlan'
import { Analytics } from './pages/Analytics'
import { Settings } from './pages/Settings'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { Onboarding } from './pages/Onboarding'
import { navigate, useRoute } from './router'

function ThemeController() {
  const { state } = useStore()

  useEffect(() => {
    const theme = state.settings.theme
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const resolved = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme
      document.documentElement.setAttribute('data-theme', resolved)
      const meta = document.querySelector('meta[name="theme-color"]')
      if (meta) meta.setAttribute('content', resolved === 'dark' ? '#0e0f14' : '#f6f7f9')
    }
    apply()
    if (theme === 'system') {
      media.addEventListener('change', apply)
      return () => media.removeEventListener('change', apply)
    }
  }, [state.settings.theme])

  return null
}

function Shell() {
  const route = useRoute()
  const { state } = useStore()
  const { status } = useAuth()
  const { dayDate, closeDay, editTaskId, openTaskEditor } = useUI()
  const [quickAdd, setQuickAdd] = useState<QuickAddType | null>(null)
  const [notifOpen, setNotifOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [signOutOpen, setSignOutOpen] = useState(false)

  if (status === 'loading') {
    return (
      <div className="df-splash">
        <div className="df-spinner" aria-hidden />
        <p className="text-caption text-muted" style={{ marginTop: 12 }}>Preparing your workspace…</p>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return <LoginPage />
  }

  if (!state.settings.onboarded) {
    return <Onboarding />
  }

  const openAdd = (type: QuickAddType) => setQuickAdd(type)
  const handleNav = (name: string) => {
    setSidebarOpen(false)
    navigate(name)
  }

  return (
    <>
      <div className="df-app">
        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onAdd={() => openAdd('task')}
          onNavigate={handleNav}
          onSignOut={() => setSignOutOpen(true)}
        />
        <div className="df-main">
          <TopBar
            onMenu={() => setSidebarOpen(true)}
            onNotifications={() => setNotifOpen(true)}
            signOutOpen={signOutOpen}
            onSignOutOpenChange={setSignOutOpen}
          />
          <main className="df-content" id="main">
            {route === 'dashboard' && <Dashboard onQuickAdd={openAdd} />}
            {route === 'tracker' && <Tracker onQuickAdd={openAdd} />}
            {route === 'tasks' && <Tasks onQuickAdd={openAdd} />}
            {route === 'calendar' && <CalendarPage />}
            {route === 'notes' && <Notes onQuickAdd={openAdd} />}
            {route === 'goals' && <Goals />}
            {route === 'fitness' && <FitnessPlan />}
            {route === 'analytics' && <Analytics />}
            {route === 'settings' && <Settings />}
            {route === 'landing' && <LandingPage />}
          </main>
        </div>
        <BottomNav onAdd={() => openAdd('task')} />
      </div>

      <QuickAdd open={quickAdd !== null} onClose={() => setQuickAdd(null)} initial={quickAdd ?? undefined} />
      <NotificationsDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
      {dayDate && <DayDrawer date={dayDate} onClose={closeDay} onEditTask={(id) => { closeDay(); openTaskEditor(id) }} />}
      <TaskEditorModal key={editTaskId ?? 'none'} />
    </>
  )
}


export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <StoreProvider>
          <ToastProvider>
            <UIContextProvider>
              <ThemeController />
              <Shell />
              <NetworkStatus />
            </UIContextProvider>
          </ToastProvider>
        </StoreProvider>
      </AuthProvider>
    </ErrorBoundary>
  )
}
