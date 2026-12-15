export type UserRole = 'candidate' | 'recruiter'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface RegisterCredentials {
  name: string
  email: string
  password: string
  role: UserRole
}
