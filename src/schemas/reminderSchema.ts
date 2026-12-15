import { z } from 'zod'

export const reminderSchema = z.object({
  applicationId: z.string().min(1, 'Choose an application'),
  title: z.string().trim().min(2, 'Add a reminder title'),
  description: z.string().trim().min(3, 'Add a short description'),
  date: z.string().min(1, 'Choose a date'),
  time: z.string().min(1, 'Choose a time'),
})

export type ReminderFormValues = z.infer<typeof reminderSchema>
