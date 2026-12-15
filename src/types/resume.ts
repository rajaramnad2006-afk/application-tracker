export interface ResumeRecord {
  id: string
  name: string
  size: number
  uploadedAt: string
  primary: boolean
  score?: number
  analyzedAt?: string
  storage?: 'browser' | 'backend'
}

export interface ResumeMatchResult {
  matchScore: number
  matchedSkills: string[]
  missingKeywords: string[]
  suggestions: string[]
}
