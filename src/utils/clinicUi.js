import { Stethoscope, UsersRound, UserRound } from 'lucide-react'

export const roles = [
  { id: 'patient', label: 'Patient', icon: UserRound },
  { id: 'receptionist', label: 'Receptionist', icon: UsersRound },
  { id: 'doctor', label: 'Doctor', icon: Stethoscope },
]

export const weekdays = [
  { id: 1, label: 'Mon' },
  { id: 2, label: 'Tue' },
  { id: 3, label: 'Wed' },
  { id: 4, label: 'Thu' },
  { id: 5, label: 'Fri' },
  { id: 6, label: 'Sat' },
  { id: 0, label: 'Sun' },
]

export const unsplashFallback = 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=640&q=85'

export function localDate(date = new Date()) {
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

export function readLocal(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

export function restoreSavedArray(saved, fallback) {
  return Array.isArray(saved) ? saved : fallback
}

export function clockLabel(value) {
  const [hours, minutes] = value.split(':').map(Number)
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(date)
}

export function dateLabel(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function landingPage() {
  return 'dashboard'
}
