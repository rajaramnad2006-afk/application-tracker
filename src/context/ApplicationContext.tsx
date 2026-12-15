import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { applicationService } from '../services/applicationService'
import type { ApplicationStatus, JobApplication, NewApplication } from '../types/application'

interface ApplicationContextValue {
  applications: JobApplication[]
  createApplication: (input: NewApplication) => JobApplication
  updateApplication: (application: JobApplication) => void
  updateStatus: (id: string, status: ApplicationStatus) => void
  deleteApplication: (id: string) => void
}

const ApplicationContext = createContext<ApplicationContextValue | null>(null)

export function ApplicationProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<JobApplication[]>(() => applicationService.list())
  const createApplication = useCallback((input: NewApplication) => {
    const application = applicationService.create(input)
    setApplications((current) => applicationService.save([application, ...current]))
    return application
  }, [])
  const updateApplication = useCallback((application: JobApplication) => {
    setApplications((current) => applicationService.save(current.map((item) => item.id === application.id ? { ...application, lastUpdated: new Date().toISOString().slice(0, 10) } : item)))
  }, [])
  const updateStatus = useCallback((id: string, status: ApplicationStatus) => {
    setApplications((current) => applicationService.updateStatus(current, id, status))
  }, [])
  const deleteApplication = useCallback((id: string) => {
    setApplications((current) => applicationService.save(current.filter((application) => application.id !== id)))
  }, [])
  const value = useMemo(() => ({ applications, createApplication, updateApplication, updateStatus, deleteApplication }), [applications, createApplication, updateApplication, updateStatus, deleteApplication])
  return <ApplicationContext.Provider value={value}>{children}</ApplicationContext.Provider>
}

export function useApplications() {
  const context = useContext(ApplicationContext)
  if (!context) throw new Error('useApplications must be used within ApplicationProvider')
  return context
}
