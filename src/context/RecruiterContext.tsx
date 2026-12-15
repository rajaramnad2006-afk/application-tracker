import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { mockCandidates, recruiterService } from '../services/recruiterService'
import type { CandidateProfile, JobStatus, NewRecruiterJob, RecruiterJob } from '../types/recruiter'

interface RecruiterContextValue {
  jobs: RecruiterJob[]
  candidates: CandidateProfile[]
  shortlist: string[]
  createJob: (job: NewRecruiterJob) => RecruiterJob
  updateJob: (job: RecruiterJob) => void
  updateJobStatus: (id: string, status: JobStatus) => void
  deleteJob: (id: string) => void
  toggleShortlist: (id: string) => void
}

const RecruiterContext = createContext<RecruiterContextValue | null>(null)

export function RecruiterProvider({ children }: { children: ReactNode }) {
  const [jobs, setJobs] = useState<RecruiterJob[]>(() => recruiterService.listJobs())
  const [shortlist, setShortlist] = useState<string[]>(() => recruiterService.listShortlist())
  const createJob = useCallback((input: NewRecruiterJob) => {
    const job = recruiterService.createJob(input)
    setJobs((current) => recruiterService.saveJobs([job, ...current]))
    return job
  }, [])
  const updateJob = useCallback((job: RecruiterJob) => {
    setJobs((current) => recruiterService.saveJobs(current.map((item) => item.id === job.id ? job : item)))
  }, [])
  const updateJobStatus = useCallback((id: string, status: JobStatus) => {
    setJobs((current) => recruiterService.updateStatus(current, id, status))
  }, [])
  const deleteJob = useCallback((id: string) => {
    setJobs((current) => recruiterService.saveJobs(current.filter((job) => job.id !== id)))
  }, [])
  const toggleShortlist = useCallback((id: string) => {
    setShortlist((current) => recruiterService.saveShortlist(current.includes(id) ? current.filter((candidateId) => candidateId !== id) : [...current, id]))
  }, [])
  const value = useMemo(() => ({ jobs, candidates: mockCandidates, shortlist, createJob, updateJob, updateJobStatus, deleteJob, toggleShortlist }), [jobs, shortlist, createJob, updateJob, updateJobStatus, deleteJob, toggleShortlist])
  return <RecruiterContext.Provider value={value}>{children}</RecruiterContext.Provider>
}

export function useRecruiter() {
  const context = useContext(RecruiterContext)
  if (!context) throw new Error('useRecruiter must be used within RecruiterProvider')
  return context
}

export function getCandidateMatch(candidate: CandidateProfile, job: RecruiterJob) {
  const candidateSkills = new Set(candidate.skills.map((skill) => skill.toLowerCase()))
  const matchedSkills = job.requiredSkills.filter((skill) => candidateSkills.has(skill.toLowerCase()))
  const missingSkills = job.requiredSkills.filter((skill) => !candidateSkills.has(skill.toLowerCase()))
  const score = job.requiredSkills.length ? Math.round(matchedSkills.length / job.requiredSkills.length * 100) : 0
  return { matchedSkills, missingSkills, score }
}
