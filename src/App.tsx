import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import { ForgotPasswordPage, LoginPage, RegisterPage } from './pages/auth/AuthPages'

const DashboardPage = lazy(() => import('./pages/candidate/DashboardPage'))
const ApplicationsPage = lazy(() => import('./pages/candidate/ApplicationsPage').then((module) => ({ default: module.ApplicationsPage })))
const ApplicationDetailsPage = lazy(() => import('./pages/candidate/ApplicationsPage').then((module) => ({ default: module.ApplicationDetailsPage })))
const NewApplicationPage = lazy(() => import('./pages/candidate/ApplicationFormPage'))
const ResumePage = lazy(() => import('./pages/candidate/ResumePage'))
const ResumeAnalyzerPage = lazy(() => import('./pages/candidate/ResumeAnalyzerPage'))
const AnalyticsPage = lazy(() => import('./pages/candidate/AnalyticsPage'))
const RemindersPage = lazy(() => import('./pages/candidate/RemindersPage'))
const RecruiterDashboardPage = lazy(() => import('./pages/recruiter/RecruiterDashboardPage'))
const JobsPage = lazy(() => import('./pages/recruiter/JobsPage'))
const NewJobPage = lazy(() => import('./pages/recruiter/JobFormPage'))
const CandidatesPage = lazy(() => import('./pages/recruiter/CandidatesPage'))
const CandidateDetailsPage = lazy(() => import('./pages/recruiter/CandidatesPage').then((module) => ({ default: module.CandidateDetailsPage })))
const ProfilePage = lazy(() => import('./pages/candidate/ProfilePage'))
const SettingsPage = lazy(() => import('./pages/candidate/SettingsPage'))

function LoadingPage() {
  return <div className="grid min-h-64 place-items-center rounded-2xl border border-line bg-white text-sm text-muted">Loading your workspace…</div>
}

export default function App() {
  return <Routes>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route element={<ProtectedRoute role="candidate" />}>
      <Route element={<AppShell role="candidate" />}>
        <Route path="/dashboard" element={<Suspense fallback={<LoadingPage />}><DashboardPage /></Suspense>} />
        <Route path="/applications" element={<Suspense fallback={<LoadingPage />}><ApplicationsPage /></Suspense>} />
        <Route path="/applications/new" element={<Suspense fallback={<LoadingPage />}><NewApplicationPage /></Suspense>} />
        <Route path="/applications/:id" element={<Suspense fallback={<LoadingPage />}><ApplicationDetailsPage /></Suspense>} />
        <Route path="/resume" element={<Suspense fallback={<LoadingPage />}><ResumePage /></Suspense>} />
        <Route path="/resume/analyzer" element={<Suspense fallback={<LoadingPage />}><ResumeAnalyzerPage /></Suspense>} />
        <Route path="/analytics" element={<Suspense fallback={<LoadingPage />}><AnalyticsPage /></Suspense>} />
        <Route path="/reminders" element={<Suspense fallback={<LoadingPage />}><RemindersPage /></Suspense>} />
        <Route path="/profile" element={<Suspense fallback={<LoadingPage />}><ProfilePage /></Suspense>} />
        <Route path="/settings" element={<Suspense fallback={<LoadingPage />}><SettingsPage /></Suspense>} />
      </Route>
    </Route>
    <Route element={<ProtectedRoute role="recruiter" />}>
      <Route element={<AppShell role="recruiter" />}>
        <Route path="/recruiter/dashboard" element={<Suspense fallback={<LoadingPage />}><RecruiterDashboardPage /></Suspense>} />
        <Route path="/recruiter/jobs" element={<Suspense fallback={<LoadingPage />}><JobsPage /></Suspense>} />
        <Route path="/recruiter/jobs/new" element={<Suspense fallback={<LoadingPage />}><NewJobPage /></Suspense>} />
        <Route path="/recruiter/candidates" element={<Suspense fallback={<LoadingPage />}><CandidatesPage /></Suspense>} />
        <Route path="/recruiter/candidates/:id" element={<Suspense fallback={<LoadingPage />}><CandidateDetailsPage /></Suspense>} />
        <Route path="/recruiter/settings" element={<Suspense fallback={<LoadingPage />}><SettingsPage /></Suspense>} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
}
