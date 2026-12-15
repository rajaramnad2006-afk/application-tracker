import { z } from 'zod'

export const applicationSchema = z.object({
  company: z.string().trim().min(2, 'Company name is required'),
  jobTitle: z.string().trim().min(2, 'Job title is required'),
  jobDescription: z.string().trim().min(10, 'Add a short job description'),
  companyWebsite: z.union([z.literal(''), z.url('Enter a valid URL')]),
  location: z.string().trim().min(2, 'Location is required'),
  employmentType: z.enum(['Full-time', 'Part-time', 'Contract', 'Internship']),
  salaryRange: z.string(),
  applicationDate: z.string().min(1, 'Application date is required'),
  status: z.enum(['Applied', 'Under Review', 'Interview', 'Offer', 'Rejected']),
  notes: z.string(),
})

export type ApplicationFormValues = z.infer<typeof applicationSchema>
