import { useMemo, useState } from 'react'
import { BriefcaseBusiness, Filter, LayoutGrid, List, Plus, Search, SlidersHorizontal, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ApplicationTable, StatusBadge } from '../../components/applications/ApplicationTable'
import { ApplicationForm } from './ApplicationFormPage'
import { useApplications } from '../../context/ApplicationContext'
import type { ApplicationStatus, JobApplication } from '../../types/application'

const statuses: ApplicationStatus[] = ['Applied', 'Under Review', 'Interview', 'Offer', 'Rejected']

export function ApplicationsPage() {
  const { applications, deleteApplication } = useApplications()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All statuses')
  const [company, setCompany] = useState('All companies')
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest')
  const [view, setView] = useState<'table' | 'cards'>('table')
  const companies = Array.from(new Set(applications.map((application) => application.company))).sort()
  const visible = useMemo(() => applications.filter((application) => {
    const query = search.trim().toLowerCase()
    return (!query || `${application.company} ${application.jobTitle} ${application.location}`.toLowerCase().includes(query)) &&
      (status === 'All statuses' || application.status === status) &&
      (company === 'All companies' || application.company === company)
  }).sort((a, b) => sort === 'newest' ? b.applicationDate.localeCompare(a.applicationDate) : a.applicationDate.localeCompare(b.applicationDate)), [applications, search, status, company, sort])
  const remove = (application: JobApplication) => {
    if (!window.confirm(`Remove the ${application.jobTitle} application at ${application.company}?`)) return
    deleteApplication(application.id)
    toast.success('Application removed')
  }

  return <div className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm text-muted">Keep every opportunity moving forward.</p><p className="mt-2 text-xs font-medium text-slate-500">{applications.length} applications tracked</p></div>
      <Link to="/applications/new" className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-strong"><Plus size={17} /> Add application</Link>
    </div>
    <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
      <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search applications" placeholder="Search company or role..." className="w-full rounded-xl border border-line bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/10" /></div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <label className="sr-only" htmlFor="application-status">Filter by status</label><select id="application-status" value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-xl border border-line bg-white px-3 py-2.5 text-xs text-slate-600 outline-none focus:border-brand"><option>All statuses</option>{statuses.map((item) => <option key={item}>{item}</option>)}</select>
          <label className="sr-only" htmlFor="application-company">Filter by company</label><select id="application-company" value={company} onChange={(event) => setCompany(event.target.value)} className="max-w-40 rounded-xl border border-line bg-white px-3 py-2.5 text-xs text-slate-600 outline-none focus:border-brand"><option>All companies</option>{companies.map((item) => <option key={item}>{item}</option>)}</select>
          <label className="sr-only" htmlFor="application-sort">Sort by date</label><select id="application-sort" value={sort} onChange={(event) => setSort(event.target.value as 'newest' | 'oldest')} className="rounded-xl border border-line bg-white px-3 py-2.5 text-xs text-slate-600 outline-none focus:border-brand"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>
          <div className="flex rounded-xl border border-line p-1"><button aria-label="Table view" onClick={() => setView('table')} className={`rounded-lg p-1.5 ${view === 'table' ? 'bg-brand-soft text-brand' : 'text-muted'}`}><List size={16} /></button><button aria-label="Card view" onClick={() => setView('cards')} className={`rounded-lg p-1.5 ${view === 'cards' ? 'bg-brand-soft text-brand' : 'text-muted'}`}><LayoutGrid size={16} /></button></div>
        </div>
      </div>
      {view === 'table' ? <ApplicationTable applications={visible} onDelete={remove} /> : <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">{visible.map((application) => <article key={application.id} className="rounded-xl border border-line p-4 transition hover:border-brand/30 hover:shadow-sm">
        <div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-sm font-bold text-brand">{application.company.slice(0, 1)}</span><div><h3 className="text-sm font-semibold">{application.company}</h3><p className="mt-0.5 text-xs text-muted">{application.jobTitle}</p></div></div><button onClick={() => remove(application)} aria-label={`Delete ${application.company} application`} className="rounded-lg p-2 text-muted hover:bg-rose-50 hover:text-rose-600"><Trash2 size={15} /></button></div>
        <div className="mt-5 flex items-center justify-between"><StatusBadge status={application.status} /><span className="text-sm font-semibold">{application.matchScore}% match</span></div>
        <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-muted"><span>{application.location}</span><Link to={`/applications/${application.id}`} className="font-semibold text-brand">View details →</Link></div>
      </article>)}{visible.length === 0 ? <p className="col-span-full py-10 text-center text-sm text-muted">No matching applications. Try broadening your filters.</p> : null}</div>}
      <div className="flex items-center justify-between border-t border-line px-5 py-3 text-xs text-muted"><span>Showing {visible.length} of {applications.length}</span><span className="inline-flex items-center gap-1"><Filter size={13} /> Updated as you work</span></div>
    </section>
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 text-sm text-muted"><SlidersHorizontal size={17} className="text-brand" /><span>Use status and company filters to focus on the next best action.</span></div>
  </div>
}

