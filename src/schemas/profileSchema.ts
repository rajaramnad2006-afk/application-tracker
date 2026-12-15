import { z } from 'zod'

const optionalUrl = z.union([z.literal(''), z.url('Enter a valid URL')])

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name'),
  email: z.email('Enter a valid email address'),
  phone: z.string().trim(),
  location: z.string().trim(),
  education: z.string().trim(),
  skills: z.string(),
  linkedin: optionalUrl,
  github: optionalUrl,
  portfolio: optionalUrl,
})

export type ProfileFormValues = z.infer<typeof profileSchema>
