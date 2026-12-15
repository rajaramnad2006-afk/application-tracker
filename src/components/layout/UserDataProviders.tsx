import type { ReactNode } from 'react'
import { useAuth } from '../../context/AuthContext'
import { ApplicationProvider } from '../../context/ApplicationContext'
import { ReminderProvider } from '../../context/ReminderContext'
import { RecruiterProvider } from '../../context/RecruiterContext'

export function UserDataProviders({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  return <ApplicationProvider key={user?.id ?? 'anonymous'}>
    <ReminderProvider>
      <RecruiterProvider>
        {children}
      </RecruiterProvider>
    </ReminderProvider>
  </ApplicationProvider>
}
