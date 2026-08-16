import { useState } from 'react'
import { Bell, LogOut, Menu, Moon, Sun, Search, User } from 'lucide-react'
import { IconButton } from '../ui/IconButton'
import { ConfirmDialog } from '../ui/overlay'
import { Dropdown, DropdownItem, DropdownLabel, DropdownSeparator } from '../ui/Dropdown'
import { useStore } from '../../store/store'
import { useAuth } from '../auth/AuthProvider'
import { useToast } from '../ui/Toast'
import { fullDateToday } from '../../lib/date'
import { Avatar } from '../ui/display'
import { navigate, useRoute } from '../../router'

const TITLES: Record<string, { title: string; sub: string }> = {
  dashboard: { title: 'Dashboard', sub: fullDateToday() },
  tracker: { title: 'Monthly Tracker', sub: 'Habits, day by day' },
  tasks: { title: 'Tasks', sub: 'Plan your day' },
  calendar: { title: 'Calendar', sub: 'Your schedule' },
  notes: { title: 'Notes', sub: 'Capture and reflect' },
  goals: { title: 'Goals', sub: 'Progress toward targets' },
  analytics: { title: 'Analytics', sub: 'Understand your habits' },
  settings: { title: 'Settings', sub: 'Preferences and channels' },
}

export function TopBar({
  onMenu,
  onNotifications,
  signOutOpen,
  onSignOutOpenChange,
}: {
  onMenu: () => void
  onNotifications: () => void
  signOutOpen?: boolean
  onSignOutOpenChange?: (open: boolean) => void
}) {
  const { state, actions } = useStore()
  const { user, logout } = useAuth()
  const { toast } = useToast()
  const route = useRoute()
  const [internalSignOutOpen, setInternalSignOutOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const isSignOutOpen = signOutOpen !== undefined ? signOutOpen : internalSignOutOpen
  const setSignOutOpen = (open: boolean) => {
    if (onSignOutOpenChange) onSignOutOpenChange(open)
    else setInternalSignOutOpen(open)
  }

  const meta = TITLES[route] ?? TITLES.dashboard
  const unread = state.notifications.filter((n) => !n.read).length
  const themeSystem = state.settings.theme === 'system'
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark'

  const toggleTheme = () => {
    const next = themeSystem ? 'dark' : isDark ? 'light' : 'dark'
    actions.updateSettings({ theme: next })
  }

  const handleConfirmSignOut = async () => {
    if (signingOut) return
    setSigningOut(true)
    try {
      await logout()
      toast('Signed out')
      navigate('login')
    } finally {
      setSigningOut(false)
      setSignOutOpen(false)
    }
  }

  const userName = user?.name || state.settings.name || 'Alex'
  const userInitials = userName.split(/\s+/).map((p) => p[0]?.toUpperCase() ?? '').join('').slice(0, 2)

  return (
    <header className="df-topbar">
      <IconButton label="Menu" onClick={onMenu} className="df-topbar-menu">
        <Menu size={19} />
      </IconButton>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div className="df-topbar__title">{meta.title}</div>
        <div className="text-caption text-muted" style={{ marginTop: -2 }}>{meta.sub}</div>
      </div>

      <div className="df-topbar__actions" style={{ marginLeft: 'auto' }}>
        <IconButton label="Search" onClick={() => navigate('tasks')} className="df-topbar-desktop-only">
          <Search size={18} />
        </IconButton>
        <IconButton label={isDark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleTheme} className="df-topbar-desktop-only">
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </IconButton>
        <IconButton label="Notifications" onClick={onNotifications} dot={unread > 0}>
          <Bell size={18} />
        </IconButton>

        <Dropdown
          align="right"
          width={220}
          trigger={
            <button className="df-avatar df-avatar--outline" style={{ marginLeft: 2, cursor: 'pointer' }} aria-label="Account menu">
              <span style={{ fontSize: 14 }}>{userInitials}</span>
            </button>
          }
        >
          {(close) => (
            <>
              <DropdownLabel>
                <div style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '0.875rem' }}>{userName}</div>
                <div style={{ color: 'var(--color-muted)', fontSize: '0.75rem', textTransform: 'none', fontWeight: 400 }}>{user?.email || 'Authenticated User'}</div>
              </DropdownLabel>
              <DropdownSeparator />
              <DropdownItem
                icon={<User size={15} />}
                label="Profile & Settings"
                onClick={() => { close(); navigate('settings'); }}
              />
              <DropdownSeparator />
              <DropdownItem
                icon={<LogOut size={15} />}
                label="Sign out"
                danger
                onClick={() => { close(); setSignOutOpen(true); }}
              />
            </>
          )}
        </Dropdown>

        <IconButton label="Sign out" onClick={() => setSignOutOpen(true)} className="df-topbar-desktop-only">
          <LogOut size={18} />
        </IconButton>
      </div>

      <ConfirmDialog
        open={isSignOutOpen}
        onClose={() => setSignOutOpen(false)}
        onConfirm={handleConfirmSignOut}
        title="Sign out of Dayfold?"
        description="Are you sure you want to sign out? You'll need to sign in again to access your account."
        confirmText="Sign out"
        cancelText="Cancel"
        variant="danger"
        loading={signingOut}
      />
    </header>
  )
}

export function AvatarButton() {
  const { state } = useStore()
  return <Avatar name={state.settings.name || 'Alex'} />
}
