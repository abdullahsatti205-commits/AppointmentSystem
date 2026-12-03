import { ArrowLeft, CalendarDays, Clock3, Stethoscope } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { clockLabel, weekdays } from '../utils/clinicUi'

export function DoctorProfile({ doctor, role, onBack, onBook, disabled }) {
  const schedule = doctor.schedule
  const workingDays = schedule
    ? weekdays.filter((day) => schedule.days.includes(day.id)).map((day) => day.label).join(', ')
    : ''

  return (
    <section aria-labelledby="doctor-profile-title">
      <Button type="button" variant="ghost" onClick={onBack} className="-ml-2 text-[#52675a] hover:bg-[#e5ede7]">
        <ArrowLeft size={16} />Back to doctors
      </Button>
      <div className="mt-3 grid overflow-hidden rounded-2xl border border-[#dbe6de] bg-white shadow-[0_10px_30px_rgba(24,62,42,.06)] md:grid-cols-[minmax(260px,.78fr)_1.22fr]">
        <div className="min-h-[280px] bg-[#e9efeb] md:min-h-[420px]">
          <img
            src={doctor.image || unsplashFallback}
            alt={doctor.name}
            className="h-full min-h-[280px] w-full object-cover object-[center_30%] md:min-h-[420px]"
            onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = unsplashFallback }}
          />
        </div>
        <div className="flex flex-col p-5 sm:p-8">
          <Badge className="mb-4 w-fit border-transparent bg-[#eaf3ed] text-[#255d42] hover:bg-[#eaf3ed]">
            {schedule ? 'Hours available' : 'Hours not set'}
          </Badge>
          <h2 id="doctor-profile-title" className="text-2xl font-bold tracking-[-0.035em] text-[#1b2c22] sm:text-3xl">{doctor.name}</h2>
          <p className="mt-1.5 text-base font-medium text-[#63736a]">{doctor.specialty}</p>

          <div className="mt-6 flex items-center gap-3 rounded-xl bg-[#f3f7f4] p-4 text-sm font-semibold text-[#405c49]">
            <Stethoscope size={18} className="shrink-0 text-[#397956]" />
            <span>{doctor.experience}</span>
          </div>

          {doctor.bio && (
            <div className="mt-6">
              <h3 className="font-bold text-[#293b30]">About {doctor.name}</h3>
              <p className="mt-2 text-sm leading-6 text-[#63736a]">{doctor.bio}</p>
            </div>
          )}

          <div className="mt-6">
            <h3 className="font-bold text-[#293b30]">Working hours</h3>
            {schedule ? (
              <div className="mt-2 space-y-2 text-sm text-[#63736a]">
                {workingDays && <p className="flex items-center gap-2"><CalendarDays size={16} className="shrink-0 text-[#6c8073]" />{workingDays}</p>}
                <p className="flex items-center gap-2"><Clock3 size={16} className="shrink-0 text-[#6c8073]" />{clockLabel(schedule.start)} – {clockLabel(schedule.end)}</p>
              </div>
            ) : (
              <p className="mt-2 text-sm leading-6 text-[#718077]">This doctor has not published working hours yet, so appointment requests are unavailable.</p>
            )}
          </div>

          <Button onClick={() => onBook(doctor)} disabled={disabled || !schedule} className="mt-7 w-full rounded-xl bg-[#246b4a] hover:bg-[#195739] sm:w-fit">
            {!schedule ? 'Booking unavailable' : role === 'receptionist' ? 'Add appointment request' : 'Request a 15-minute visit'}
          </Button>
        </div>
      </div>
    </section>
  )
}