export function ApplicationDetailsPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { applications, updateStatus, updateApplication, deleteApplication } = useApplications()
  const application = applications.find((item) => item.id === id)
  const [editing, setEditing] = useState(false)
  if (!application) return <section className="rounded-2xl border border-line bg-white p-8 text-center"><BriefcaseBusiness className="mx-auto text-brand" /><h2 className="mt-3 text-lg font-semibold">Application not found</h2><p className="mt-1 text-sm text-muted">It may have been removed from your tracker.</p><Link to="/applications" className="mt-4 inline-block text-sm font-semibold text-brand">Back to applications</Link></section>

  const saveEdit = (values: Omit<JobApplication, 'id' | 'lastUpdated' | 'matchScore'> & { matchScore?: number }) => {
    updateApplication({ ...application, ...values })
    setEditing(false)
    toast.success('Application updated')
  }
  const remove = () => {
    if (!window.confirm(`Delete ${application.company} from your applications?`)) return
    deleteApplication(application.id)
    toast.success('Application removed')
    navigate('/applications')
  }

  if (editing) return <section className="mx-auto max-w-4xl rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8"><div className="mb-6"><h2 className="text-xl font-semibold">Edit application</h2><p className="mt-1 text-sm text-muted">Update the details you want to keep on hand.</p></div><ApplicationForm initial={application} onSubmit={saveEdit} onCancel={() => setEditing(false)} submitLabel="Save changes" /></section>

  return <div className="space-y-5">
    <Link to="/applications" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-brand">← Back to applications</Link>
    <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between"><div className="flex gap-4"><span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-soft text-xl font-bold text-brand">{application.company.slice(0, 1)}</span><div><div className="flex flex-wrap items-center gap-2"><h2 className="text-2xl font-semibold tracking-tight">{application.jobTitle}</h2><StatusBadge status={application.status} /></div><p className="mt-1 text-sm font-medium text-muted">{application.company} · {application.location}</p>{application.companyWebsite ? <a className="mt-2 inline-block text-xs font-semibold text-brand hover:underline" href={application.companyWebsite} target="_blank" rel="noreferrer">Company website ↗</a> : null}</div></div>
        <div className="flex gap-2"><button onClick={() => setEditing(true)} className="rounded-xl border border-line px-4 py-2 text-sm font-semibold transition hover:bg-surface">Edit</button><button onClick={remove} className="rounded-xl border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50">Delete</button></div></div>
      <div className="mt-7 grid gap-4 border-t border-line pt-6 sm:grid-cols-3"><div><p className="text-xs text-muted">Applied</p><p className="mt-1 text-sm font-semibold">{new Date(`${application.applicationDate}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p></div><div><p className="text-xs text-muted">Employment type</p><p className="mt-1 text-sm font-semibold">{application.employmentType}</p></div><div><p className="text-xs text-muted">Salary range</p><p className="mt-1 text-sm font-semibold">{application.salaryRange || 'Not specified'}</p></div></div>
    </section>
    <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
      <section className="rounded-2xl border border-line bg-white p-5 sm:p-7"><h3 className="text-base font-semibold">Job description</h3><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-muted">{application.jobDescription}</p><div className="mt-7 border-t border-line pt-5"><h3 className="text-sm font-semibold">Personal notes</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">{application.notes || 'No notes yet. Edit this application to add reminders or interview notes.'}</p></div></section>
      <section className="rounded-2xl border border-line bg-white p-5 sm:p-7"><div className="flex items-center justify-between"><h3 className="text-base font-semibold">Application progress</h3><span className="text-2xl font-semibold text-brand">{application.matchScore}%</span></div><p className="mt-1 text-xs text-muted">Resume match score · demonstration data</p><label className="mt-5 block text-xs font-semibold text-muted" htmlFor="status-update">Update application status</label><select id="status-update" value={application.status} onChange={(event) => { updateStatus(application.id, event.target.value as ApplicationStatus); toast.success('Status updated') }} className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-brand">{statuses.map((item) => <option key={item}>{item}</option>)}</select>
        <div className="mt-7 space-y-5">{statuses.map((stage, index) => { const isCurrent = stage === application.status; const complete = statuses.indexOf(application.status) > index; return <div key={stage} className="flex gap-3"><span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[10px] ${complete || isCurrent ? 'bg-brand text-white' : 'border border-line text-transparent'}`}>{complete ? '✓' : '•'}</span><div><p className={`text-xs font-semibold ${isCurrent ? 'text-brand' : 'text-ink'}`}>{stage}</p><p className="mt-0.5 text-[11px] text-muted">{isCurrent ? `Current status · updated ${application.lastUpdated}` : complete ? 'Completed' : 'Upcoming'}</p></div></div>})}</div>
      </section>
    </div>
  </div>
}

export default ApplicationsPage
