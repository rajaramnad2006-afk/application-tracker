import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { authService } from '../services/authService'
import type { AuthUser, RegisterCredentials, UserRole } from '../types/auth'

interface AuthContextValue {
  user: AuthUser | null
  signIn: (email: string, password: string, remember: boolean) => Promise<AuthUser>
  signInAs: (role: UserRole) => AuthUser
  register: (credentials: RegisterCredentials) => Promise<AuthUser>
  updateUser: (user: AuthUser) => void
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => authService.getCurrentUser())
  const signIn = useCallback(async (email: string, password: string, remember: boolean) => {
    const nextUser = await authService.signIn(email, password, remember)
    setUser(nextUser)
    return nextUser
  }, [])
  const signInAs = useCallback((role: UserRole) => {
    const nextUser = authService.signInAs(role)
    setUser(nextUser)
    return nextUser
  }, [])
  const register = useCallback(async (credentials: RegisterCredentials) => {
    const nextUser = await authService.register(credentials)
    setUser(nextUser)
    return nextUser
  }, [])
  const updateUser = useCallback((nextUser: AuthUser) => {
    setUser(authService.updateUser(nextUser))
  }, [])
  const signOut = useCallback(() => {
    authService.signOut()
    setUser(null)
  }, [])
  const value = useMemo(() => ({ user, signIn, signInAs, register, updateUser, signOut }), [user, signIn, signInAs, register, updateUser, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}
