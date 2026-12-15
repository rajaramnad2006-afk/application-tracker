import { useState, type ReactNode } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Check, Eye, EyeOff, LockKeyhole, Mail, Sparkles } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../../context/AuthContext'
import { getApiErrorMessage } from '../../services/apiClient'
import { forgotPasswordSchema, loginSchema, registerSchema, type ForgotPasswordFormValues, type LoginFormValues, type RegisterFormValues } from '../../schemas/authSchemas'
import type { UserRole } from '../../types/auth'

function AuthFrame({ children, mode }: { children: ReactNode; mode: 'login' | 'register' | 'forgot' }) {
  return (
    <main className="min-h-screen bg-white text-ink lg:grid lg:grid-cols-[minmax(390px,0.92fr)_1.08fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#191b3e] px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="absolute -right-40 -top-32 size-[520px] rounded-full border border-white/10" />
        <div className="absolute -right-12 -top-4 size-[330px] rounded-full border border-white/10" />
        <div className="absolute -bottom-56 -left-36 size-[560px] rounded-full bg-brand/30 blur-3xl" />
        <Brand light />
        <div className="relative z-10 max-w-xl pb-10 xl:pb-16">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-violet-100"><Sparkles size={14} /> A calmer way to find your next role</p>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">Make every application count.</h1>
          <p className="mt-5 max-w-md text-base leading-7 text-indigo-100/75">Bring your applications, resume insights, and next steps together in one thoughtful workspace.</p>
          <div className="mt-12 grid max-w-md grid-cols-3 gap-3">
            {['Stay organized', 'Show your strengths', 'Keep momentum'].map((item) => <div key={item} className="rounded-xl border border-white/10 bg-white/[0.06] p-3 text-xs leading-5 text-white/80">{item}</div>)}
          </div>
        </div>
        <p className="relative z-10 text-xs text-indigo-100/50">Your job search. Smarter, simpler, organized.</p>
      </section>
      <section className="flex min-h-screen flex-col px-5 py-7 sm:px-10 lg:px-12 xl:px-20">
        <div className="lg:hidden"><Brand /></div>
        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-[430px]">
            <div className="mb-8">
              <div className="mb-3 inline-flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand"><LockKeyhole size={20} /></div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">{mode === 'login' ? 'Welcome back' : mode === 'register' ? 'Get started' : 'Account recovery'}</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">{mode === 'login' ? 'Sign in to CareerTrack' : mode === 'register' ? 'Create your account' : 'Reset your password'}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{mode === 'login' ? 'Pick up right where your job search left off.' : mode === 'register' ? 'A more organized job search starts here.' : 'We’ll help you get back into your workspace.'}</p>
            </div>
            {children}
          </div>
        </div>
        <p className="text-center text-xs leading-5 text-muted">Your account and resume data are stored by the CareerTrack backend.</p>
      </section>
    </main>
  )
}

function Brand({ light = false }: { light?: boolean }) {
  return <Link to="/login" className={`relative z-10 inline-flex w-fit items-center gap-3 ${light ? 'text-white' : 'text-ink'}`} aria-label="CareerTrack AI home">
    <span className="grid size-10 place-items-center rounded-xl bg-brand text-white"><BriefcaseBusiness size={19} /></span>
    <span className="text-sm font-bold tracking-[0.12em]">CAREERTRACK <span className={light ? 'text-violet-300' : 'text-brand'}>AI</span></span>
  </Link>
}

function Field({ label, id, error, children, hint }: { label: string; id: string; error?: string; children: ReactNode; hint?: string }) {
  return <div>
    <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">{label}</label>
    {children}
    {error ? <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">{error}</p> : hint ? <p className="mt-1.5 text-xs text-muted">{hint}</p> : null}
  </div>
}

const inputClass = 'block w-full rounded-xl border border-line bg-white px-3.5 py-3 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10'

function TextInput({ icon, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { icon?: ReactNode }) {
  return <div className="relative">
    {icon ? <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span> : null}
    <input className={`${inputClass} ${icon ? 'pl-10' : ''}`} {...props} />
  </div>
}

function PasswordInput({ placeholder = 'Enter your password', autoComplete, ...inputProps }: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const [visible, setVisible] = useState(false)
  return <div className="relative">
    <input className={`${inputClass} pr-11`} {...inputProps} type={visible ? 'text' : 'password'} placeholder={placeholder} autoComplete={autoComplete} />
    <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible((current) => !current)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
      {visible ? <EyeOff size={17} /> : <Eye size={17} />}
    </button>
  </div>
}

function HomeForRole({ role }: { role: UserRole }) {
  return role === 'recruiter' ? '/recruiter/dashboard' : '/dashboard'
}

export function LoginPage() {
  const { user, signIn, signInAs } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: true },
  })
  if (user) return <Navigate to={HomeForRole({ role: user.role })} replace />

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const nextUser = await signIn(values.email, values.password, values.remember)
      toast.success('Welcome back', { description: `Signed in as ${nextUser.role}.` })
      const destination = (location.state as { from?: string } | null)?.from ?? HomeForRole({ role: nextUser.role })
      navigate(destination, { replace: true })
    } catch (error) {
      toast.error('Sign in failed', { description: getApiErrorMessage(error, 'Check your credentials and make sure the backend is running.') })
    }
  }

  const demoSignIn = (role: UserRole) => {
    signInAs(role)
    toast.success(`Demo ${role} account ready`)
    navigate(HomeForRole({ role }), { replace: true })
  }

  return <AuthFrame mode="login">
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Field label="Email address" id="login-email" error={errors.email?.message}>
        <TextInput id="login-email" {...register('email')} type="email" autoComplete="email" placeholder="you@example.com" icon={<Mail size={17} />} />
      </Field>
      <Field label="Password" id="login-password" error={errors.password?.message}>
        <PasswordInput id="login-password" {...register('password')} autoComplete="current-password" />
      </Field>
      <div className="flex items-center justify-between gap-4">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-muted"><input type="checkbox" {...register('remember')} className="size-4 rounded border-line accent-brand" /> Remember me</label>
        <Link to="/forgot-password" className="text-sm font-semibold text-brand hover:text-brand-strong">Forgot password?</Link>
      </div>
      <button type="submit" disabled={isSubmitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-70">Sign in <ArrowRight size={16} /></button>
    </form>
    <div className="my-6 flex items-center gap-3"><span className="h-px flex-1 bg-line" /><span className="text-xs text-muted">OR EXPLORE A DEMO</span><span className="h-px flex-1 bg-line" /></div>
    <div className="grid gap-3 sm:grid-cols-2">
      <button onClick={() => demoSignIn('candidate')} className="rounded-xl border border-line px-3 py-3 text-left transition hover:border-brand/50 hover:bg-brand-soft/40"><span className="block text-sm font-semibold">Candidate demo</span><span className="mt-1 block text-xs text-muted">Sample workspace · no AI analysis</span></button>
      <button onClick={() => demoSignIn('recruiter')} className="rounded-xl border border-line px-3 py-3 text-left transition hover:border-brand/50 hover:bg-brand-soft/40"><span className="block text-sm font-semibold">Recruiter demo</span><span className="mt-1 block text-xs text-muted">Explore sample hiring tools</span></button>
    </div>
    <p className="mt-7 text-center text-sm text-muted">New to CareerTrack? <Link to="/register" className="font-semibold text-brand hover:text-brand-strong">Create an account</Link></p>
  </AuthFrame>
}

