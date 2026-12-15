import type { AuthUser } from '../types/auth'

const PROFILE_KEY = 'careertrack-demo-profile'

export interface ProfileDetails {
  phone: string
  location: string
  education: string
  skills: string
  linkedin: string
  github: string
  portfolio: string
  avatar: string
}

export interface ProfileData extends ProfileDetails {
  name: string
  email: string
}

export function getProfile(user: AuthUser): ProfileData {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(`${PROFILE_KEY}-${user.id}`) ?? 'null')
    if (typeof stored === 'object' && stored !== null && 'name' in stored && typeof stored.name === 'string' && 'email' in stored && typeof stored.email === 'string') {
      const profile = stored as Record<string, unknown>
      return { name: profile.name as string, email: profile.email as string, phone: typeof profile.phone === 'string' ? profile.phone : '', location: typeof profile.location === 'string' ? profile.location : '', education: typeof profile.education === 'string' ? profile.education : '', skills: typeof profile.skills === 'string' ? profile.skills : '', linkedin: typeof profile.linkedin === 'string' ? profile.linkedin : '', github: typeof profile.github === 'string' ? profile.github : '', portfolio: typeof profile.portfolio === 'string' ? profile.portfolio : '', avatar: typeof profile.avatar === 'string' ? profile.avatar : '' }
    }
  } catch {
    localStorage.removeItem(`${PROFILE_KEY}-${user.id}`)
  }
  return { name: user.name, email: user.email, phone: '', location: '', education: '', skills: '', linkedin: '', github: '', portfolio: '', avatar: '' }
}

export function saveProfile(profile: ProfileData, userId?: string) {
  localStorage.setItem(`${PROFILE_KEY}${userId ? `-${userId}` : ''}`, JSON.stringify(profile))
  return profile
}
