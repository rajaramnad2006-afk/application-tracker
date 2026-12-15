import type { CandidateProfile, JobStatus, NewRecruiterJob, RecruiterJob } from '../types/recruiter'
import { authService } from './authService'
import { isBuiltInDemoUser, userStorageKey } from './userStorage'

const JOBS_KEY = 'careertrack-recruiter-jobs'
const SHORTLIST_KEY = 'careertrack-recruiter-shortlist'
const day = (offset: number) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toISOString().slice(0, 10)
}

const seedJobs: RecruiterJob[] = [
  { id: 'job-product-engineer', title: 'Senior Product Engineer', company: 'Northstar Labs', location: 'Remote · North America', employmentType: 'Full-time', salaryRange: '$145k–$175k', requiredSkills: ['React', 'TypeScript', 'Node.js', 'Accessibility', 'Design systems'], description: 'Build clear, accessible product experiences for teams working with complex data. Partner closely with design and platform engineering.', experienceLevel: 'Senior', postedAt: day(-4), status: 'Active', applicants: 24 },
  { id: 'job-platform', title: 'Frontend Platform Engineer', company: 'Northstar Labs', location: 'Austin, TX · Hybrid', employmentType: 'Full-time', salaryRange: '$135k–$165k', requiredSkills: ['TypeScript', 'React', 'Vite', 'Testing', 'CI/CD'], description: 'Improve the foundations, tooling, and shared components used by product teams.', experienceLevel: 'Mid level', postedAt: day(-9), status: 'Active', applicants: 19 },
  { id: 'job-design-systems', title: 'Design Systems Engineer', company: 'Northstar Labs', location: 'Remote · US', employmentType: 'Contract', salaryRange: '$90–$115 / hour', requiredSkills: ['React', 'CSS', 'Accessibility', 'Figma', 'Documentation'], description: 'Help evolve a cohesive design system with reusable, well-documented components.', experienceLevel: 'Mid level', postedAt: day(-16), status: 'Paused', applicants: 8 },
]

export const mockCandidates: CandidateProfile[] = [
  { id: 'candidate-am-104', name: 'Avery Morgan', headline: 'Senior frontend engineer · 7 years', location: 'Seattle, WA', yearsExperience: 7, experienceSummary: 'Led a UI platform team and shipped a design system used across 14 product surfaces.', education: 'B.S. Computer Science · University of Washington', biography: 'Product-minded engineer focused on accessible interfaces, reusable systems, and helping teams ship high-quality software.', skills: ['React', 'TypeScript', 'Node.js', 'Accessibility', 'Design systems', 'Testing', 'Figma', 'CSS'], email: 'avery.morgan@example.com' },
  { id: 'candidate-jr-208', name: 'Jordan Rivera', headline: 'Frontend engineer · 5 years', location: 'Austin, TX', yearsExperience: 5, experienceSummary: 'Built component libraries and developer tooling for a fast-growing SaaS platform.', education: 'B.S. Software Engineering · UT Austin', biography: 'Enjoys solving product and platform problems with thoughtful architecture and strong collaboration.', skills: ['TypeScript', 'React', 'Vite', 'Testing', 'CI/CD', 'JavaScript', 'Storybook'], email: 'jordan.rivera@example.com' },
  { id: 'candidate-sk-319', name: 'Sam Kim', headline: 'UI engineer · 4 years', location: 'New York, NY', yearsExperience: 4, experienceSummary: 'Created accessible workflows and collaborated with design on a token-based system.', education: 'B.A. Interaction Design · Parsons School of Design', biography: 'Brings a strong design sensibility to frontend engineering, with a focus on accessibility and polish.', skills: ['React', 'CSS', 'Accessibility', 'Figma', 'Documentation', 'Design systems', 'JavaScript'], email: 'sam.kim@example.com' },
  { id: 'candidate-tp-411', name: 'Taylor Patel', headline: 'Software engineer · 3 years', location: 'Denver, CO', yearsExperience: 3, experienceSummary: 'Delivered customer-facing web features and improved test coverage across a React application.', education: 'B.S. Computer Science · Colorado State University', biography: 'Curious builder who values clean code, inclusive design, and learning from customer feedback.', skills: ['React', 'TypeScript', 'JavaScript', 'Testing', 'CSS', 'Node.js'], email: 'taylor.patel@example.com' },
  { id: 'candidate-rw-527', name: 'Riley Walker', headline: 'Staff frontend engineer · 10 years', location: 'Remote · US', yearsExperience: 10, experienceSummary: 'Set technical direction for a multi-product frontend platform and mentored engineering leads.', education: 'M.S. Computer Science · Georgia Tech', biography: 'Experienced technical leader balancing long-term platform health with pragmatic product delivery.', skills: ['React', 'TypeScript', 'Node.js', 'Design systems', 'Accessibility', 'Vite', 'CI/CD', 'Testing', 'Figma'], email: 'riley.walker@example.com' },
]

function listJobs(): RecruiterJob[] {
  const key = userStorageKey(JOBS_KEY)
  const user = authService.getCurrentUser()
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (Array.isArray(value)) {
      const valid = value.filter((item): item is RecruiterJob => {
        if (typeof item !== 'object' || item === null) return false
        const job = item as Partial<RecruiterJob>
        return typeof job.id === 'string' &&
          typeof job.title === 'string' &&
          typeof job.company === 'string' &&
          typeof job.location === 'string' &&
          Array.isArray(job.requiredSkills) &&
          job.requiredSkills.every((skill) => typeof skill === 'string') &&
          typeof job.postedAt === 'string' &&
          typeof job.applicants === 'number'
      })
      if (valid.length === value.length) return valid
      saveJobs(valid)
      return valid
    }
  } catch {
    localStorage.removeItem(key)
  }
  const initial = isBuiltInDemoUser(user?.id, 'recruiter') ? seedJobs : []
  localStorage.setItem(key, JSON.stringify(initial))
  return initial
}

function saveJobs(jobs: RecruiterJob[]) {
  localStorage.setItem(userStorageKey(JOBS_KEY), JSON.stringify(jobs))
  return jobs
}

function listShortlist(): string[] {
  const key = userStorageKey(SHORTLIST_KEY)
  const user = authService.getCurrentUser()
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (Array.isArray(value) && value.every((id) => typeof id === 'string')) return value
  } catch {
    localStorage.removeItem(key)
  }
  const initial = isBuiltInDemoUser(user?.id, 'recruiter') ? [mockCandidates[0].id, mockCandidates[2].id] : []
  localStorage.setItem(key, JSON.stringify(initial))
  return initial
}

export const recruiterService = {
  listJobs,
  saveJobs,
  createJob(input: NewRecruiterJob): RecruiterJob {
    return { ...input, id: `job-${crypto.randomUUID()}`, postedAt: day(0), status: 'Active', applicants: 0 }
  },
  updateStatus(jobs: RecruiterJob[], id: string, status: JobStatus) {
    return saveJobs(jobs.map((job) => job.id === id ? { ...job, status } : job))
  },
  listShortlist,
  saveShortlist(ids: string[]) {
    localStorage.setItem(userStorageKey(SHORTLIST_KEY), JSON.stringify(ids))
    return ids
  },
}
