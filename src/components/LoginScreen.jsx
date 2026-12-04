import { useState } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, Eye, EyeOff, ShieldCheck, Stethoscope, UsersRound, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CareFlowMark } from './CareFlowMark'

const accountTypes = [
  { id: 'patient', label: 'Patient', icon: UserRound, detail: 'Book and manage visits' },
  { id: 'doctor', label: 'Doctor', icon: Stethoscope, detail: 'Manage your schedule' },
  { id: 'receptionist', label: 'Receptionist', icon: UsersRound, detail: 'Coordinate clinic visits' },
]

const doctorAccounts = [
  { id: 'sarah-mitchell', name: 'Dr. Sarah Mitchell', email: 'sarah.mitchell@careflow.com' },
  { id: 'james-wilson', name: 'Dr. James Wilson', email: 'james.wilson@careflow.com' },
  { id: 'emily-chen', name: 'Dr. Emily Chen', email: 'emily.chen@careflow.com' },
  { id: 'daniel-hayes', name: 'Dr. Daniel Hayes', email: 'daniel.hayes@careflow.com' },
]

export function LoginScreen({ onLogin, busy, error, onBack, onSignupChange, initialSignup = false, demoMode = false }) {
  const [role, setRole] = useState('patient')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [createAccount, setCreateAccount] = useState(initialSignup)
  const [doctorId, setDoctorId] = useState(doctorAccounts[0].id)

  const chooseRole = (nextRole) => {
    setRole(nextRole)
    if (nextRole !== 'patient') setCreateAccount(false)
    if (nextRole === 'doctor') {
      const selectedDoctor = doctorAccounts.find((doctor) => doctor.id === doctorId) || doctorAccounts[0]
      setEmail(selectedDoctor.email)
    }
  }

  const submit = (event) => {
    event.preventDefault()
    const selectedDoctor = doctorAccounts.find((doctor) => doctor.id === doctorId)
    onLogin({
      role,
      name,
      email: role === 'doctor' ? selectedDoctor.email.trim() : email.trim(),
      password,
      doctorId: role === 'doctor' ? selectedDoctor.id : null,
      createAccount: createAccount && role === 'patient',
    })
  }

  return (
    <main className="min-h-screen bg-[#f2f6f3] text-[#1b3326] lg:grid lg:grid-cols-[minmax(460px,0.9fr)_1.1fr]">
      <section className="flex min-h-screen items-center justify-center px-5 py-8 sm:px-10 lg:px-14 xl:px-20">
        <div className="w-full max-w-[460px]">
          <button type="button" onClick={onBack} className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#61766a] transition hover:text-[#216a48]">
            <ArrowLeft size={16} /> Back to home
          </button>

          <div className="mb-9 flex items-center gap-3">
            <CareFlowMark className="h-12 w-12 rounded-2xl shadow-sm" />
            <div>
              <p className="text-xl font-bold tracking-tight text-[#183b2b]">CareFlow</p>
              <p className="text-xs text-[#78877e]">Clinic appointments, made clear</p>
            </div>
          </div>

          <div className="mb-7">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#dce9df] bg-white px-3 py-1.5 text-xs font-semibold text-[#477456]">
              <ShieldCheck size={14} /> Secure clinic access
            </div>
            <h1 className="text-3xl font-bold tracking-[-0.045em] text-[#17271f] sm:text-[40px]">
              {createAccount ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="mt-2 max-w-md text-sm leading-6 text-[#6e7d73]">
              {createAccount ? 'Create a patient account to request appointments and keep your visits organized.' : 'Sign in to open your CareFlow workspace and continue where you left off.'}
            </p>
          </div>

          {demoMode && (
            <p role="status" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-5 text-amber-900">
              Demo mode is active because Firebase is not configured. Patient demo data stays in this browser; doctor and receptionist sign-in require Firebase.
            </p>
          )}

          {!createAccount && (
            <div className="mb-5 grid grid-cols-3 gap-2 rounded-2xl border border-[#e1e9e3] bg-white p-1.5" role="group" aria-label="Choose account type">
              {accountTypes.map(({ id, label, icon: Icon }) => (
                <button key={id} type="button" aria-pressed={role === id} onClick={() => chooseRole(id)} className={`flex min-h-[66px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-semibold transition ${role === id ? 'bg-[#eaf4ed] text-[#216a48] shadow-sm ring-1 ring-[#d5e8da]' : 'text-[#77867c] hover:bg-[#f7faf7] hover:text-[#344a3c]'}`}>
                  <Icon size={18} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}

          <p className="mb-5 flex items-start gap-2 rounded-xl border border-[#e1eae3] bg-white/80 px-3.5 py-3 text-xs leading-5 text-[#63766a]">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#39835a]" />
            {role === 'patient' ? 'Patients can create an account here. Use the same email each time you sign in.' : 'Doctor and receptionist accounts are pre-provisioned by the clinic administrator. Select your assigned role and sign in with the clinic-issued email and password.'}
          </p>

          <form onSubmit={submit} className="space-y-4">
            {createAccount && role === 'patient' && (
              <label className="block text-sm font-semibold text-[#334139]">
                Full name
                <Input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1.5 h-12 rounded-xl border-[#dce5de] bg-white px-4" placeholder="Enter your full name" autoComplete="name" />
              </label>
            )}
            {role === 'doctor' && (
              <label className="block text-sm font-semibold text-[#334139]">
                Select doctor
                <select
                  value={doctorId}
                  onChange={(event) => {
                    const selectedDoctor = doctorAccounts.find((doctor) => doctor.id === event.target.value)
                    setDoctorId(selectedDoctor.id)
                    setEmail(selectedDoctor.email)
                  }}
                  className="mt-1.5 h-12 w-full rounded-xl border border-[#dce5de] bg-white px-4 text-[#334139] outline-none transition focus:border-[#39835a] focus:ring-2 focus:ring-[#39835a]/15"
                >
                  {doctorAccounts.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>{doctor.name}</option>
                  ))}
                </select>
              </label>
            )}
            <label className="block text-sm font-semibold text-[#334139]">
              Email address
              <Input
                required
                type="email"
                value={role === 'doctor' ? (doctorAccounts.find((doctor) => doctor.id === doctorId)?.email || '') : email}
                onChange={(event) => setEmail(event.target.value)}
                readOnly={role === 'doctor'}
                className={`mt-1.5 h-12 rounded-xl border-[#dce5de] px-4 ${role === 'doctor' ? 'bg-[#edf3ef] text-[#5d7065]' : 'bg-white'}`}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </label>
            <label className="block text-sm font-semibold text-[#334139]">
              Password
              <span className="relative mt-1.5 block">
                <Input required minLength={6} type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 rounded-xl border-[#dce5de] bg-white px-4 pr-12" placeholder="Enter your password" autoComplete={createAccount ? 'new-password' : 'current-password'} />
                <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-3 grid place-items-center text-[#829087] hover:text-[#315b43]">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>

            {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm leading-5 text-rose-800">{error}</p>}

            <Button type="submit" disabled={busy} className="h-12 w-full rounded-xl bg-[#246b4a] text-sm font-bold text-white shadow-lg shadow-[#246b4a]/15 transition hover:bg-[#195739]">
              {busy ? 'Please wait…' : createAccount ? 'Create patient account' : 'Sign in to CareFlow'}
              {!busy && <ArrowRight className="ml-2" size={16} />}
            </Button>
          </form>

          {role === 'patient' ? (
            <p className="mt-6 text-center text-sm text-[#77847c]">
              {createAccount ? 'Already have an account?' : 'New to CareFlow?'}{' '}
              <button type="button" onClick={() => { const nextValue = !createAccount; setCreateAccount(nextValue); setName(''); onSignupChange?.(nextValue) }} className="font-bold text-[#216a48] hover:underline">
                {createAccount ? 'Sign in' : 'Create patient account'}
              </button>
            </p>
          ) : (
            <p className="mt-6 text-center text-xs leading-5 text-[#87938b]">Need a staff account? Contact your clinic administrator.</p>
          )}

          <p className="mt-8 text-center text-[11px] text-[#9aa69e]">Protected access · Patient, doctor and reception workspaces</p>
        </div>
      </section>

      <aside className="relative hidden min-h-screen overflow-hidden bg-[#16452f] lg:block">
        <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1800&q=90" alt="Doctor speaking with a patient in a clinic" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#123c2a]/65 via-[#123c2a]/30 to-[#123c2a]/90" />
        <div className="absolute left-10 top-10 flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md xl:left-14 xl:top-14">
          <CalendarDays size={15} /> One connected clinic experience
        </div>
        <div className="absolute inset-x-0 bottom-0 p-10 xl:p-16">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-white/10 text-white backdrop-blur-md"><ShieldCheck size={23} /></div>
          <h2 className="max-w-xl text-4xl font-semibold leading-[1.12] tracking-[-0.04em] text-white xl:text-5xl">Better care starts with a clearer connection.</h2>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/85">Find the right specialist, request a convenient visit, and stay informed as your clinic confirms the appointment.</p>
          <div className="mt-8 flex flex-wrap gap-3 text-xs font-semibold text-white/90">
            <span className="rounded-full border border-white/25 bg-white/10 px-3 py-2">15-minute appointments</span>
            <span className="rounded-full border border-white/25 bg-white/10 px-3 py-2">Role-based access</span>
            <span className="rounded-full border border-white/25 bg-white/10 px-3 py-2">Secure sign in</span>
          </div>
        </div>
      </aside>
    </main>
  )
}
