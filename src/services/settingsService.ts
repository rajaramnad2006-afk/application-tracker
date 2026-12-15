import { userStorageKey } from './userStorage'

export type ThemePreference = 'light' | 'dark'

export interface UserPreferences {
  emailUpdates: boolean
  reminderNotifications: boolean
  productTips: boolean
  theme: ThemePreference
}

const STORAGE_KEY = 'careertrack-demo-preferences'
const defaultPreferences: UserPreferences = { emailUpdates: true, reminderNotifications: true, productTips: false, theme: 'light' }

export function getPreferences(userId?: string): UserPreferences {
  const key = userStorageKey(STORAGE_KEY, userId)
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (typeof value === 'object' && value !== null) {
      const saved = value as Partial<UserPreferences>
      return { emailUpdates: typeof saved.emailUpdates === 'boolean' ? saved.emailUpdates : defaultPreferences.emailUpdates, reminderNotifications: typeof saved.reminderNotifications === 'boolean' ? saved.reminderNotifications : defaultPreferences.reminderNotifications, productTips: typeof saved.productTips === 'boolean' ? saved.productTips : defaultPreferences.productTips, theme: saved.theme === 'dark' ? 'dark' : 'light' }
    }
  } catch {
    localStorage.removeItem(key)
  }
  return defaultPreferences
}

export function savePreferences(preferences: UserPreferences, userId?: string) {
  localStorage.setItem(userStorageKey(STORAGE_KEY, userId), JSON.stringify(preferences))
  return preferences
}
