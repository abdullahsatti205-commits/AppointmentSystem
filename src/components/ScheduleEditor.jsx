import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { weekdays } from '../utils/clinicUi'

export function ScheduleEditor({ doctor, onSave, busy, error, success, clinicReady }) {
  const [days, setDays] = useState(doctor.schedule?.days || [1, 2, 3, 4, 5])
  const [start, setStart] = useState(doctor.schedule?.start || '09:00')
  const [end, setEnd] = useState(doctor.schedule?.end || '17:00')
  const toggleDay = (day) => setDays((current) => current.includes(day) ? current.filter((value) => value !== day) : [...current, day])
  const validationMessage = !days.length
    ? 'Select at least one working day.'
    : start >= end ? 'End time must be later than start time.' : ''

  const submit = (event) => {
    event.preventDefault()
    if (validationMessage) return
    onSave(doctor, { days, start, end })
  }

  return (
    <Card className="rounded-2xl border-[#e0e8e2] shadow-none">
      <CardHeader><CardTitle className="text-lg">Set your weekly availability</CardTitle><p className="text-sm leading-6 text-[#708077]">Patients can request appointments only after you publish working hours. All visit slots are 15 minutes.</p></CardHeader>
      <CardContent>
        <form onSubmit={submit}>
          <p className="text-sm font-semibold">Working days</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {weekdays.map((day) => <button type="button" key={day.id} onClick={() => toggleDay(day.id)} aria-pressed={days.includes(day.id)} className={`h-9 min-w-12 rounded-lg border px-3 text-sm font-semibold ${days.includes(day.id) ? 'border-[#246b4a] bg-[#eaf3ed] text-[#1f6b49]' : 'border-[#dfe7e1] text-[#78857d]'}`}>{day.label}</button>)}
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold">Start time<Input type="time" step={900} required value={start} onChange={(event) => setStart(event.target.value)} className="mt-1.5 h-11 border-[#dce4de]" /></label>
            <label className="text-sm font-semibold">End time<Input type="time" step={900} required value={end} onChange={(event) => setEnd(event.target.value)} className="mt-1.5 h-11 border-[#dce4de]" /></label>
          </div>
          {validationMessage && <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{validationMessage}</p>}
          {(error || success || !clinicReady) && <p role={error ? 'alert' : 'status'} className={`mt-4 rounded-lg p-3 text-sm ${error ? 'bg-rose-50 text-rose-800' : !clinicReady ? 'bg-[#f3f5f3] text-[#69776e]' : 'bg-emerald-50 text-emerald-800'}`}>{error || success || 'Loading clinic schedule and bookings…'}</p>}
          <Button type="submit" disabled={busy || !clinicReady || !days.length || start >= end} className="mt-5 rounded-xl bg-[#246b4a] hover:bg-[#195739]">{busy ? 'Saving…' : doctor.schedule ? 'Update working hours' : 'Publish working hours'}</Button>
        </form>
      </CardContent>
    </Card>
  )
}
