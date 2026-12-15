import { authService } from './authService'

/** Keep browser-persisted demo data separate for each signed-in account. */
export function userStorageKey(baseKey: string, userId = authService.getCurrentUser()?.id ?? 'anonymous') {
  return `${baseKey}:${userId}`
}

export function isBuiltInDemoUser(userId: string | undefined, role: 'candidate' | 'recruiter') {
  return role === 'candidate' ? userId === 'demo-candidate' : userId === 'demo-recruiter'
}
