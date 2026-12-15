import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Bell, BriefcaseBusiness, ChartNoAxesColumnIncreasing, ChevronDown, FileText, LayoutDashboard, LogOut, Menu, Search, Settings, Sparkles, UserRound, Users, X } from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../../context/AuthContext'
import { getPreferences } from '../../services/settingsService'
import type { UserRole } from '../../types/auth'

const candidateLinks = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My applications', to: '/applications', icon: BriefcaseBusiness },
  { label: 'Resume analyzer', to: '/resume/analyzer', icon: Sparkles },
  { label: 'My resume', to: '/resume', icon: FileText },
  { label: 'Analytics', to: '/analytics', icon: ChartNoAxesColumnIncreasing },
  { label: 'Reminders', to: '/reminders', icon: Bell },
  { label: 'Profile', to: '/profile', icon: UserRound },
  { label: 'Settings', to: '/settings', icon: Settings },
]
const recruiterLinks = [
  { label: 'Dashboard', to: '/recruiter/dashboard', icon: LayoutDashboard },
  { label: 'My jobs', to: '/recruiter/jobs', icon: BriefcaseBusiness },
  { label: 'Post a job', to: '/recruiter/jobs/new', icon: FileText },
  { label: 'Candidates', to: '/recruiter/candidates', icon: Users },
  { label: 'Settings', to: '/recruiter/settings', icon: Settings },
]

function Sidebar({ role, onNavigate, onSignOut }: { role: UserRole; onNavigate: () => void; onSignOut: () => void }) {
  const links = role === 'recruiter' ? recruiterLinks : candidateLinks
  return <div className="flex h-full flex-col overflow-y-auto bg-white px-4 pb-5 pt-6">
    <NavLink to={role === 'recruiter' ? '/recruiter/dashboard' : '/dashboard'} onClick={onNavigate} className="mb-9 flex items-center gap-3 px-2">
      <span className="grid size-9 place-items-center rounded-xl bg-brand text-white"><BriefcaseBusiness size={18} /></span>
      <span className="text-xs font-bold tracking-[0.12em]">CAREERTRACK <span className="text-brand">AI</span></span>
    </NavLink>
    <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">{role === 'recruiter' ? 'Hiring workspace' : 'Job search'}</p>
    <nav aria-label={`${role} navigation`} className="space-y-1">
      {links.map(({ label, to, icon: Icon }) => <NavLink key={to} to={to} end={to === '/dashboard' || to === '/recruiter/dashboard' || to === '/resume' || to === '/resume/analyzer'} onClick={onNavigate} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-brand-soft text-brand' : 'text-slate-600 hover:bg-surface hover:text-ink'}`}>
        <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
      </NavLink>)}
    </nav>
    <div className="mt-auto rounded-2xl bg-[#f6f5ff] p-4">
      <div className="mb-2 grid size-8 place-items-center rounded-lg bg-white text-brand shadow-sm"><Sparkles size={16} /></div>
      <p className="text-xs font-semibold">A smarter search starts here</p>
      <p className="mt-1 text-[11px] leading-4 text-muted">Your workspace is ready to grow with you.</p>
    </div>
    <button onClick={onSignOut} className="mt-3 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500 transition hover:bg-red-50 hover:text-red-600"><LogOut size={17} /> Sign out</button>
  </div>
}

function PageHeading({ pathname }: { pathname: string }) {
  const knownRoutes = [
    ['/applications/new', 'Add application'], ['/applications', 'My applications'], ['/resume/analyzer', 'Resume analyzer'], ['/resume', 'My resume'], ['/analytics', 'Analytics'], ['/reminders', 'Reminders'], ['/profile', 'Profile'], ['/settings', 'Settings'], ['/recruiter/settings', 'Settings'], ['/recruiter/jobs/new', 'Post a job'], ['/recruiter/jobs', 'My jobs'], ['/recruiter/candidates', 'Candidates'], ['/recruiter/dashboard', 'Dashboard'], ['/dashboard', 'Overview'],
  ]
  const title = knownRoutes.find(([path]) => pathname === path || pathname.startsWith(`${path}/`))?.[1] ?? 'Workspace'
  return <>{title}</>
}

