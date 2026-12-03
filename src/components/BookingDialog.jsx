import { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar } from './Avatar'
import { clockLabel, localDate } from '../utils/clinicUi'

export function BookingDialog({ doctor, user, appointments, bookedSlots, onClose, onSubmit, error, busy }) {
  const [date, setDate] = useState(localDate())
  const [time, setTime] = useState('')
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')
  const [patientName, setPatientName] = useState('')
  const [patientEmail, setPatientEmail] = useState('')
  const schedule = doctor?.schedule

  const slots = useMemo(() => {
    if (!schedule) return []
    const weekday = new Date(`${date}T12:00:00`).getDay()
    if (!schedule.days.includes(weekday) || date < localDate()) return []
    const start = schedule.start.split(':').map(Number)
    const end = schedule.end.split(':').map(Number)
    const startMinutes = start[0] * 60 + start[1]
    const endMinutes = end[0] * 60 + end[1]
    const booked = appointments.filter((item) => item.date === date && ['Pending', 'Confirmed'].includes(item.status))
    const options = []
    for (let minute = startMinutes; minute + 15 <= endMinutes; minute += 15) {
      const value = `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`
      const isDoctorBusy = bookedSlots.some((item) => item.doctorId === doctor.id && item.date === date && item.time === value)
      const targetEmail = user.role === 'receptionist' ? patientEmail.trim().toLowerCase() : user.email
      const isPatientBusy = booked.some((item) => {
        const [h, m] = item.time.split(':').map(Number)
        const bookedStart = h * 60 + m
        return minute < bookedStart + 15 && bookedStart < minute + 15 &&
          item.patientEmail === targetEmail
      })
      if (!isDoctorBusy && !isPatientBusy) options.push(value)
    }
    return options
  }, [appointments, bookedSlots, date, doctor, patientEmail, schedule, user.email, user.role])

  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    if (!time) return setMessage('Choose an available appointment time.')
    if (user.role === 'receptionist' && (!patientName.trim() || !patientEmail.trim())) {
      return setMessage('Enter the patient’s name and email to continue.')
    }
    await onSubmit({ doctor, date, time, reason, patientName, patientEmail })
  }

  return (
    <div className="careflow-backdrop fixed inset-0 z-50 grid place-items-center bg-[#11281c]/45 p-3 backdrop-blur-[3px] sm:p-5" role="dialog" aria-modal="true" aria-labelledby="book-title">
      <form onSubmit={submit} className="careflow-dialog max-h-[94vh] w-full max-w-[520px] overflow-y-auto rounded-2xl border border-white/70 bg-[#fcfdfc] p-5 shadow-[0_28px_90px_rgba(12,40,25,.28)] sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3"><Avatar doctor={doctor} /><div><h2 id="book-title" className="font-bold text-[#1c3025]">Request an appointment</h2><p className="mt-1 text-sm text-[#718077]">{doctor.name} · {doctor.specialty}</p></div></div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label="Close"><X size={18} /></Button>
        </div>
        <div className="mt-5 rounded-xl border border-[#dde8e1] bg-[#eef5f0] p-3.5 text-sm leading-5 text-[#52675a]">
          Each visit is <strong>15 minutes</strong>. Your appointment is reserved after the receptionist confirms it.
        </div>
        <label className="mt-5 block text-sm font-semibold text-[#334139]">Choose a date
          <Input type="date" min={localDate()} required value={date} onChange={(event) => { setDate(event.target.value); setTime('') }} className="mt-1.5 h-11 border-[#dce4de]" />
        </label>
        {user.role === 'receptionist' && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold text-[#334139]">Patient name<Input required value={patientName} onChange={(event) => setPatientName(event.target.value)} className="mt-1.5 h-11 border-[#dce4de]" placeholder="Patient name" /></label>
            <label className="text-sm font-semibold text-[#334139]">Patient email<Input required type="email" value={patientEmail} onChange={(event) => setPatientEmail(event.target.value)} className="mt-1.5 h-11 border-[#dce4de]" placeholder="patient@example.com" /></label>
          </div>
        )}
        <div className="mt-4">
          <p className="text-sm font-semibold text-[#334139]">Available times</p>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {slots.map((slot) => <button key={slot} type="button" onClick={() => setTime(slot)} className={`h-10 rounded-lg border text-sm font-semibold transition ${time === slot ? 'border-[#246b4a] bg-[#246b4a] text-white' : 'border-[#dfe7e1] text-[#53645a] hover:border-[#88ae97] hover:bg-[#f4f8f5]'}`}>{clockLabel(slot)}</button>)}
          </div>
          {!slots.length && <p className="mt-2 rounded-lg bg-[#f8f4e9] p-3 text-sm text-[#79643c]">No available 15-minute slots for this date. Try another working day.</p>}
        </div>
        <label className="mt-4 block text-sm font-semibold text-[#334139]">Reason for visit <span className="font-normal text-[#8b978f]">(optional)</span>
          <Input value={reason} onChange={(event) => setReason(event.target.value)} maxLength={120} className="mt-1.5 h-11 border-[#dce4de]" placeholder="Briefly describe what you need" />
        </label>
        {(error || message) && <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error || message}</p>}
        <div className="mt-5 flex gap-2">
          <Button type="button" variant="outline" className="h-11 flex-1 rounded-xl" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy || !slots.length} className="h-11 flex-1 rounded-xl bg-[#246b4a] hover:bg-[#195739]">{busy ? 'Sending request…' : 'Send appointment request'}</Button>
        </div>
      </form>
    </div>
  )
}
