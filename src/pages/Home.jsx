import { useState } from 'react'
import {
  ArrowRight, CalendarCheck, CheckCircle2, Clock3, Menu, ShieldCheck,
  Stethoscope, UserRound, Users, X,
} from 'lucide-react'
import { CareFlowMark } from '../components/CareFlowMark'

const currentYear = new Date().getFullYear()

const services = [
  { icon: Stethoscope, title: 'Find a specialist', text: 'Explore doctor profiles, specialties and clinic information before choosing who to visit.' },
  { icon: CalendarCheck, title: 'Request an appointment', text: 'Choose an available 15-minute slot and track whether your request is pending, confirmed or cancelled.' },
  { icon: ShieldCheck, title: 'Keep care organized', text: 'Patients, doctors and reception teams get role-based tools for the tasks they need.' },
]

const steps = [
  { number: '01', title: 'Create your patient account', text: 'Sign up with your email address and complete your basic profile.' },
  { number: '02', title: 'Choose a doctor and time', text: 'Review doctor profiles and select an available appointment slot.' },
  { number: '03', title: 'Track your request', text: 'Check your dashboard for the latest appointment status and details.' },
]

const roles = [
  { icon: UserRound, title: 'For patients', text: 'Find doctors, request appointments and keep track of upcoming visits.' },
  { icon: Stethoscope, title: 'For doctors', text: 'Publish working hours and review appointments assigned to your doctor profile.' },
  { icon: Users, title: 'For reception teams', text: 'Review booking requests, manage clinic appointments and view doctor availability.' },
]

