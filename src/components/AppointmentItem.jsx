import { CalendarDays, Check, Clock3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar } from './Avatar'
import { StatusBadge } from './StatusBadge'
import { clockLabel, dateLabel, unsplashFallback } from '../utils/clinicUi'

export function AppointmentItem({ appointment, doctor, role, onStatus }) {
  const endTime = (time) => {
    const [hours, minutes] = time.split(':').map(Number)
    const total = hours * 60 + minutes + 15
    return clockLabel(`${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`)
  }
  return (
    <div className="flex flex-col gap-3 border-b border-[#edf1ee] px-4 py-4 last:border-0 sm:flex-row sm:items-center sm:px-5">
      <Avatar doctor={doctor || { name: appointment.doctorName, image: unsplashFallback }} className="h-11 w-11" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-bold text-[#28392f]">{role === 'patient' ? appointment.doctorName : appointment.patientName}</p>
          <StatusBadge status={appointment.status} />
        </div>
        <p className="mt-1 text-sm text-[#738078]">{role === 'patient' ? doctor?.specialty : appointment.patientEmail}</p>
        {role === 'patient' && appointment.status === 'Confirmed' && <p className="mt-1 text-xs font-medium text-emerald-700">Clinic confirmed your appointment</p>}
      </div>
      <div className="flex items-center gap-2 text-sm font-semibold text-[#4c5d52]">
        <CalendarDays size={15} />{dateLabel(appointment.date)}
        <span className="text-[#a5afa9]">·</span>
        <Clock3 size={15} />{clockLabel(appointment.time)}–{endTime(appointment.time)}
      </div>
      {appointment.status === 'Pending' && role === 'receptionist' && (
        <div className="flex gap-2">
          <Button size="sm" onClick={() => onStatus(appointment, 'Confirmed')} className="bg-[#246b4a] hover:bg-[#195739]"><Check size={15} /> Confirm</Button>
          <Button size="sm" variant="outline" onClick={() => onStatus(appointment, 'Declined')} className="text-rose-700">Decline</Button>
        </div>
      )}
      {((role === 'patient' && ['Confirmed', 'Pending'].includes(appointment.status)) || (role === 'receptionist' && appointment.status === 'Confirmed')) && (
        <Button size="sm" variant="outline" onClick={() => onStatus(appointment, 'Cancelled')} className="text-[#87554e] hover:bg-rose-50">Cancel booking</Button>
      )}
    </div>
  )
}
