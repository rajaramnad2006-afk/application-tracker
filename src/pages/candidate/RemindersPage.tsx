import { useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { BellRing, CalendarClock, Check, CheckCircle2, Circle, Clock3, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { useApplications } from '../../context/ApplicationContext'
import { useReminders } from '../../context/ReminderContext'
import { reminderSchema, type ReminderFormValues } from '../../schemas/reminderSchema'
import type { Reminder } from '../../types/reminder'

type ReminderFilter = 'Upcoming' | 'Completed' | 'All'
const controlClass = 'mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10'

function ReminderEditor({ initial, onSave, onClose }: { initial?: Reminder; onSave: (values: ReminderFormValues) => void; onClose: () => void }) {
  const { applications } = useApplications()
  const [today] = useState(() => new Date().toISOString().slice(0, 10))
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ReminderFormValues>({
    resolver: zodResolver(reminderSchema),
    defaultValues: initial ? { applicationId: initial.applicationId, title: initial.title, description: initial.description, date: initial.date, time: initial.time } : { applicationId: applications[0]?.id ?? '', title: '', description: '', date: today, time: '09:00' },
  })
  return <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/40 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section role="dialog" aria-modal="true" aria-labelledby="reminder-dialog-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
      <div className="mb-6 flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-brand">Stay on track</p><h2 id="reminder-dialog-title" className="mt-1 text-xl font-semibold">{initial ? 'Edit reminder' : 'Add a reminder'}</h2><p className="mt-1 text-sm text-muted">Choose a moment to follow up on an opportunity.</p></div><button onClick={onClose} aria-label="Close reminder form" className="rounded-lg p-2 text-muted hover:bg-surface"><X size={17} /></button></div>
      {applications.length ? <form onSubmit={handleSubmit(onSave)} noValidate className="space-y-4">
        <label className="block text-sm font-medium">Application<select {...register('applicationId')} className={controlClass}><option value="">Choose an application</option>{applications.map((application) => <option key={application.id} value={application.id}>{application.company} · {application.jobTitle}</option>)}</select>{errors.applicationId ? <small className="mt-1 block text-xs text-red-600">{errors.applicationId.message}</small> : null}</label>
        <label className="block text-sm font-medium">Reminder title<input {...register('title')} className={controlClass} placeholder="e.g. Send a follow-up" />{errors.title ? <small className="mt-1 block text-xs text-red-600">{errors.title.message}</small> : null}</label>
        <label className="block text-sm font-medium">Description<textarea {...register('description')} rows={3} className={`${controlClass} resize-y`} placeholder="What would you like to remember?" />{errors.description ? <small className="mt-1 block text-xs text-red-600">{errors.description.message}</small> : null}</label>
        <div className="grid grid-cols-2 gap-3"><label className="block text-sm font-medium">Date<input {...register('date')} type="date" className={controlClass} />{errors.date ? <small className="mt-1 block text-xs text-red-600">{errors.date.message}</small> : null}</label><label className="block text-sm font-medium">Time<input {...register('time')} type="time" className={controlClass} />{errors.time ? <small className="mt-1 block text-xs text-red-600">{errors.time.message}</small> : null}</label></div>
        <div className="flex justify-end gap-2 border-t border-line pt-4"><button type="button" onClick={onClose} className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-muted hover:bg-surface">Cancel</button><button type="submit" disabled={isSubmitting} className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-strong"><Check size={15} />{initial ? 'Save changes' : 'Add reminder'}</button></div>
      </form> : <div className="rounded-xl bg-surface p-4 text-sm text-muted">Add an application before creating a reminder. <Link to="/applications/new" onClick={onClose} className="font-semibold text-brand">Add application</Link></div>}
    </section>
  </div>
}

export default function RemindersPage() {
  const { applications } = useApplications()
  const { reminders, createReminder, updateReminder, toggleReminder, deleteReminder } = useReminders()
  const [filter, setFilter] = useState<ReminderFilter>('Upcoming')
  const [editing, setEditing] = useState<Reminder | null>(null)
  const [adding, setAdding] = useState(false)
  const [now] = useState(() => Date.now())
  const appById = new Map(applications.map((application) => [application.id, application]))
  const filtered = useMemo(() => [...reminders].filter((reminder) => filter === 'All' || (filter === 'Completed' ? reminder.completed : !reminder.completed)).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)), [reminders, filter])
  const save = (values: ReminderFormValues) => {
    if (editing) {
      updateReminder({ ...editing, ...values })
      toast.success('Reminder updated')
    } else {
      createReminder(values)
      toast.success('Reminder added')
    }
    setAdding(false)
    setEditing(null)
  }

  return <div className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm text-muted">Make your next step easier to remember.</p><div className="mt-3 flex flex-wrap gap-2"><span className="rounded-full bg-brand-soft px-3 py-1 text-[11px] font-semibold text-brand">{reminders.filter((reminder) => !reminder.completed).length} upcoming</span><span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">{reminders.filter((reminder) => reminder.completed).length} completed</span></div></div><button onClick={() => { if (!applications.length) toast.error('Add an application first'); else setAdding(true) }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong"><Plus size={17} /> Add reminder</button></div>
    <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
      <div className="flex flex-col gap-4 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-sm font-semibold">Your reminders</h2><p className="mt-1 text-xs text-muted">{filtered.length} {filter.toLowerCase()} reminder{filtered.length === 1 ? '' : 's'}</p></div><div role="tablist" aria-label="Filter reminders" className="flex w-fit rounded-xl bg-surface p-1">{(['Upcoming', 'Completed', 'All'] as const).map((option) => <button key={option} role="tab" aria-selected={filter === option} onClick={() => setFilter(option)} className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${filter === option ? 'bg-white text-brand shadow-sm' : 'text-muted hover:text-ink'}`}>{option}</button>)}</div></div>
      <div className="divide-y divide-line">{filtered.map((reminder) => {
        const application = appById.get(reminder.applicationId)
        const date = new Date(`${reminder.date}T${reminder.time || '09:00'}:00`)
        const overdue = !reminder.completed && date.getTime() < now
        return <article key={reminder.id} className={`flex flex-col gap-4 px-5 py-4 transition sm:flex-row sm:items-center ${reminder.completed ? 'bg-slate-50/60' : 'hover:bg-surface/50'}`}>
          <button onClick={() => { toggleReminder(reminder.id); toast.success(reminder.completed ? 'Reminder reopened' : 'Reminder completed') }} aria-label={reminder.completed ? `Reopen ${reminder.title}` : `Mark ${reminder.title} complete`} className={`grid size-10 shrink-0 place-items-center rounded-xl ${reminder.completed ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>{reminder.completed ? <CheckCircle2 size={19} /> : <Circle size={19} />}</button>
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className={`text-sm font-semibold ${reminder.completed ? 'text-slate-400 line-through' : ''}`}>{reminder.title}</h3>{overdue ? <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-600">Overdue</span> : null}</div><p className="mt-1 text-xs leading-5 text-muted">{reminder.description}</p><p className="mt-2 text-[11px] font-medium text-brand">{application ? <Link to={`/applications/${application.id}`} className="hover:underline">{application.company} · {application.jobTitle}</Link> : 'Application was removed'}</p></div>
          <div className="flex items-center justify-between gap-4 sm:justify-end"><div className="min-w-[112px] text-left sm:text-right"><p className={`inline-flex items-center gap-1.5 text-xs font-semibold ${overdue ? 'text-rose-600' : 'text-ink'}`}><CalendarClock size={14} />{date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p><p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-muted"><Clock3 size={12} />{date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</p></div><div className="flex items-center"><button onClick={() => setEditing(reminder)} aria-label={`Edit ${reminder.title}`} className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-brand"><Pencil size={15} /></button><button onClick={() => { if (window.confirm(`Delete the reminder “${reminder.title}”?`)) { deleteReminder(reminder.id); toast.success('Reminder deleted') } }} aria-label={`Delete ${reminder.title}`} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={15} /></button></div></div>
        </article>
      })}{filtered.length === 0 ? <div className="px-6 py-14 text-center"><span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand"><BellRing size={21} /></span><h3 className="mt-4 text-sm font-semibold">{filter === 'Completed' ? 'Nothing completed yet' : 'You’re all caught up'}</h3><p className="mt-1 text-xs text-muted">{filter === 'Upcoming' ? 'Create a reminder to keep your next step in view.' : 'Reminders will appear here as your list changes.'}</p></div> : null}</div>
      <div className="flex items-center gap-2 border-t border-line bg-surface/60 px-5 py-3 text-[11px] text-muted"><BellRing size={14} /> Reminders are saved in this browser; notifications are not sent.</div>
    </section>
    {adding || editing ? <ReminderEditor initial={editing ?? undefined} onSave={save} onClose={() => { setAdding(false); setEditing(null) }} /> : null}
  </div>
}
