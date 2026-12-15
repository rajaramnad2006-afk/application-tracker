import type { ResumeRecord } from '../types/resume'
import { userStorageKey } from './userStorage'
import { apiClient } from './apiClient'
import { authService } from './authService'
import type { ResumeMatchResult } from '../types/resume'

const STORAGE_KEY = 'careertrack-demo-resumes'
const DB_NAME = 'careertrack-local-files'
const STORE_NAME = 'resumes'

interface ApiEnvelope<T> { data: T }
interface BackendResume { id: number; originalFilename: string; uploadedAt: string; parsedSkills: string[] }

function fromBackend(resume: BackendResume, index: number, previous: ResumeRecord[]): ResumeRecord {
  const id = String(resume.id)
  return {
    id,
    name: resume.originalFilename,
    size: previous.find((item) => item.id === id)?.size ?? 0,
    uploadedAt: resume.uploadedAt,
    primary: previous.find((item) => item.id === id)?.primary ?? index === 0,
    storage: 'backend',
  }
}

function read(): ResumeRecord[] {
  const key = userStorageKey(STORAGE_KEY)
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (Array.isArray(value)) {
      const valid = value.filter((item): item is ResumeRecord => {
        if (typeof item !== 'object' || item === null) return false
        const resume = item as Partial<ResumeRecord>
        return typeof resume.id === 'string' &&
          typeof resume.name === 'string' &&
          typeof resume.size === 'number' &&
          typeof resume.uploadedAt === 'string' &&
          typeof resume.primary === 'boolean'
      })
      if (valid.length === value.length) return valid
      write(valid)
      return valid
    }
  } catch {
    localStorage.removeItem(key)
  }
  return []
}

function write(resumes: ResumeRecord[]): ResumeRecord[] {
  localStorage.setItem(userStorageKey(STORAGE_KEY), JSON.stringify(resumes))
  return resumes
}

function openFileDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Could not open local resume storage.'))
  })
}

async function fileRequest<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const database = await openFileDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, mode)
    const request = operation(transaction.objectStore(STORE_NAME))
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Could not access the locally stored resume.'))
    transaction.oncomplete = () => database.close()
    transaction.onerror = () => { database.close(); reject(transaction.error ?? new Error('Resume storage failed.')) }
  })
}

export const resumeService = {
  list: read,
  save(resumes: ResumeRecord[]) { return write(resumes) },
  hasBackendSession() { return Boolean(authService.getAccessToken()) },
  async listCurrent(): Promise<ResumeRecord[]> {
    if (!authService.getAccessToken()) return read()
    const previous = read()
    const response = await apiClient.get<ApiEnvelope<BackendResume[]>>('/resumes/me')
    return write(response.data.data.map((resume, index) => fromBackend(resume, index, previous)))
  },
  async upload(file: File): Promise<ResumeRecord> {
    if (!authService.getAccessToken()) {
      const id = `resume-${crypto.randomUUID()}`
      await fileRequest('readwrite', (store) => store.put(file, id))
      return { id, name: file.name, size: file.size, uploadedAt: new Date().toISOString(), primary: read().length === 0, storage: 'browser' }
    }
    const body = new FormData()
    body.append('file', file)
    const response = await apiClient.post<ApiEnvelope<BackendResume>>('/resumes/upload', body)
    return { ...fromBackend(response.data.data, 0, read()), size: file.size, primary: read().length === 0 }
  },
  async deleteResume(resume: ResumeRecord) {
    if (resume.storage === 'backend' && authService.getAccessToken()) {
      await apiClient.delete(`/resumes/${resume.id}`)
      return
    }
    await fileRequest('readwrite', (store) => store.delete(resume.id))
  },
  async match(resumeId: string, jobDescription: string): Promise<ResumeMatchResult> {
    if (!authService.getAccessToken()) throw new Error('Sign in with a registered account to use AI resume analysis.')
    const response = await apiClient.post<ApiEnvelope<ResumeMatchResult>>('/resumes/match', { resumeId: Number(resumeId), jobDescription })
    return response.data.data
  },
  saveFile(id: string, file: File) { return fileRequest('readwrite', (store) => store.put(file, id)) },
  getFile(id: string) { return fileRequest<Blob | undefined>('readonly', (store) => store.get(id)) },
  deleteFile(id: string) { return fileRequest<undefined>('readwrite', (store) => store.delete(id)) },
}
