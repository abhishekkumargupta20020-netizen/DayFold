import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'

interface UIContextValue {
  dayDate: string | null
  openDay: (date: string) => void
  closeDay: () => void
  editTaskId: string | null
  openTaskEditor: (id: string) => void
  closeTaskEditor: () => void
}

const UIContext = createContext<UIContextValue | null>(null)

export function UIContextProvider({ children }: { children: ReactNode }) {
  const [dayDate, setDayDate] = useState<string | null>(null)
  const [editTaskId, setEditTaskId] = useState<string | null>(null)

  const value: UIContextValue = {
    dayDate,
    openDay: (date) => setDayDate(date),
    closeDay: () => setDayDate(null),
    editTaskId,
    openTaskEditor: (id) => setEditTaskId(id),
    closeTaskEditor: () => setEditTaskId(null),
  }

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>
}

export function useUI() {
  const ctx = useContext(UIContext)
  if (!ctx) throw new Error('useUI must be used within UIContextProvider')
  return ctx
}
