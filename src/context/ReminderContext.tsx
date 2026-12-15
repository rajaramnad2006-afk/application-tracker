import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { reminderService } from '../services/reminderService'
import type { NewReminder, Reminder } from '../types/reminder'

interface ReminderContextValue {
  reminders: Reminder[]
  createReminder: (reminder: NewReminder) => Reminder
  updateReminder: (reminder: Reminder) => void
  toggleReminder: (id: string) => void
  deleteReminder: (id: string) => void
}

const ReminderContext = createContext<ReminderContextValue | null>(null)

export function ReminderProvider({ children }: { children: ReactNode }) {
  const [reminders, setReminders] = useState<Reminder[]>(() => reminderService.list())
  const createReminder = useCallback((input: NewReminder) => {
    const reminder = reminderService.create(input)
    setReminders((current) => reminderService.save([reminder, ...current]))
    return reminder
  }, [])
  const updateReminder = useCallback((reminder: Reminder) => {
    setReminders((current) => reminderService.save(current.map((item) => item.id === reminder.id ? reminder : item)))
  }, [])
  const toggleReminder = useCallback((id: string) => {
    setReminders((current) => reminderService.save(current.map((item) => item.id === id ? { ...item, completed: !item.completed } : item)))
  }, [])
  const deleteReminder = useCallback((id: string) => {
    setReminders((current) => reminderService.save(current.filter((item) => item.id !== id)))
  }, [])
  const value = useMemo(() => ({ reminders, createReminder, updateReminder, toggleReminder, deleteReminder }), [reminders, createReminder, updateReminder, toggleReminder, deleteReminder])
  return <ReminderContext.Provider value={value}>{children}</ReminderContext.Provider>
}

export function useReminders() {
  const context = useContext(ReminderContext)
  if (!context) throw new Error('useReminders must be used within ReminderProvider')
  return context
}
