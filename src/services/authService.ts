import type { AuthUser, RegisterCredentials, UserRole } from '../types/auth'
import { apiClient } from './apiClient'
import { clearAccessToken, getAccessToken, storeAccessToken } from './authTokenStorage'

const STORAGE_KEY = 'careertrack-demo-user'
const SESSION_KEY = 'careertrack-demo-session'

const demoUsers: Record<UserRole, AuthUser> = {
  candidate: { id: 'demo-candidate', name: 'Alex Morgan', email: 'alex@example.com', role: 'candidate' },
  recruiter: { id: 'demo-recruiter', name: 'Taylor Brooks', email: 'taylor@example.com', role: 'recruiter' },
}

interface AuthPayload {
  accessToken: string
  user: { id: number | string; fullName: string; email: string; role: string }
}

function normalizeAuth(payload: AuthPayload): AuthUser {
  const role = payload.user.role.toLowerCase()
  if (role !== 'candidate' && role !== 'recruiter') throw new Error('The backend returned an unsupported account role.')
  return { id: String(payload.user.id), name: payload.user.fullName, email: payload.user.email, role }
}

function persistUser(user: AuthUser, remember = true, accessToken?: string): AuthUser {
  localStorage.removeItem(STORAGE_KEY)
  sessionStorage.removeItem(SESSION_KEY)
  const storage = remember ? localStorage : sessionStorage
  storage.setItem(remember ? STORAGE_KEY : SESSION_KEY, JSON.stringify(user))
  if (accessToken) storeAccessToken(accessToken, remember)
  else clearAccessToken()
  return user
}

export const authService = {
  getCurrentUser(): AuthUser | null {
    const persistentUser = localStorage.getItem(STORAGE_KEY)
    const savedUser = persistentUser ?? sessionStorage.getItem(SESSION_KEY)
    const activeStorage = persistentUser ? localStorage : sessionStorage
    const activeKey = persistentUser ? STORAGE_KEY : SESSION_KEY
    if (!savedUser) return null

    try {
      const user: unknown = JSON.parse(savedUser)
      if (
        typeof user === 'object' && user !== null &&
        'id' in user && typeof user.id === 'string' &&
        'name' in user && typeof user.name === 'string' &&
        'email' in user && typeof user.email === 'string' &&
        'role' in user && (user.role === 'candidate' || user.role === 'recruiter')
      ) return user as AuthUser
    } catch {
      activeStorage.removeItem(activeKey)
    }
    activeStorage.removeItem(activeKey)
    return null
  },

  async signIn(email: string, password: string, remember: boolean): Promise<AuthUser> {
    const response = await apiClient.post<{ data: AuthPayload }>('/auth/login', { email: email.trim(), password })
    const auth = response.data.data
    return persistUser(normalizeAuth(auth), remember, auth.accessToken)
  },

  signInAs(role: UserRole): AuthUser {
    return persistUser(demoUsers[role])
  },

  async register(credentials: RegisterCredentials): Promise<AuthUser> {
    const response = await apiClient.post<{ data: AuthPayload }>('/auth/register', {
      fullName: credentials.name.trim(),
      email: credentials.email.trim().toLowerCase(),
      password: credentials.password,
      role: credentials.role.toUpperCase(),
    })
    const auth = response.data.data
    return persistUser(normalizeAuth(auth), true, auth.accessToken)
  },

  getAccessToken,

  updateUser(user: AuthUser): AuthUser {
    const remember = localStorage.getItem(STORAGE_KEY) !== null
    return persistUser(user, remember, getAccessToken() ?? undefined)
  },

  signOut(): void {
    localStorage.removeItem(STORAGE_KEY)
    sessionStorage.removeItem(SESSION_KEY)
    clearAccessToken()
  },
}
