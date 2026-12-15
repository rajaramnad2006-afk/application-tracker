import { useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { BriefcaseBusiness, Camera, CodeXml, Globe2, MapPin, Save, UserRound } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useAuth } from '../../context/AuthContext'
import { profileSchema, type ProfileFormValues } from '../../schemas/profileSchema'
import { getProfile, saveProfile, type ProfileData } from '../../services/profileService'

const fieldClass = 'mt-1.5 block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10'
const imageLimit = 1024 * 1024

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const profile = getProfile(user ?? { id: '', name: 'Candidate', email: '', role: 'candidate' })
  const [avatar, setAvatar] = useState(profile.avatar)
  const fileInput = useRef<HTMLInputElement>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ProfileFormValues>({ resolver: zodResolver(profileSchema), defaultValues: profile })
  const onPhoto = (file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/')) { toast.error('Choose an image file'); return }
    if (file.size > imageLimit) { toast.error('Keep your profile image under 1 MB'); return }
    const reader = new FileReader()
    reader.onload = () => { if (typeof reader.result === 'string') { setAvatar(reader.result); toast.success('Profile photo preview updated') } }
    reader.onerror = () => toast.error('Could not read that image')
    reader.readAsDataURL(file)
  }
  const save = (values: ProfileFormValues) => {
    const next: ProfileData = { ...values, avatar }
    saveProfile(next, user?.id)
    if (user) updateUser({ ...user, name: values.name, email: values.email })
    toast.success('Profile saved', { description: 'Your demo profile is stored in this browser.' })
  }
  const initials = (user?.name ?? 'Candidate').split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()

  return <div className="space-y-6">
    <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-7"><div className="flex flex-col gap-5 sm:flex-row sm:items-center"><div className="relative"><div className="grid size-20 place-items-center overflow-hidden rounded-2xl bg-brand-soft text-xl font-bold text-brand">{avatar ? <img src={avatar} alt="Profile" className="size-full object-cover" /> : initials}</div><button type="button" onClick={() => fileInput.current?.click()} aria-label="Change profile photo" className="absolute -bottom-2 -right-2 grid size-8 place-items-center rounded-full border-2 border-white bg-brand text-white shadow-sm"><Camera size={14} /></button><input ref={fileInput} type="file" accept="image/*" className="sr-only" onChange={(event) => onPhoto(event.target.files?.[0])} /></div><div><p className="text-xs font-semibold uppercase tracking-wider text-brand">Your profile</p><h2 className="mt-1 text-xl font-semibold">Make your experience easy to understand.</h2><p className="mt-1 text-sm text-muted">Keep your contact details and skills ready to share.</p></div></div></section>
    <form onSubmit={handleSubmit(save)} noValidate className="space-y-5">
      <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-7"><h3 className="flex items-center gap-2 text-sm font-semibold"><UserRound size={16} className="text-brand" /> Personal information</h3><div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-semibold">Full name<input {...register('name')} autoComplete="name" className={fieldClass} />{errors.name ? <small className="text-red-600">{errors.name.message}</small> : null}</label>
        <label className="text-xs font-semibold">Email address<input {...register('email')} type="email" autoComplete="email" className={fieldClass} />{errors.email ? <small className="text-red-600">{errors.email.message}</small> : null}</label>
        <label className="text-xs font-semibold">Phone<input {...register('phone')} type="tel" autoComplete="tel" className={fieldClass} placeholder="+1 (555) 000-0000" /></label>
        <label className="text-xs font-semibold">Location<span className="relative block"><MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input {...register('location')} autoComplete="address-level2" className={`${fieldClass} pl-10`} placeholder="City, country" /></span></label>
        <label className="text-xs font-semibold sm:col-span-2">Education<input {...register('education')} className={fieldClass} placeholder="Degree · Institution" /></label>
        <label className="text-xs font-semibold sm:col-span-2">Technical skills<textarea {...register('skills')} rows={3} className={`${fieldClass} resize-y`} placeholder="React, TypeScript, accessibility..." /><small className="mt-1 block font-normal text-muted">Separate skills with commas.</small></label>
      </div></section>
      <section className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-7"><h3 className="text-sm font-semibold">Professional links</h3><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-xs font-semibold">LinkedIn<span className="relative block"><BriefcaseBusiness size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input {...register('linkedin')} type="url" className={`${fieldClass} pl-10`} placeholder="https://linkedin.com/in/you" /></span>{errors.linkedin ? <small className="text-red-600">{errors.linkedin.message}</small> : null}</label><label className="text-xs font-semibold">GitHub<span className="relative block"><CodeXml size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input {...register('github')} type="url" className={`${fieldClass} pl-10`} placeholder="https://github.com/you" /></span>{errors.github ? <small className="text-red-600">{errors.github.message}</small> : null}</label><label className="text-xs font-semibold sm:col-span-2">Portfolio<span className="relative block"><Globe2 size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input {...register('portfolio')} type="url" className={`${fieldClass} pl-10`} placeholder="https://yourportfolio.com" /></span>{errors.portfolio ? <small className="text-red-600">{errors.portfolio.message}</small> : null}</label></div></section>
      <div className="flex justify-end"><button type="submit" disabled={isSubmitting} className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-60"><Save size={16} /> Save profile</button></div>
    </form>
    <p className="text-[11px] text-muted">Demo profile details are stored locally in this browser and are not sent to a server.</p>
  </div>
}