export function AppShell({ role }: { role?: UserRole }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const activeRole = role ?? user?.role ?? 'candidate'
  const displayName = user?.name ?? (activeRole === 'candidate' ? 'Candidate' : 'Recruiter')
  useEffect(() => { document.documentElement.dataset.theme = getPreferences(user?.id).theme }, [user?.id])
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])
  const runSearch = (event: FormEvent) => {
    event.preventDefault()
    const query = search.trim().toLowerCase()
    if (!query) return
    if (activeRole === 'recruiter') {
      if (query.includes('candidate')) navigate('/recruiter/candidates')
      else if (query.includes('job') || query.includes('open')) navigate('/recruiter/jobs')
      else if (query.includes('post') || query.includes('create')) navigate('/recruiter/jobs/new')
      else if (query.includes('setting')) navigate('/recruiter/settings')
      else navigate('/recruiter/dashboard')
    } else {
      if (query.includes('application') || query.includes('job')) navigate('/applications')
      else if (query.includes('analy') || query.includes('resume')) navigate(query.includes('resume') && query.includes('list') ? '/resume' : '/resume/analyzer')
      else if (query.includes('reminder') || query.includes('follow')) navigate('/reminders')
      else if (query.includes('analytic') || query.includes('report')) navigate('/analytics')
      else if (query.includes('profile')) navigate('/profile')
      else if (query.includes('setting')) navigate('/settings')
      else navigate('/dashboard')
    }
  }
  const onSignOut = () => {
    signOut()
    toast.success('Signed out')
    navigate('/login', { replace: true })
  }

  return <div className="min-h-screen bg-canvas text-ink">
    {menuOpen ? <button aria-label="Close navigation" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-40 bg-slate-950/30 md:hidden" /> : null}
    <aside className={`fixed inset-y-0 left-0 z-50 w-[252px] border-r border-line transition-transform md:translate-x-0 ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <Sidebar role={activeRole} onNavigate={() => setMenuOpen(false)} onSignOut={onSignOut} />
      <button onClick={() => setMenuOpen(false)} aria-label="Close navigation" className="absolute right-3 top-5 rounded-lg p-2 text-muted md:hidden"><X size={18} /></button>
    </aside>
    <div className="md:pl-[252px]">
      <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-line bg-white/95 px-4 backdrop-blur sm:px-7">
        <div className="flex min-w-0 items-center gap-3">
          <button onClick={() => setMenuOpen(true)} aria-label="Open navigation" className="rounded-lg p-2 text-slate-600 hover:bg-surface md:hidden"><Menu size={20} /></button>
          <form onSubmit={runSearch} className="hidden h-10 w-[min(320px,32vw)] items-center gap-2 rounded-xl border border-line bg-white px-3 text-muted sm:flex"><Search size={16} /><input ref={searchRef} value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search workspace" placeholder="Search anything..." className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400" /><kbd className="whitespace-nowrap rounded-md border border-line px-1.5 py-0.5 text-[10px]">⌘ K</kbd></form>
          <h1 className="truncate text-sm font-semibold sm:hidden"><PageHeading pathname={location.pathname} /></h1>
        </div>
        <div className="flex items-center gap-3 sm:gap-5">
          <button aria-label="Notifications" onClick={() => toast('You’re all caught up')} className="relative rounded-xl p-2 text-slate-500 hover:bg-surface"><Bell size={18} /><span className="absolute right-2 top-2 size-1.5 rounded-full bg-brand" /></button>
          <span className="hidden h-8 w-px bg-line sm:block" />
          <button className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-1.5 transition hover:bg-surface" onClick={() => navigate(activeRole === 'candidate' ? '/profile' : '/recruiter/settings')}>
            <span className="grid size-9 place-items-center rounded-full bg-[#ecebff] text-xs font-bold text-brand">{displayName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span>
            <span className="hidden text-left sm:block"><span className="block max-w-32 truncate text-xs font-semibold">{displayName}</span><span className="mt-0.5 block text-[10px] capitalize text-muted">{activeRole}</span></span>
            <ChevronDown size={14} className="hidden text-muted sm:block" />
          </button>
        </div>
      </header>
      <main className="min-h-[calc(100vh-72px)] px-4 py-7 sm:px-7 sm:py-9 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 hidden items-center justify-between sm:flex"><div><p className="text-xs text-muted">{activeRole === 'candidate' ? 'Candidate workspace' : 'Recruiter workspace'}</p><h2 className="mt-1 text-2xl font-semibold tracking-tight"><PageHeading pathname={location.pathname} /></h2></div></div>
          <Outlet />
        </div>
      </main>
    </div>
  </div>
}
