import { useState } from 'react'
import { ArrowRight, BellRing, BriefcaseBusiness, CircleX, FileText, Sparkles, Trophy } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Link } from 'react-router-dom'
import { ApplicationTable } from '../../components/applications/ApplicationTable'
import { useApplications } from '../../context/ApplicationContext'
import { useAuth } from '../../context/AuthContext'
import { useReminders } from '../../context/ReminderContext'
import type { ApplicationStatus } from '../../types/application'

const statuses: ApplicationStatus[] = ['Applied', 'Under Review', 'Interview', 'Offer', 'Rejected']
const chartColors: Record<ApplicationStatus, string> = { Applied: '#94a3b8', 'Under Review': '#60a5fa', Interview: '#8177e7', Offer: '#34b887', Rejected: '#fb7185' }

function StatCard({ label, value, icon, tone }: { label: string; value: number; icon: React.ReactNode; tone: string }) {
  return <article className="rounded-2xl border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lg">
    <div className="flex items-center justify-between"><p className="text-xs font-medium text-muted">{label}</p><span className={`grid size-9 place-items-center rounded-xl ${tone}`}>{icon}</span></div>
    <p className="mt-5 text-3xl font-semibold tracking-tight">{value}</p>
  </article>
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { applications } = useApplications()
  const { reminders } = useReminders()
  const firstName = user?.name.split(' ')[0] ?? 'there'
  const [hour] = useState(() => new Date().getHours())
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const interviews = applications.filter((application) => application.status === 'Interview').length
  const offers = applications.filter((application) => application.status === 'Offer').length
  const rejected = applications.filter((application) => application.status === 'Rejected').length
  const statusData = statuses.map((status) => ({ name: status, value: applications.filter((application) => application.status === status).length }))
  const recent = [...applications].sort((a, b) => b.applicationDate.localeCompare(a.applicationDate)).slice(0, 5)
  const appById = new Map(applications.map((application) => [application.id, application]))
  const upcoming = reminders.filter((reminder) => !reminder.completed && appById.has(reminder.applicationId)).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)).slice(0, 2)

  return <div className="space-y-6">
    <section className="relative overflow-hidden rounded-2xl bg-[#1b1c42] px-6 py-6 text-white shadow-card sm:px-8 sm:py-7">
      <div className="absolute -right-8 -top-28 size-72 rounded-full border border-white/10" /><div className="absolute -right-1 -top-20 size-52 rounded-full border border-white/10" />
      <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="text-sm text-violet-200">{greeting}, {firstName}!</p><h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">A little progress adds up.</h2><p className="mt-2 max-w-lg text-sm leading-6 text-indigo-100/75">Here’s an overview of your job search progress. Keep your momentum going.</p></div>
        <Link to="/applications/new" className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#29275d] transition hover:bg-violet-50">Add an application <ArrowRight size={16} /></Link>
      </div>
    </section>

    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Total applications" value={applications.length} icon={<BriefcaseBusiness size={17} />} tone="bg-violet-50 text-violet-700" />
      <StatCard label="Interviews" value={interviews} icon={<BellRing size={17} />} tone="bg-blue-50 text-blue-700" />
      <StatCard label="Offers" value={offers} icon={<Trophy size={17} />} tone="bg-emerald-50 text-emerald-700" />
      <StatCard label="Rejections" value={rejected} icon={<CircleX size={17} />} tone="bg-rose-50 text-rose-600" />
    </section>

    <section className="grid gap-5 xl:grid-cols-[1.45fr_0.85fr]">
      <article className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
        <div className="flex items-center justify-between px-5 pb-4 pt-5 sm:px-6"><div><h3 className="text-sm font-semibold">Recent applications</h3><p className="mt-1 text-xs text-muted">A quick look at your latest activity</p></div><Link to="/applications" className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">View all <ArrowRight size={13} /></Link></div>
        <ApplicationTable applications={recent} compact />
      </article>
      <article className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <div className="flex items-center justify-between"><div><h3 className="text-sm font-semibold">Application status</h3><p className="mt-1 text-xs text-muted">Your pipeline at a glance</p></div><span className="rounded-lg bg-surface p-2 text-muted"><BriefcaseBusiness size={16} /></span></div>
        <div className="relative mx-auto mt-2 h-48 w-full max-w-[220px]">
          <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={statusData} dataKey="value" nameKey="name" innerRadius={59} outerRadius={83} paddingAngle={3} stroke="none">{statusData.map((entry) => <Cell key={entry.name} fill={chartColors[entry.name]} />)}</Pie><Tooltip formatter={(value, name) => [value, name]} contentStyle={{ borderRadius: 12, borderColor: '#e8ebf2', fontSize: 12 }} /></PieChart></ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-semibold">{applications.length}</span><span className="text-[10px] text-muted">applications</span></div>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-line pt-4">{statusData.map(({ name, value }) => <div key={name} className="flex items-center justify-between gap-2 text-xs"><span className="flex items-center gap-2 text-muted"><span className="size-2 rounded-full" style={{ backgroundColor: chartColors[name] }} />{name}</span><span className="font-semibold text-ink">{value}</span></div>)}</div>
      </article>
    </section>

    <section className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <article className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <div className="flex items-center justify-between"><div><h3 className="text-sm font-semibold">Upcoming reminders</h3><p className="mt-1 text-xs text-muted">Small steps, right on time</p></div><Link to="/reminders" aria-label="View reminders" className="rounded-lg p-2 text-muted hover:bg-surface hover:text-brand"><ArrowRight size={16} /></Link></div>
        <div className="mt-5 space-y-3">{upcoming.length ? upcoming.map((reminder) => { const application = appById.get(reminder.applicationId); const due = new Date(`${reminder.date}T${reminder.time}:00`); return <Link to={application ? `/applications/${application.id}` : '/reminders'} key={reminder.id} className="flex items-start gap-3 rounded-xl border border-line p-3 transition hover:border-brand/30 hover:bg-brand-soft/20"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600"><BellRing size={16} /></span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold">{application?.company ?? 'Application'} · {reminder.title}</span><span className="mt-1 block truncate text-[11px] text-muted">{reminder.description}</span></span><span className="shrink-0 text-right text-[10px] font-medium text-slate-500">{due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}<span className="block mt-0.5">{due.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span></span></Link>}) : <p className="rounded-xl bg-surface p-4 text-xs text-muted">You’re all caught up. <Link to="/reminders" className="font-semibold text-brand">Add a reminder</Link></p>}</div>
      </article>
      <article className="relative overflow-hidden rounded-2xl border border-[#e7e5ff] bg-[#faf9ff] p-5 shadow-card sm:p-6">
        <div className="absolute -right-8 -top-8 size-36 rounded-full bg-violet-100/70 blur-2xl" />
        <div className="relative"><div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-brand shadow-sm"><Sparkles size={14} /> Resume insights</div>
          <div className="mt-5 flex items-center gap-4"><div className="grid size-[68px] shrink-0 place-items-center rounded-2xl border border-violet-100 bg-white text-brand"><FileText size={24} /></div><div><p className="text-sm font-semibold">Your resume workspace</p><p className="mt-1 text-xs leading-5 text-muted">Resume scores and skills will appear after a real analysis of your own file.</p></div></div>
          <Link to="/resume" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline">Manage your resume <ArrowRight size={14} /></Link>
        </div>
      </article>
    </section>
  </div>
}
