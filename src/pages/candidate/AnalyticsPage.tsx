import { useMemo, useState } from 'react'
import { Activity, ArrowDownRight, ArrowUpRight, BriefcaseBusiness, CalendarDays, Clock3, Target, Trophy } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApplications } from '../../context/ApplicationContext'
import type { ApplicationStatus, JobApplication } from '../../types/application'

type DateRange = '7' | '30' | '90' | 'all'
const statuses: ApplicationStatus[] = ['Applied', 'Under Review', 'Interview', 'Offer', 'Rejected']
const colors: Record<ApplicationStatus, string> = { Applied: '#94a3b8', 'Under Review': '#60a5fa', Interview: '#8177e7', Offer: '#34b887', Rejected: '#fb7185' }
const chartTooltipStyle = { borderRadius: 12, borderColor: '#e8ebf2', fontSize: 12, boxShadow: '0 8px 28px -16px rgba(23,32,51,.35)' }

function midnight(date: Date) {
  const normalized = new Date(date)
  normalized.setHours(0, 0, 0, 0)
  return normalized
}

function dayFromIso(value: string) {
  return new Date(`${value}T12:00:00`)
}

function shortDate(date: Date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function makeTimeline(applications: JobApplication[], range: DateRange, today: Date) {
  const rangeDays = range === '7' ? 7 : range === '30' ? 30 : range === '90' ? 90 : 0
  const earliest = applications.length ? applications.reduce((date, app) => {
    const applied = midnight(dayFromIso(app.applicationDate))
    return applied < date ? applied : date
  }, today) : today
  const start = rangeDays ? new Date(today.getTime() - (rangeDays - 1) * 86400000) : earliest
  const bucketCount = range === '7' ? 7 : range === '30' ? 6 : range === '90' ? 9 : 6
  const totalDays = Math.max(1, Math.ceil((today.getTime() - start.getTime()) / 86400000) + 1)
  const bucketDays = Math.max(1, Math.ceil(totalDays / bucketCount))
  const actualBucketCount = range === 'all' ? Math.ceil(totalDays / bucketDays) : bucketCount
  return Array.from({ length: actualBucketCount }, (_, index) => {
    const bucketStart = new Date(start.getTime() + index * bucketDays * 86400000)
    const bucketEnd = new Date(Math.min(today.getTime() + 86400000, bucketStart.getTime() + bucketDays * 86400000))
    const count = applications.filter((application) => {
      const applied = dayFromIso(application.applicationDate)
      return applied >= bucketStart && applied < bucketEnd
    }).length
    return { date: shortDate(bucketStart), applications: count }
  })
}

function MetricCard({ title, value, detail, icon, color, direction = 'up' }: { title: string; value: string; detail: string; icon: React.ReactNode; color: string; direction?: 'up' | 'down' }) {
  return <article className="rounded-2xl border border-line bg-white p-5 shadow-card"><div className="flex items-center justify-between"><p className="text-xs font-medium text-muted">{title}</p><span className={`grid size-9 place-items-center rounded-xl ${color}`}>{icon}</span></div><p className="mt-5 text-3xl font-semibold tracking-tight">{value}</p><p className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted">{direction === 'up' ? <ArrowUpRight size={13} className="text-emerald-600" /> : <ArrowDownRight size={13} className="text-amber-600" />}{detail}</p></article>
}

export default function AnalyticsPage() {
  const { applications } = useApplications()
  const [range, setRange] = useState<DateRange>('30')
  const [today] = useState(() => midnight(new Date()))
  const filtered = useMemo(() => {
    if (range === 'all') return applications
    const since = new Date(today)
    since.setDate(since.getDate() - Number(range) + 1)
    return applications.filter((application) => dayFromIso(application.applicationDate) >= since)
  }, [applications, range, today])
  const totals = filtered.length
  const interviewCount = filtered.filter((application) => ['Interview', 'Offer'].includes(application.status)).length
  const offerCount = filtered.filter((application) => application.status === 'Offer').length
  const responded = filtered.filter((application) => application.status !== 'Applied')
  const avgResponseDays = responded.length ? Math.round(responded.reduce((sum, application) => sum + Math.max(0, Math.round((dayFromIso(application.lastUpdated).getTime() - dayFromIso(application.applicationDate).getTime()) / 86400000)), 0) / responded.length) : 0
  const statusData = statuses.map((status) => ({ name: status, value: filtered.filter((application) => application.status === status).length }))
  const timeline = useMemo(() => makeTimeline(filtered, range, today), [filtered, range, today])
  const companyData = Object.entries(filtered.reduce<Record<string, number>>((counts, application) => { counts[application.company] = (counts[application.company] ?? 0) + 1; return counts }, {})).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([company, applications]) => ({ company: company.length > 12 ? `${company.slice(0, 11)}…` : company, applications }))
  const funnel = [
    { label: 'Applied', value: totals, color: '#a9a3f2' },
    { label: 'Under review', value: filtered.filter((application) => application.status !== 'Applied').length, color: '#8980e8' },
    { label: 'Interview', value: interviewCount, color: '#6e63dc' },
    { label: 'Offer', value: offerCount, color: '#34b887' },
  ]
  const highest = Math.max(1, ...funnel.map((stage) => stage.value))

  return <div className="space-y-6">
    <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm text-muted">Understand what’s working and where to focus next.</p><p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-muted"><Activity size={13} className="text-brand" /> Based on your tracked applications</p></div><label className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2"><CalendarDays size={15} className="text-muted" /><span className="sr-only">Analytics date range</span><select aria-label="Analytics date range" value={range} onChange={(event) => setRange(event.target.value as DateRange)} className="bg-transparent text-xs font-semibold outline-none"><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="all">All time</option></select></label></section>
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><MetricCard title="Total applications" value={String(totals)} detail="in selected period" icon={<BriefcaseBusiness size={17} />} color="bg-violet-50 text-violet-700" /><MetricCard title="Interview conversion" value={`${totals ? Math.round(interviewCount / totals * 100) : 0}%`} detail={`${interviewCount} reached interview stage`} icon={<Target size={17} />} color="bg-blue-50 text-blue-700" /><MetricCard title="Offer conversion" value={`${totals ? Math.round(offerCount / totals * 100) : 0}%`} detail={`${offerCount} offer${offerCount === 1 ? '' : 's'} received`} icon={<Trophy size={17} />} color="bg-emerald-50 text-emerald-700" /><MetricCard title="Avg. response time" value={responded.length ? `${avgResponseDays} days` : '—'} detail={responded.length ? 'from application to latest update' : 'no responses in this period'} icon={<Clock3 size={17} />} color="bg-amber-50 text-amber-700" direction="down" /></section>
    <section className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
      <article className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6"><div className="flex items-start justify-between"><div><h3 className="text-sm font-semibold">Applications over time</h3><p className="mt-1 text-xs text-muted">Submission activity in the selected period</p></div><span className="rounded-lg bg-brand-soft p-2 text-brand"><Activity size={16} /></span></div><div className="mt-5 h-[260px] w-full">{totals ? <ResponsiveContainer width="100%" height="100%"><LineChart data={timeline} margin={{ top: 10, right: 10, bottom: 0, left: -18 }}><CartesianGrid vertical={false} stroke="#edf0f5" /><XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: '#8a93a5', fontSize: 10 }} interval="preserveStartEnd" /><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: '#8a93a5', fontSize: 10 }} /><Tooltip contentStyle={chartTooltipStyle} /><Line type="monotone" dataKey="applications" name="Applications" stroke="#6559df" strokeWidth={3} dot={{ r: 3.5, fill: '#6559df', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} /></LineChart></ResponsiveContainer> : <ChartEmpty />}</div></article>
      <article className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6"><div><h3 className="text-sm font-semibold">Status distribution</h3><p className="mt-1 text-xs text-muted">Where applications currently stand</p></div><div className="relative mx-auto mt-1 h-[210px] max-w-[240px]">{totals ? <><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={statusData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={88} paddingAngle={3} stroke="none">{statusData.map((item) => <Cell key={item.name} fill={colors[item.name]} />)}</Pie><Tooltip contentStyle={chartTooltipStyle} /></PieChart></ResponsiveContainer><div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-semibold">{totals}</span><span className="text-[10px] text-muted">total</span></div></> : <ChartEmpty />}</div><div className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-line pt-4">{statusData.map((item) => <div key={item.name} className="flex items-center justify-between gap-2 text-[11px]"><span className="flex items-center gap-1.5 text-muted"><span className="size-2 rounded-full" style={{ background: colors[item.name] }} />{item.name}</span><span className="font-semibold">{item.value}</span></div>)}</div></article>
    </section>
    <section className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
      <article className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6"><div><h3 className="text-sm font-semibold">Applications by company</h3><p className="mt-1 text-xs text-muted">Organizations in your selected period</p></div><div className="mt-5 h-[250px]">{companyData.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={companyData} margin={{ top: 8, right: 8, bottom: 5, left: -18 }}><CartesianGrid vertical={false} stroke="#edf0f5" /><XAxis dataKey="company" tickLine={false} axisLine={false} tick={{ fill: '#8a93a5', fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={48} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: '#8a93a5', fontSize: 10 }} /><Tooltip contentStyle={chartTooltipStyle} /><Bar dataKey="applications" name="Applications" fill="#8177e7" radius={[6, 6, 0, 0]} maxBarSize={38} /></BarChart></ResponsiveContainer> : <ChartEmpty />}</div></article>
      <article className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6"><div className="flex items-start justify-between"><div><h3 className="text-sm font-semibold">Interview conversion funnel</h3><p className="mt-1 text-xs text-muted">Progression from application to offer</p></div><span className="rounded-lg bg-emerald-50 p-2 text-emerald-700"><Target size={16} /></span></div><div className="mt-6 space-y-3" aria-label="Interview conversion funnel">{funnel.map((stage, index) => <div key={stage.label} className="grid grid-cols-[85px_1fr_34px] items-center gap-3"><span className="text-[11px] font-medium text-muted">{stage.label}</span><div className="h-8 overflow-hidden rounded-r-lg bg-surface"><div className="flex h-full items-center rounded-r-lg px-3 text-[11px] font-semibold text-white transition-all" style={{ width: `${totals ? Math.max(8, stage.value / highest * 100) : 0}%`, background: stage.color }}>{stage.value ? `${totals ? Math.round(stage.value / totals * 100) : 0}%` : ''}</div></div><span className="text-right text-xs font-semibold">{stage.value}</span>{index < funnel.length - 1 ? <span className="col-start-2 -mt-3 h-0" /> : null}</div>)}</div><p className="mt-5 border-t border-line pt-4 text-[11px] leading-5 text-muted">Stages are inferred from each application’s current status; detailed historical transitions are not yet recorded.</p></article>
    </section>
    <p className="text-[11px] text-muted">Analytics are calculated from your local demonstration application data. Average response time is estimated from application and last-updated dates.</p>
  </div>
}

function ChartEmpty() {
  return <div className="grid h-full min-h-[150px] place-items-center rounded-xl bg-surface/70 p-5 text-center"><p className="text-xs text-muted">No applications in this date range yet.</p></div>
}