export default function HomePage({ onLogin, onSignup }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  const navLinks = [
    ['Services', '#services'], ['How it works', '#how-it-works'],
    ['For clinics', '#for-clinics'], ['Contact', '#contact'],
  ]

  return <main className="min-h-screen overflow-hidden bg-[#f5f8f5] text-[#183629]">
    <header className="sticky top-0 z-40 border-b border-[#e4ece6] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <a href="#home" onClick={closeMenu} className="flex items-center gap-3" aria-label="CareFlow home">
          <CareFlowMark className="h-11 w-11 rounded-2xl" />
          <span><b className="block text-xl tracking-tight">CareFlow</b><small className="text-xs text-[#77877d]">Clinic appointments</small></span>
        </a>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {navLinks.map(([label, href]) => <a key={href} href={href} className="text-sm font-semibold text-[#627469] transition hover:text-[#246b4a]">{label}</a>)}
        </nav>
        <div className="hidden items-center gap-2 sm:flex">
          <button onClick={onLogin} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#315b43] hover:bg-[#f2f7f3]">Log in</button>
          <button onClick={onSignup} className="rounded-xl bg-[#246b4a] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#195739]">Patient sign up <ArrowRight className="ml-1 inline" size={15}/></button>
        </div>
        <button type="button" onClick={() => setMenuOpen((open) => !open)} className="grid h-10 w-10 place-items-center rounded-xl text-[#315b43] hover:bg-[#f2f7f3] sm:hidden" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen}>
          {menuOpen ? <X size={21}/> : <Menu size={21}/>}
        </button>
      </div>
      {menuOpen && <div className="border-t border-[#e8eee9] bg-white px-5 py-4 sm:hidden">
        <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
          {navLinks.map(([label, href]) => <a key={href} href={href} onClick={closeMenu} className="rounded-lg px-3 py-3 text-sm font-semibold text-[#52695b] hover:bg-[#f2f7f3]">{label}</a>)}
        </nav>
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#edf1ee] pt-3">
          <button onClick={() => { closeMenu(); onLogin() }} className="rounded-xl border border-[#d6e2d9] px-3 py-3 text-sm font-bold text-[#315b43]">Log in</button>
          <button onClick={() => { closeMenu(); onSignup() }} className="rounded-xl bg-[#246b4a] px-3 py-3 text-sm font-bold text-white">Patient sign up</button>
        </div>
      </div>}
    </header>

    <section id="home" className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:pb-28 lg:pt-20">
      <div>
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#dce9df] bg-white px-3 py-2 text-xs font-semibold text-[#477456]"><ShieldCheck size={15}/> Care that feels organized</div>
        <h1 className="max-w-2xl text-5xl font-bold leading-[1.08] tracking-[-.055em] sm:text-6xl">Your health journey, <span className="text-[#39835a]">made simpler.</span></h1>
        <p className="mt-6 max-w-xl text-base leading-8 text-[#687b70]">Find a specialist, request an appointment and keep your clinic visits organized in one calm, simple place.</p>
        <div className="mt-8 flex flex-wrap gap-3"><button onClick={onSignup} className="rounded-xl bg-[#246b4a] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#246b4a]/15 hover:bg-[#195739]">Get started <ArrowRight className="ml-2 inline" size={16}/></button><button onClick={onLogin} className="rounded-xl border border-[#d6e2d9] bg-white px-6 py-3.5 text-sm font-bold text-[#315b43] hover:bg-[#f8fbf8]">Log in</button></div>
        <div className="mt-9 flex flex-wrap gap-5 text-xs font-medium text-[#718278]"><span className="flex items-center gap-2"><Clock3 size={15}/> 15-minute visits</span><span className="flex items-center gap-2"><ShieldCheck size={15}/> Role-based access</span><span className="flex items-center gap-2"><CheckCircle2 size={15}/> Clear booking status</span></div>
      </div>
      <div className="relative"><div className="absolute -inset-5 rounded-[2.5rem] bg-[#e5efe7] blur-2xl"/><img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1400&q=85" alt="Doctor in a bright modern clinic" className="relative h-[360px] w-full rounded-[2rem] object-cover shadow-2xl shadow-[#284d37]/15 sm:h-[480px]"/><div className="absolute -bottom-5 left-5 rounded-2xl border border-white/70 bg-white/95 p-4 shadow-xl backdrop-blur sm:left-[-25px]"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#eaf4ec] text-[#28744b]"><CalendarCheck size={20}/></span><span><b className="block text-sm">Appointments, clearly managed</b><small className="text-xs text-[#75857b]">From request to confirmation</small></span></div></div></div>
    </section>

    <section id="services" className="scroll-mt-24 border-y border-[#e6eee8] bg-white px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto max-w-7xl"><p className="text-center text-xs font-bold uppercase tracking-[.2em] text-[#548164]">CareFlow services</p><h2 className="mt-3 text-center text-3xl font-bold tracking-tight sm:text-4xl">Everything in the right place</h2><p className="mx-auto mt-3 max-w-2xl text-center text-sm leading-7 text-[#74847a]">A simple way for patients and clinic teams to coordinate everyday appointment tasks.</p><div className="mt-10 grid gap-5 md:grid-cols-3">{services.map(({icon:Icon,title,text})=><article key={title} className="rounded-2xl border border-[#e5ece7] bg-[#fbfdfb] p-6"><span className="grid h-12 w-12 place-items-center rounded-xl bg-[#eaf4ec] text-[#28744b]"><Icon size={22}/></span><h3 className="mt-5 font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#74847a]">{text}</p></article>)}</div></div></section>

    <section id="how-it-works" className="scroll-mt-24 px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto max-w-7xl"><div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#548164]">A clear process</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">How CareFlow works</h2><p className="mt-3 text-sm leading-7 text-[#74847a]">Get started in a few straightforward steps. Your clinic team handles appointment review and confirmation.</p></div><div className="mt-9 grid gap-4 md:grid-cols-3">{steps.map((step)=><article key={step.number} className="rounded-2xl border border-[#e0e9e2] bg-white p-6"><span className="text-sm font-extrabold tracking-widest text-[#6b9a79]">{step.number}</span><h3 className="mt-4 font-bold">{step.title}</h3><p className="mt-2 text-sm leading-6 text-[#74847a]">{step.text}</p></article>)}</div></div></section>

    <section id="for-clinics" className="scroll-mt-24 border-y border-[#e6eee8] bg-white px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto max-w-7xl"><div className="mx-auto max-w-2xl text-center"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#548164]">One workspace, role-based tools</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Built around your clinic team</h2><p className="mt-3 text-sm leading-7 text-[#74847a]">Each account sees the pages and appointment actions intended for its role.</p></div><div className="mt-10 grid gap-5 md:grid-cols-3">{roles.map(({icon:Icon,title,text})=><article key={title} className="rounded-2xl border border-[#e5ece7] bg-[#fbfdfb] p-6"><span className="grid h-12 w-12 place-items-center rounded-xl bg-[#eaf4ec] text-[#28744b]"><Icon size={22}/></span><h3 className="mt-5 font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#74847a]">{text}</p></article>)}</div></div></section>

    <section id="contact" className="scroll-mt-24 px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 rounded-[2rem] bg-[#e8f1ea] p-7 sm:p-10 lg:flex-row lg:items-center"><div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#548164]">Ready when you are</p><h2 className="mt-3 text-3xl font-bold tracking-tight">Make your next clinic visit easier.</h2><p className="mt-3 text-sm leading-7 text-[#65796c]">Create a patient account to request an appointment, or log in if your clinic has already provided your account.</p></div><div className="flex shrink-0 flex-wrap gap-3"><button onClick={onSignup} className="rounded-xl bg-[#246b4a] px-5 py-3 text-sm font-bold text-white hover:bg-[#195739]">Patient sign up</button><button onClick={onLogin} className="rounded-xl border border-[#cbdccf] bg-white px-5 py-3 text-sm font-bold text-[#315b43] hover:bg-[#f8fbf8]">Log in</button></div></div></section>

    <footer className="border-t border-[#e4ece6] bg-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-7 sm:px-8"><a href="#home" className="flex items-center gap-2"><CareFlowMark className="h-8 w-8 rounded-lg"/><span className="text-sm font-bold">CareFlow Clinic</span></a><p className="text-xs text-[#809087]">© {currentYear} CareFlow. Care, coordinated with clarity.</p><a href="#contact" className="text-xs font-semibold text-[#477456] hover:underline">Contact & get started</a></div></footer>
  </main>
}