export function RegisterPage() {
  const { user, register: createAccount } = useAuth()
  const navigate = useNavigate()
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', role: 'candidate', terms: false },
  })
  const selectedRole = useWatch({ control, name: 'role' })
  if (user) return <Navigate to={HomeForRole({ role: user.role })} replace />

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      const nextUser = await createAccount(values)
      toast.success('Your account is ready', { description: `Welcome to CareerTrack AI, ${nextUser.name}.` })
      navigate(HomeForRole({ role: nextUser.role }), { replace: true })
    } catch (error) {
      toast.error('Account creation failed', { description: getApiErrorMessage(error, 'Check the entered details and make sure the backend is running.') })
    }
  }

  return <AuthFrame mode="register">
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Field label="Full name" id="register-name" error={errors.name?.message}><TextInput id="register-name" {...register('name')} autoComplete="name" placeholder="Alex Morgan" /></Field>
      <Field label="Email address" id="register-email" error={errors.email?.message}><TextInput id="register-email" {...register('email')} type="email" autoComplete="email" placeholder="you@example.com" icon={<Mail size={17} />} /></Field>
      <Field label="Password" id="register-password" error={errors.password?.message} hint="Use at least 8 characters."><PasswordInput id="register-password" {...register('password')} autoComplete="new-password" /></Field>
      <Field label="Confirm password" id="register-confirm-password" error={errors.confirmPassword?.message}><PasswordInput id="register-confirm-password" {...register('confirmPassword')} placeholder="Enter your password again" autoComplete="new-password" /></Field>
      <Field label="I’m here as" id="candidate-role-role" error={errors.role?.message}>
        <div className="grid grid-cols-2 gap-3">
          {(['candidate', 'recruiter'] as const).map((role) => <label key={role} className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-sm capitalize transition ${selectedRole === role ? 'border-brand bg-brand-soft/60 text-brand' : 'border-line hover:border-slate-300'}`}>
            <input id={`${role}-role`} type="radio" value={role} {...register('role')} className="accent-brand" />{role}
          </label>)}
        </div>
      </Field>
      <label className="flex items-start gap-2.5 pt-1 text-xs leading-5 text-muted"><input type="checkbox" {...register('terms')} className="mt-0.5 size-4 shrink-0 rounded border-line accent-brand" /><span>I agree to the terms and privacy policy.</span></label>
      {errors.terms ? <p role="alert" className="-mt-3 text-xs font-medium text-red-600">{errors.terms.message}</p> : null}
      <button type="submit" disabled={isSubmitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-70">Create account <ArrowRight size={16} /></button>
    </form>
    <p className="mt-6 text-center text-sm text-muted">Already have an account? <Link to="/login" className="font-semibold text-brand hover:text-brand-strong">Sign in</Link></p>
  </AuthFrame>
}

export function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ForgotPasswordFormValues>({ resolver: zodResolver(forgotPasswordSchema) })
  const onSubmit = () => {
    setSubmitted(true)
    toast.success('Demo flow complete', { description: 'No email was sent; password recovery is not connected yet.' })
  }
  return <AuthFrame mode="forgot">
    {submitted ? <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
      <div className="mb-3 grid size-9 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Check size={18} /></div>
      <h3 className="text-sm font-semibold">Request received</h3><p className="mt-1 text-sm leading-6 text-muted">This is a frontend demonstration, so no reset email was sent.</p>
      <Link to="/login" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand"><ArrowLeft size={15} /> Return to sign in</Link>
    </div> : <>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Field label="Email address" id="forgot-email" error={errors.email?.message}><TextInput id="forgot-email" {...register('email')} type="email" autoComplete="email" placeholder="you@example.com" icon={<Mail size={17} />} /></Field>
        <button type="submit" disabled={isSubmitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-70">Continue <ArrowRight size={16} /></button>
      </form>
      <Link to="/login" className="mt-7 flex items-center justify-center gap-2 text-sm font-semibold text-muted hover:text-brand"><ArrowLeft size={15} /> Back to sign in</Link>
    </>}
  </AuthFrame>
}
