export interface Reminder {
  id: string
  applicationId: string
  title: string
  description: string
  date: string
  time: string
  completed: boolean
  createdAt: string
}

export type NewReminder = Omit<Reminder, 'id' | 'createdAt' | 'completed'>
