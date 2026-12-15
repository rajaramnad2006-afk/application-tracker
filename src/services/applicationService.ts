import type { ApplicationStatus, JobApplication, NewApplication } from '../types/application'
import { authService } from './authService'
import { isBuiltInDemoUser, userStorageKey } from './userStorage'

const STORAGE_KEY = 'careertrack-demo-applications'
const day = (offset: number) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toISOString().slice(0, 10)
}

const seedApplications: JobApplication[] = [
  { id: 'app-northstar', company: 'Northstar Labs', jobTitle: 'Senior Frontend Engineer', jobDescription: 'Build accessible interfaces for a modern analytics platform.', companyWebsite: 'https://northstar.example', location: 'Remote · US', employmentType: 'Full-time', salaryRange: '$145k–$175k', applicationDate: day(-2), status: 'Interview', notes: 'Recruiter screen went well. Prepare system design examples.', matchScore: 92, lastUpdated: day(-1) },
  { id: 'app-linear', company: 'Linear', jobTitle: 'Product Engineer', jobDescription: 'Shape thoughtful product experiences for teams.', companyWebsite: 'https://linear.app', location: 'Remote', employmentType: 'Full-time', salaryRange: '$150k–$190k', applicationDate: day(-5), status: 'Under Review', notes: 'Referred by Jamie.', matchScore: 88, lastUpdated: day(-3) },
  { id: 'app-airbnb', company: 'Airbnb', jobTitle: 'Software Engineer, Web', jobDescription: 'Create reliable web experiences for guests and hosts.', companyWebsite: 'https://airbnb.com', location: 'San Francisco, CA', employmentType: 'Full-time', salaryRange: '$160k–$205k', applicationDate: day(-8), status: 'Applied', notes: '', matchScore: 84, lastUpdated: day(-8) },
  { id: 'app-vercel', company: 'Vercel', jobTitle: 'Frontend Platform Engineer', jobDescription: 'Build tools that help developers ship faster.', companyWebsite: 'https://vercel.com', location: 'Remote · North America', employmentType: 'Full-time', salaryRange: '$155k–$195k', applicationDate: day(-12), status: 'Applied', notes: 'Follow up next week.', matchScore: 79, lastUpdated: day(-12) },
  { id: 'app-notion', company: 'Notion', jobTitle: 'Web Engineer', jobDescription: 'Help teams create a connected workspace.', companyWebsite: 'https://notion.so', location: 'New York, NY', employmentType: 'Full-time', salaryRange: '$140k–$180k', applicationDate: day(-16), status: 'Rejected', notes: 'Keep in touch for future openings.', matchScore: 76, lastUpdated: day(-10) },
  { id: 'app-figma', company: 'Figma', jobTitle: 'UI Engineer', jobDescription: 'Make collaborative design tools delightful.', companyWebsite: 'https://figma.com', location: 'Remote', employmentType: 'Contract', salaryRange: '$95–$120 / hour', applicationDate: day(-19), status: 'Offer', notes: 'Review offer details and benefits.', matchScore: 95, lastUpdated: day(-2) },
]

function readApplications(): JobApplication[] {
  const key = userStorageKey(STORAGE_KEY)
  const user = authService.getCurrentUser()
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (Array.isArray(stored)) {
      const valid = stored.filter((item): item is JobApplication => {
        if (typeof item !== 'object' || item === null) return false
        const application = item as Partial<JobApplication>
        return typeof application.id === 'string' &&
          typeof application.company === 'string' &&
          typeof application.jobTitle === 'string' &&
          typeof application.applicationDate === 'string' &&
          typeof application.status === 'string' &&
          typeof application.lastUpdated === 'string' &&
          typeof application.matchScore === 'number'
      })
      if (valid.length === stored.length) return valid
      persist(valid)
      return valid
    }
  } catch {
      localStorage.removeItem(key)
  }
  const initial = isBuiltInDemoUser(user?.id, 'candidate') ? seedApplications : []
  localStorage.setItem(key, JSON.stringify(initial))
  return initial
}

function persist(applications: JobApplication[]): JobApplication[] {
  localStorage.setItem(userStorageKey(STORAGE_KEY), JSON.stringify(applications))
  return applications
}

export const applicationService = {
  list: readApplications,
  create(input: NewApplication): JobApplication {
    const application: JobApplication = { ...input, id: `app-${crypto.randomUUID()}`, matchScore: input.matchScore ?? 70, lastUpdated: day(0) }
    return application
  },
  save(applications: JobApplication[]): JobApplication[] {
    return persist(applications)
  },
  updateStatus(applications: JobApplication[], id: string, status: ApplicationStatus): JobApplication[] {
    return persist(applications.map((application) => application.id === id ? { ...application, status, lastUpdated: day(0) } : application))
  },
}
