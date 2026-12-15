import type { EmploymentType } from './application'

export type JobStatus = 'Active' | 'Paused' | 'Closed'
export type ExperienceLevel = 'Entry level' | 'Mid level' | 'Senior' | 'Lead'

export interface RecruiterJob {
  id: string
  title: string
  company: string
  location: string
  employmentType: EmploymentType
  salaryRange: string
  requiredSkills: string[]
  description: string
  experienceLevel: ExperienceLevel
  postedAt: string
  status: JobStatus
  applicants: number
}

export type NewRecruiterJob = Omit<RecruiterJob, 'id' | 'postedAt' | 'status' | 'applicants'>

export interface CandidateProfile {
  id: string
  name: string
  headline: string
  location: string
  yearsExperience: number
  experienceSummary: string
  education: string
  biography: string
  skills: string[]
  email: string
}
