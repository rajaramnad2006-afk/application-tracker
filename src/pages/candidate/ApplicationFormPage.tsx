import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, BriefcaseBusiness, Building2, MapPin, Save } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useApplications } from '../../context/ApplicationContext'
import { applicationSchema, type ApplicationFormValues } from '../../schemas/applicationSchema'
import type { JobApplication, NewApplication } from '../../types/application'

const fieldsClass = 'mt-1.5 block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10'

export function ApplicationForm({ initial, onSubmit, onCancel, submitLabel = 'Save application' }: { initial?: JobApplication; onSubmit: (values: NewApplication) => void; onCancel: () => void; submitLabel?: string }) {
  const [today] = useState(() => new Date().toISOString().slice(0, 10))
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: initial ? {
      company: initial.company, jobTitle: initial.jobTitle, jobDescription: initial.jobDescription, companyWebsite: initial.companyWebsite,
      location: initial.location, employmentType: initial.employmentType, salaryRange: initial.salaryRange,
      applicationDate: initial.applicationDate, status: initial.status, notes: initial.notes,
    } : { company: '', jobTitle: '', jobDescription: '', companyWebsite: '', location: '', employmentType: 'Full-time', salaryRange: '', applicationDate: today, status: 'Applied', notes: '' },
  })

  return <form onSubmit={handleSubmit((values) => onSubmit(values))} noValidate className="space-y-6">
    <div className="grid gap-5 sm:grid-cols-2">
      <label className="text-sm font-medium">Company name <span className="text-red-500">*</span><span className="relative mt-1.5 block"><Building2 size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input {...register('company')} className={`${fieldsClass} pl-10`} placeholder="e.g. Northstar Labs" /></span>{errors.company ? <small className="mt-1 block text-xs text-red-600">{errors.company.message}</small> : null}</label>
      <label className="text-sm font-medium">Job title <span className="text-red-500">*</span><span className="relative mt-1.5 block"><BriefcaseBusiness size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input {...register('jobTitle')} className={`${fieldsClass} pl-10`} placeholder="e.g. Product Engineer" /></span>{errors.jobTitle ? <small className="mt-1 block text-xs text-red-600">{errors.jobTitle.message}</small> : null}</label>
      <label className="text-sm font-medium">Company website<input {...register('companyWebsite')} type="url" className={fieldsClass} placeholder="https://company.com" />{errors.companyWebsite ? <small className="mt-1 block text-xs text-red-600">{errors.companyWebsite.message}</small> : null}</label>
      <label className="text-sm font-medium">Job location <span className="text-red-500">*</span><span className="relative mt-1.5 block"><MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input {...register('location')} className={`${fieldsClass} pl-10`} placeholder="Remote, New York, etc." /></span>{errors.location ? <small className="mt-1 block text-xs text-red-600">{errors.location.message}</small> : null}</label>
      <label className="text-sm font-medium">Employment type<select {...register('employmentType')} className={fieldsClass}><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option></select></label>
      <label className="text-sm font-medium">Salary range<input {...register('salaryRange')} className={fieldsClass} placeholder="e.g. $120k–$150k" /></label>
      <label className="text-sm font-medium">Application date <span className="text-red-500">*</span><input {...register('applicationDate')} type="date" className={fieldsClass} />{errors.applicationDate ? <small className="mt-1 block text-xs text-red-600">{errors.applicationDate.message}</small> : null}</label>
      <label className="text-sm font-medium">Application status<select {...register('status')} className={fieldsClass}><option>Applied</option><option>Under Review</option><option>Interview</option><option>Offer</option><option>Rejected</option></select></label>
    </div>
    <label className="block text-sm font-medium">Job description <span className="text-red-500">*</span><textarea {...register('jobDescription')} rows={5} className={`${fieldsClass} resize-y`} placeholder="Paste a few details about the role..." />{errors.jobDescription ? <small className="mt-1 block text-xs text-red-600">{errors.jobDescription.message}</small> : null}</label>
    <label className="block text-sm font-medium">Notes<textarea {...register('notes')} rows={3} className={`${fieldsClass} resize-y`} placeholder="Interview notes, follow-up details, or anything to remember..." /></label>
    <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
      <button type="button" onClick={onCancel} className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-muted transition hover:bg-surface">Cancel</button>
      <button type="submit" disabled={isSubmitting} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-70"><Save size={16} />{submitLabel}</button>
    </div>
  </form>
}

export default function NewApplicationPage() {
  const { createApplication } = useApplications()
  const navigate = useNavigate()
  const save = (values: NewApplication) => {
    const application = createApplication(values)
    toast.success('Application added', { description: `${application.jobTitle} at ${application.company} is in your tracker.` })
    navigate(`/applications/${application.id}`)
  }
  return <div className="mx-auto max-w-4xl">
    <Link to="/applications" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-brand"><ArrowLeft size={16} /> Back to applications</Link>
    <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <div className="mb-7"><p className="text-xs font-semibold uppercase tracking-wider text-brand">Application details</p><h2 className="mt-1 text-xl font-semibold">Add a new opportunity</h2><p className="mt-1 text-sm text-muted">Keep every detail in one place so your next step is always clear.</p></div>
      <ApplicationForm onSubmit={save} onCancel={() => navigate('/applications')} />
    </section>
  </div>
}
