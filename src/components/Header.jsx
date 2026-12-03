import { Bell, LogOut, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Header({ user, onSignOut, onNavigate, activePage, notifications, setMobileNavOpen }) {
  const pageTitles = {
    overview: 'Your care overview',
    doctors: 'Find your doctor',
    doctorProfile: 'Doctor profile',
    appointments: 'Appointments',
    schedule: 'Working hours',
    requests: 'Appointment requests',
    settings: 'Settings',
  }
  return (
    <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between border-b border-[#dde6e0] bg-[#f8faf8]/95 px-4 shadow-[0_4px_18px_rgba(29,70,48,.025)] backdrop-blur-sm sm:px-7 lg:px-9">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open menu" onClick={() => setMobileNavOpen(true)}><Menu size={18} /></Button>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#75837a]">{user.role}</p>
          <h1 className="text-lg font-bold tracking-[-0.025em] text-[#1b2b21] sm:text-xl">{pageTitles[activePage] || 'Appointments'}</h1>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <button type="button" onClick={() => onNavigate(user.role === 'patient' ? 'appointments' : 'requests')} className="relative grid h-10 w-10 place-items-center rounded-xl text-[#68766e] hover:bg-[#eaf0ec]" aria-label="Notifications">
          <Bell size={19} />
          {notifications > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#bf654e] px-1 text-[9px] font-bold text-white">{notifications}</span>}
        </button>
        <div className="hidden text-right sm:block"><p className="text-sm font-bold text-[#29382f]">{user.name}</p><p className="text-xs capitalize text-[#7b887f]">{user.role}</p></div>
        <Button variant="ghost" size="icon" onClick={onSignOut} aria-label="Sign out" className="text-[#68766e]"><LogOut size={18} /></Button>
      </div>
    </header>
  )
}
