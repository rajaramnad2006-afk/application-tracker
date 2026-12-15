import type { Reminder } from '../types/reminder'
import { authService } from './authService'
import { isBuiltInDemoUser, userStorageKey } from './userStorage'

const STORAGE_KEY = 'careertrack-demo-reminders'
const localDate = (offset: number) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
const sampleReminders: Reminder[] = [
  { id: 'reminder-interview', applicationId: 'app-northstar', title: 'Prepare for recruiter call', description: 'Review the product and prepare a few questions for the hiring team.', date: localDate(1), time: '10:30', completed: false, createdAt: new Date().toISOString() },
  { id: 'reminder-followup', applicationId: 'app-vercel', title: 'Send a thoughtful follow-up', description: 'Check in with the recruiter about next steps.', date: localDate(3), time: '14:00', completed: false, createdAt: new Date().toISOString() },
  { id: 'reminder-offer', applicationId: 'app-figma', title: 'Review offer details', description: 'Compare compensation, benefits, and start date.', date: localDate(4), time: '09:00', completed: false, createdAt: new Date().toISOString() },
]

function list(): Reminder[] {
  const key = userStorageKey(STORAGE_KEY)
  const user = authService.getCurrentUser()
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (Array.isArray(value)) {
      const valid = value.filter((item): item is Reminder => {
        if (typeof item !== 'object' || item === null) return false
        const reminder = item as Partial<Reminder>
        return typeof reminder.id === 'string' &&
          typeof reminder.applicationId === 'string' &&
          typeof reminder.title === 'string' &&
          typeof reminder.description === 'string' &&
          typeof reminder.date === 'string' &&
          typeof reminder.time === 'string' &&
          typeof reminder.completed === 'boolean' &&
          typeof reminder.createdAt === 'string'
      })
      if (valid.length === value.length) return valid
      save(valid)
      return valid
    }
  } catch {
    localStorage.removeItem(key)
  }
  const initial = isBuiltInDemoUser(user?.id, 'candidate') ? sampleReminders : []
  localStorage.setItem(key, JSON.stringify(initial))
  return initial
}

function save(reminders: Reminder[]) {
  localStorage.setItem(userStorageKey(STORAGE_KEY), JSON.stringify(reminders))
  return reminders
}

export const reminderService = {
  list,
  save,
  create(input: Omit<Reminder, 'id' | 'createdAt' | 'completed'>): Reminder {
    return { ...input, id: `reminder-${crypto.randomUUID()}`, createdAt: new Date().toISOString(), completed: false }
  },
}
