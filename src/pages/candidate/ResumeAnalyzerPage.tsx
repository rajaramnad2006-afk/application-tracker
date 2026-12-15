import { useEffect, useState } from 'react'
import { ArrowDownRight, ArrowRight, BadgeCheck, Check, FileSearch, Info, Lightbulb, LoaderCircle, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { resumeService } from '../../services/resumeService'
import { getApiErrorMessage } from '../../services/apiClient'
import type { ResumeMatchResult, ResumeRecord } from '../../types/resume'

export default function ResumeAnalyzerPage() {
  const [resumes, setResumes] = useState<ResumeRecord[]>([])
  const [selectedResume, setSelectedResume] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [analysis, setAnalysis] = useState<ResumeMatchResult | null>(null)
  const [loading, setLoading] = useState(false)
  const canUseAi = resumeService.hasBackendSession()

  useEffect(() => {
    let active = true
    resumeService.listCurrent().then((items) => {
      if (!active) return
      setResumes(items)
      setSelectedResume(items.find((resume) => resume.primary)?.id ?? items[0]?.id ?? '')
    }).catch((error) => toast.error('Could not load your resumes', { description: getApiErrorMessage(error, 'Check the backend connection and try again.') }))
    return () => { active = false }
  }, [])

  const analyze = async () => {
    if (!canUseAi) {
      toast.error('Sign in with a registered account', { description: 'Demo accounts cannot access private backend resume analysis.' })
      return
    }
    if (!selectedResume) {
      toast.error('Select a resume first', { description: 'Upload a PDF resume in My Resume to continue.' })
      return
    }
    if (jobDescription.trim().length < 40) {
      toast.error('Add more job description detail', { description: 'Paste at least 40 characters.' })
      return
    }
    setLoading(true)
    setAnalysis(null)
    try {
      const result = await resumeService.match(selectedResume, jobDescription.trim())
      setAnalysis(result)
      toast.success('Resume analysis complete')
    } catch (error) {
      toast.error('Analysis failed', { description: getApiErrorMessage(error, 'The backend could not analyze this resume. Try again.') })
    } finally {
      setLoading(false)
    }
  }

  return <div className="space-y-6">
    <section className="relative overflow-hidden rounded-2xl bg-[#1b1c42] px-6 py-7 text-white shadow-card sm:px-8">
      <div className="absolute -right-8 -top-24 size-64 rounded-full border border-white/10" />
      <div className="relative max-w-2xl"><span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-violet-100"><Sparkles size={14} /> Resume insights workspace</span><h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">AI Resume Analyzer</h2><p className="mt-2 text-sm leading-6 text-indigo-100/75">Gemini compares your securely stored resume with a job description and returns personalized skills, keywords, and suggestions.</p></div>
    </section>
    <section className="grid gap-5 xl:grid-cols-[0.86fr_1.14fr]">
      <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <div className="flex items-start justify-between"><div><h3 className="text-sm font-semibold">Start a comparison</h3><p className="mt-1 text-xs text-muted">Choose your resume and paste a job description.</p></div><span className="rounded-xl bg-brand-soft p-2 text-brand"><FileSearch size={17} /></span></div>
        <label htmlFor="resume-select" className="mt-6 block text-xs font-semibold">Resume</label>
        {resumes.length ? <select id="resume-select" value={selectedResume} onChange={(event) => { setSelectedResume(event.target.value); setAnalysis(null) }} className="mt-2 w-full rounded-xl border border-line bg-white px-3.5 py-3 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/10">{resumes.map((resume) => <option key={resume.id} value={resume.id}>{resume.name}{resume.primary ? ' · Primary' : ''}</option>)}</select> : <div className="mt-2 rounded-xl border border-dashed border-line bg-surface p-4"><p className="text-xs text-muted">Upload a PDF resume before starting.</p><Link to="/resume" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand">Go to My Resume <ArrowRight size={13} /></Link></div>}
        <label htmlFor="job-description" className="mt-5 block text-xs font-semibold">Job description</label><textarea id="job-description" value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} rows={9} maxLength={20000} placeholder="Paste the role responsibilities, requirements, and skills..." className="mt-2 w-full resize-y rounded-xl border border-line bg-white px-3.5 py-3 text-sm leading-6 outline-none placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10" />
        <div className="mt-2 flex items-center justify-between text-[10px] text-muted"><span>Job description is sent to the backend for analysis.</span><span>{jobDescription.length}/20,000</span></div>
        <button onClick={() => void analyze()} disabled={loading || resumes.length === 0 || !canUseAi} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-50">{loading ? <><LoaderCircle size={16} className="animate-spin" /> Analyzing...</> : <><Sparkles size={16} /> Analyze resume</>}</button>
        {!canUseAi ? <div className="mt-4 flex gap-2 rounded-xl bg-amber-50 p-3 text-[11px] leading-5 text-amber-800"><Info size={15} className="mt-0.5 shrink-0" /><p>Sign in or create a real account to upload private resumes and use the backend AI. Demo accounts are separate and cannot access this feature.</p></div> : null}
      </div>
      {analysis ? <div className="space-y-5">
        <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6"><div className="flex flex-col gap-5 sm:flex-row sm:items-center"><div className="relative grid size-32 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#6559df ${analysis.matchScore * 3.6}deg, #eeeefa 0deg)` }}><div className="grid size-[104px] place-items-center rounded-full bg-white text-center"><div><span className="block text-3xl font-semibold">{analysis.matchScore}%</span><span className="text-[10px] font-semibold uppercase tracking-wider text-brand">Match</span></div></div></div><div><span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700"><BadgeCheck size={13} /> Gemini analysis</span><h3 className="mt-2 text-lg font-semibold">Your resume match</h3><p className="mt-1 max-w-md text-xs leading-5 text-muted">Generated from the selected resume and job description.</p></div></div></section>
        <section className="grid gap-4 sm:grid-cols-2"><article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-card"><h3 className="flex items-center gap-2 text-sm font-semibold"><Check size={16} className="text-emerald-600" />Matched skills</h3><div className="mt-4 flex flex-wrap gap-2">{analysis.matchedSkills.length ? analysis.matchedSkills.map((skill) => <span key={skill} className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-medium text-emerald-800">{skill}</span>) : <p className="text-xs text-muted">No matched skills returned.</p>}</div></article><article className="rounded-2xl border border-amber-100 bg-white p-5 shadow-card"><h3 className="flex items-center gap-2 text-sm font-semibold"><ArrowDownRight size={16} className="text-amber-600" />Missing keywords</h3><div className="mt-4 flex flex-wrap gap-2">{analysis.missingKeywords.length ? analysis.missingKeywords.map((keyword) => <span key={keyword} className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-800">{keyword}</span>) : <p className="text-xs text-muted">No missing keywords returned.</p>}</div></article></section>
        <section className="rounded-2xl border border-violet-100 bg-[#faf9ff] p-5 sm:p-6"><h3 className="flex items-center gap-2 text-sm font-semibold"><Lightbulb size={16} className="text-brand" />Suggestions</h3><ul className="mt-4 space-y-3">{analysis.suggestions.map((suggestion, index) => <li key={`${index}-${suggestion}`} className="flex gap-2.5 text-xs leading-5 text-slate-600"><span className="mt-1 grid size-4 shrink-0 place-items-center rounded-full bg-white text-brand">{index + 1}</span>{suggestion}</li>)}</ul><div className="mt-5 flex items-start gap-2 border-t border-violet-100 pt-4 text-[11px] leading-5 text-muted"><Info size={14} className="mt-0.5 shrink-0" /><p>Review suggestions for accuracy and only include skills or experience that reflect your background.</p></div></section>
      </div> : <section className="grid min-h-[420px] place-items-center rounded-2xl border border-dashed border-line bg-white p-8 text-center shadow-card"><div className="max-w-sm"><div className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand"><FileSearch size={24} /></div><h3 className="mt-4 text-base font-semibold">Your analysis will appear here</h3><p className="mt-2 text-xs leading-5 text-muted">Select your resume, paste a job description, and run an analysis to see personalized results.</p></div></section>}
    </section>
  </div>
}
