export type ApplicationStatus = 'Applied' | 'Under Review' | 'Interview' | 'Offer' | 'Rejected'
export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship'

export interface JobApplication {
  id: string
  company: string
  jobTitle: string
  jobDescription: string
  companyWebsite: string
  location: string
  employmentType: EmploymentType
  salaryRange: string
  applicationDate: string
  status: ApplicationStatus
  notes: string
  matchScore: number
  lastUpdated: string
}

export type NewApplication = Omit<JobApplication, 'id' | 'lastUpdated' | 'matchScore'> & { matchScore?: number }
