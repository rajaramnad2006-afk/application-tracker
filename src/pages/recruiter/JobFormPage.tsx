import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, BriefcaseBusiness, Building2, MapPin, Save } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useRecruiter } from '../../context/RecruiterContext'
import { recruiterJobSchema, type RecruiterJobFormValues } from '../../schemas/recruiterJobSchema'
import type { NewRecruiterJob, RecruiterJob } from '../../types/recruiter'

const inputClass = 'mt-1.5 block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10'

export function JobForm({ initial, onSubmit, onCancel, submitLabel = 'Publish job' }: { initial?: RecruiterJob; onSubmit: (job: NewRecruiterJob) => void; onCancel?: () => void; submitLabel?: string }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RecruiterJobFormValues>({
    resolver: zodResolver(recruiterJobSchema),
    defaultValues: initial ? { title: initial.title, company: initial.company, location: initial.location, employmentType: initial.employmentType, salaryRange: initial.salaryRange, requiredSkills: initial.requiredSkills.join(', '), description: initial.description, experienceLevel: initial.experienceLevel } : { title: '', company: '', location: '', employmentType: 'Full-time', salaryRange: '', requiredSkills: '', description: '', experienceLevel: 'Mid level' },
  })
  const fieldError = (message?: string) => message ? <small className="mt-1 block text-xs text-red-600">{message}</small> : null
  const save = (values: RecruiterJobFormValues) => onSubmit({ ...values, requiredSkills: values.requiredSkills.split(',').map((skill) => skill.trim()).filter(Boolean) })
  return <form onSubmit={handleSubmit(save)} noValidate className="space-y-6">
    <div className="grid gap-5 sm:grid-cols-2">
      <label className="text-sm font-medium">Job title <span className="text-red-500">*</span><span className="relative block"><BriefcaseBusiness size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input {...register('title')} className={`${inputClass} pl-10`} placeholder="e.g. Product Engineer" /></span>{fieldError(errors.title?.message)}</label>
      <label className="text-sm font-medium">Company <span className="text-red-500">*</span><span className="relative block"><Building2 size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input {...register('company')} className={`${inputClass} pl-10`} placeholder="Company name" /></span>{fieldError(errors.company?.message)}</label>
      <label className="text-sm font-medium">Location <span className="text-red-500">*</span><span className="relative block"><MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input {...register('location')} className={`${inputClass} pl-10`} placeholder="Remote, city, or hybrid" /></span>{fieldError(errors.location?.message)}</label>
      <label className="text-sm font-medium">Employment type<select {...register('employmentType')} className={inputClass}><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option></select></label>
      <label className="text-sm font-medium">Salary range<input {...register('salaryRange')} className={inputClass} placeholder="e.g. $120k–$150k" /></label>
      <label className="text-sm font-medium">Experience level<select {...register('experienceLevel')} className={inputClass}><option>Entry level</option><option>Mid level</option><option>Senior</option><option>Lead</option></select></label>
    </div>
    <label className="block text-sm font-medium">Required skills <span className="text-red-500">*</span><input {...register('requiredSkills')} className={inputClass} placeholder="React, TypeScript, Accessibility" />{fieldError(errors.requiredSkills?.message)}<small className="mt-1 block text-[11px] text-muted">Separate skills with commas. These power the mock candidate match.</small></label>
    <label className="block text-sm font-medium">Job description <span className="text-red-500">*</span><textarea {...register('description')} rows={6} className={`${inputClass} resize-y`} placeholder="Describe the role, responsibilities, and what success looks like..." />{fieldError(errors.description?.message)}</label>
    <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">{onCancel ? <button type="button" onClick={onCancel} className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-muted hover:bg-surface">Cancel</button> : null}<button type="submit" disabled={isSubmitting} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"><Save size={16} />{submitLabel}</button></div>
  </form>
}

export default function NewJobPage() {
  const { createJob } = useRecruiter()
  const navigate = useNavigate()
  const submit = (job: NewRecruiterJob) => {
    createJob(job)
    toast.success('Job published', { description: 'Your new opening is visible in My Jobs.' })
    navigate('/recruiter/jobs')
  }
  return <div className="mx-auto max-w-4xl"><Link to="/recruiter/jobs" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-brand"><ArrowLeft size={16} /> Back to My Jobs</Link><section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8"><div className="mb-7"><p className="text-xs font-semibold uppercase tracking-wider text-brand">Hiring workspace</p><h2 className="mt-1 text-xl font-semibold">Post a new job</h2><p className="mt-1 text-sm text-muted">Share an opening and review candidates matched to your requirements.</p></div><JobForm onSubmit={submit} /></section></div>
}
