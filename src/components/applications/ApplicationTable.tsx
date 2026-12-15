import { ArrowUpRight, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { JobApplication } from '../../types/application'

const badgeStyle: Record<JobApplication['status'], string> = {
  Applied: 'bg-slate-100 text-slate-600',
  'Under Review': 'bg-blue-50 text-blue-700',
  Interview: 'bg-violet-50 text-violet-700',
  Offer: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-rose-50 text-rose-700',
}

export function StatusBadge({ status }: { status: JobApplication['status'] }) {
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${badgeStyle[status]}`}><span className="size-1.5 rounded-full bg-current" />{status}</span>
}

function CompanyMark({ name }: { name: string }) {
  const colors = ['bg-violet-100 text-violet-700', 'bg-sky-100 text-sky-700', 'bg-amber-100 text-amber-700', 'bg-emerald-100 text-emerald-700']
  const color = colors[(name.charCodeAt(0) + name.length) % colors.length]
  return <span className={`grid size-9 shrink-0 place-items-center rounded-xl text-xs font-bold ${color}`}>{name.slice(0, 1).toUpperCase()}</span>
}

export function ApplicationTable({ applications, compact = false, onDelete }: { applications: JobApplication[]; compact?: boolean; onDelete?: (application: JobApplication) => void }) {
  return <div className="overflow-x-auto">
    <table className="w-full min-w-[700px] border-collapse text-left">
      <thead><tr className="border-b border-line text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        <th className="px-5 py-3">Company / position</th><th className="px-4 py-3">Applied</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Match</th><th className="px-4 py-3">{compact ? ' ' : 'Updated'}</th><th className="px-4 py-3"><span className="sr-only">Actions</span></th>
      </tr></thead>
      <tbody className="divide-y divide-line">
        {applications.map((application) => <tr key={application.id} className="group transition hover:bg-surface/70">
          <td className="px-5 py-3.5"><div className="flex items-center gap-3"><CompanyMark name={application.company} /><div className="min-w-0"><Link to={`/applications/${application.id}`} className="block max-w-44 truncate text-sm font-semibold text-ink hover:text-brand">{application.company}</Link><span className="mt-0.5 block max-w-52 truncate text-xs text-muted">{application.jobTitle}</span></div></div></td>
          <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted">{new Date(`${application.applicationDate}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
          <td className="px-4 py-3.5"><StatusBadge status={application.status} /></td>
          <td className="px-4 py-3.5"><span className="text-sm font-semibold">{application.matchScore}%</span><div className="mt-1 h-1 w-14 rounded-full bg-line"><div className="h-full rounded-full bg-brand" style={{ width: `${application.matchScore}%` }} /></div></td>
          <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted">{compact ? <span className="text-slate-400">—</span> : new Date(`${application.lastUpdated}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
          <td className="px-4 py-3.5"><div className="flex items-center justify-end gap-1"><Link to={`/applications/${application.id}`} aria-label={`View ${application.company} application`} className="inline-flex rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-brand"><ArrowUpRight size={16} /></Link>{onDelete ? <button onClick={() => onDelete(application)} aria-label={`Delete ${application.company} application`} className="inline-flex rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"><Trash2 size={15} /></button> : null}</div></td>
        </tr>)}
        {!applications.length ? <tr><td colSpan={6} className="px-5 py-12 text-center"><p className="text-sm font-medium">No applications to show</p><p className="mt-1 text-xs text-muted">Try adjusting the filters or add your first application.</p></td></tr> : null}
      </tbody>
    </table>
  </div>
}
