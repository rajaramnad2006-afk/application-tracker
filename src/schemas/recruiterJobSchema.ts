import { z } from 'zod'

export const recruiterJobSchema = z.object({
  title: z.string().trim().min(3, 'Enter a job title'),
  company: z.string().trim().min(2, 'Enter a company name'),
  location: z.string().trim().min(2, 'Enter a location'),
  employmentType: z.enum(['Full-time', 'Part-time', 'Contract', 'Internship']),
  salaryRange: z.string().trim(),
  requiredSkills: z.string().trim().min(2, 'Add at least one required skill'),
  description: z.string().trim().min(30, 'Add a more detailed job description'),
  experienceLevel: z.enum(['Entry level', 'Mid level', 'Senior', 'Lead']),
}).refine((values) => values.requiredSkills.split(',').some((skill) => skill.trim()), {
  path: ['requiredSkills'],
  message: 'Add at least one required skill',
})

export type RecruiterJobFormValues = z.infer<typeof recruiterJobSchema>
