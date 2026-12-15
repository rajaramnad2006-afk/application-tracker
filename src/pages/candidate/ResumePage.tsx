import { useEffect, useRef, useState, type DragEvent } from 'react'
import { CloudUpload, Download, FileSearch, FileText, FileWarning, LoaderCircle, MoreHorizontal, Sparkles, Star, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { resumeService } from '../../services/resumeService'
import type { ResumeRecord } from '../../types/resume'

const MAX_FILE_SIZE = 5 * 1024 * 1024

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export default function ResumePage() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [resumes, setResumes] = useState<ResumeRecord[]>([])
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const primary = resumes.find((resume) => resume.primary) ?? resumes[0]

  useEffect(() => {
    let active = true
    resumeService.listCurrent().then((items) => { if (active) setResumes(items) }).catch(() => {
      if (active) toast.error('Could not load your resumes', { description: 'Check the backend connection and try again.' })
    })
    return () => { active = false }
  }, [])

  const addFile = async (file?: File) => {
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.pdf') || (file.type && file.type !== 'application/pdf')) {
      toast.error('Choose a PDF file', { description: 'Only PDF resumes can be uploaded.' })
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error('File is too large', { description: 'Your resume must be 5 MB or smaller.' })
      return
    }
    setBusy(true)
    try {
      const record = await resumeService.upload(file)
      setResumes((current) => resumeService.save([...current, record]))
      toast.success('Resume uploaded', { description: record.storage === 'backend' ? 'Your resume was uploaded to your private account.' : 'This demo resume is stored in this browser.' })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not upload this resume. Check the backend and try again.'
      toast.error('Could not save resume', { description: message })
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    void addFile(event.dataTransfer.files[0])
  }
  const setPrimary = (id: string) => {
    setResumes((current) => resumeService.save(current.map((resume) => ({ ...resume, primary: resume.id === id }))))
    toast.success('Primary resume updated')
  }
  const remove = async (resume: ResumeRecord) => {
    if (!window.confirm(`Delete ${resume.name}?`)) return
    setBusy(true)
    try {
      await resumeService.deleteResume(resume)
      setResumes((current) => {
        const remaining = current.filter((item) => item.id !== resume.id)
        if (resume.primary && remaining[0]) remaining[0] = { ...remaining[0], primary: true }
        return resumeService.save(remaining)
      })
      toast.success('Resume deleted')
    } catch {
      toast.error('Could not delete the stored file')
    } finally {
      setBusy(false)
    }
  }
  const download = async (resume: ResumeRecord) => {
    if (resume.storage === 'backend') {
      toast.info('Server-stored resume downloads are not available yet.')
      return
    }
    try {
      const file = await resumeService.getFile(resume.id)
      if (!file) throw new Error('The local file is no longer available.')
      const url = URL.createObjectURL(file)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = resume.name
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      toast.error('Resume file unavailable', { description: 'Try uploading this resume again.' })
    }
  }

  return <div className="space-y-6">
    <div><p className="text-sm text-muted">Keep your resume versions ready and organized.</p></div>
    <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-5">
        <div onDragOver={(event) => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={onDrop} className={`rounded-2xl border-2 border-dashed p-7 text-center transition sm:p-10 ${dragging ? 'border-brand bg-brand-soft/50' : 'border-[#d9dbea] bg-white'}`}>
          <input ref={inputRef} type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(event) => void addFile(event.target.files?.[0])} />
          <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand"><CloudUpload size={23} /></div>
          <h3 className="mt-4 text-sm font-semibold">Drop your resume here</h3><p className="mt-1 text-xs text-muted">PDF format · Up to 5 MB</p>
          <button onClick={() => inputRef.current?.click()} disabled={busy} className="mt-5 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-semibold transition hover:border-brand hover:text-brand disabled:opacity-50">{busy ? <span className="inline-flex items-center gap-2"><LoaderCircle size={14} className="animate-spin" /> Saving...</span> : 'Browse files'}</button>
          <p className="mt-3 text-[10px] text-muted">{resumeService.hasBackendSession() ? 'PDFs are uploaded to your private CareerTrack account.' : 'Demo files stay only in this browser; sign in to use private backend storage.'}</p>
        </div>
        <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          <div className="flex items-center justify-between border-b border-line px-5 py-4"><div><h3 className="text-sm font-semibold">Your resumes</h3><p className="mt-0.5 text-xs text-muted">{resumes.length} {resumes.length === 1 ? 'file' : 'files'}</p></div><span className="rounded-lg bg-surface p-2 text-muted"><MoreHorizontal size={16} /></span></div>
          {resumes.length ? <div className="divide-y divide-line">{resumes.map((resume) => <div key={resume.id} className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-600"><FileText size={18} /></span><div className="min-w-0"><p className="truncate text-sm font-semibold">{resume.name}</p><p className="mt-1 text-[11px] text-muted">{resume.size ? formatSize(resume.size) : 'Private server storage'} · Added {new Date(resume.uploadedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>{resume.primary ? <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand"><Star size={10} fill="currentColor" /> Primary</span> : null}</div></div>
            <div className="flex items-center gap-1 self-end sm:self-auto">{!resume.primary ? <button onClick={() => setPrimary(resume.id)} className="rounded-lg px-2.5 py-2 text-[11px] font-semibold text-muted hover:bg-brand-soft hover:text-brand">Set primary</button> : null}{resume.storage !== 'backend' ? <button onClick={() => void download(resume)} aria-label={`Download ${resume.name}`} className="rounded-lg p-2 text-slate-400 hover:bg-surface hover:text-brand"><Download size={16} /></button> : null}<button onClick={() => void remove(resume)} aria-label={`Delete ${resume.name}`} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={16} /></button></div>
          </div>)}</div> : <div className="px-6 py-10 text-center"><FileWarning className="mx-auto text-slate-300" size={26} /><p className="mt-3 text-sm font-semibold">No resumes yet</p><p className="mt-1 text-xs text-muted">Upload a PDF to start building your resume library.</p></div>}
        </section>
      </div>
      <aside className="space-y-5">
        <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          <div className="border-b border-line px-5 py-4"><h3 className="text-sm font-semibold">Resume preview</h3><p className="mt-0.5 text-xs text-muted">{primary ? primary.name : 'Your primary resume will appear here'}</p></div>
          {primary ? <div className="bg-surface p-6"><div className="mx-auto aspect-[0.78] max-w-[270px] rounded-lg bg-white p-7 shadow-sm"><div className="h-2 w-24 rounded-full bg-slate-300" /><div className="mt-3 h-1.5 w-32 rounded-full bg-brand/60" /><div className="mt-7 h-px w-full bg-line" /><div className="mt-5 h-2 w-20 rounded-full bg-slate-300" /><div className="mt-3 space-y-2">{[100, 90, 74, 96, 60].map((width) => <div key={width} className="h-1.5 rounded-full bg-slate-100" style={{ width: `${width}%` }} />)}</div><div className="mt-6 h-2 w-16 rounded-full bg-slate-300" /><div className="mt-3 space-y-2">{[92, 82, 67, 89].map((width) => <div key={width} className="h-1.5 rounded-full bg-slate-100" style={{ width: `${width}%` }} />)}</div></div><p className="mt-3 text-center text-[10px] text-muted">Preview placeholder · PDF content stays private in your browser</p></div> : <div className="grid aspect-[1.2] place-items-center bg-surface p-8 text-center"><div><FileText className="mx-auto text-slate-300" size={32} /><p className="mt-3 text-xs text-muted">Upload a PDF to see its document preview.</p></div></div>}
        </section>
        <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="flex items-start justify-between"><div><h3 className="text-sm font-semibold">Resume insights</h3><p className="mt-1 text-xs text-muted">Personal analysis status</p></div><span className="grid size-9 place-items-center rounded-xl bg-brand-soft text-brand"><FileSearch size={18} /></span></div>
          <p className="mt-4 text-sm font-medium">{primary ? 'No analysis yet' : 'Upload a resume to get started'}</p><p className="mt-1 text-xs leading-5 text-muted">Scores and extracted skills will only appear after an analysis of your own resume.</p>
          <div className="mt-5 border-t border-line pt-4"><p className="text-xs font-semibold">Extracted skills</p><p className="mt-2 text-[11px] text-muted">No resume analysis is available yet.</p></div>
          <Link to="/resume/analyzer" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-brand hover:underline"><Sparkles size={14} /> Open resume analyzer</Link>
        </section>
      </aside>
    </div>
  </div>
}
