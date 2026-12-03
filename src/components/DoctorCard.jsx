import { Clock3, Stethoscope } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { clockLabel, unsplashFallback } from '../utils/clinicUi'

export function DoctorCard({ doctor, onView, onBook, disabled, role = 'patient' }) {
  return (
    <Card className="group overflow-hidden rounded-2xl border-[#dbe6de] bg-white py-0 shadow-[0_10px_30px_rgba(24,62,42,.06)] transition duration-200 hover:-translate-y-1 hover:border-[#bfd1c4] hover:shadow-[0_18px_38px_rgba(24,62,42,.11)]">
      <button type="button" onClick={() => onView(doctor)} aria-label={`View ${doctor.name}'s profile`} className="block w-full text-left focus-visible:outline-2 focus-visible:outline-[#246b4a] focus-visible:outline-offset-[-3px]">
        <div className="relative h-56 overflow-hidden bg-[#e9efeb]">
          <img src={doctor.image || unsplashFallback} alt="" className="h-full w-full object-cover object-[center_30%] transition duration-500 group-hover:scale-[1.025]" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = unsplashFallback }} />
          <Badge className="absolute bottom-3 left-3 border-white/50 bg-white/90 text-[#255d42] hover:bg-white/90">
            {doctor.schedule ? 'Hours available' : 'Hours not set'}
          </Badge>
        </div>
        <CardContent className="px-4 pb-4 pt-4">
          <div className="flex items-start justify-between gap-2">
            <div><h3 className="font-bold text-[#21342a]">{doctor.name}</h3><p className="mt-1 text-sm text-[#63736a]">{doctor.specialty}</p></div>
            <span className={`mt-1 h-2.5 w-2.5 rounded-full ${doctor.schedule ? 'bg-[#58a778]' : 'bg-[#b9c3bc]'}`} title={doctor.schedule ? 'Accepting appointment requests' : 'Working hours not set'} />
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-[#849088]"><Stethoscope size={13} />{doctor.experience}</p>
          {doctor.focus && <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#607168]">{doctor.focus}</p>}
          {doctor.schedule && <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#526c5c]"><Clock3 size={13} />{clockLabel(doctor.schedule.start)} – {clockLabel(doctor.schedule.end)}</p>}
        </CardContent>
      </button>
      <div className="px-4 pb-4">
        <Button onClick={() => onBook(doctor)} disabled={disabled || !doctor.schedule} className="mt-4 w-full rounded-xl bg-[#246b4a] hover:bg-[#195739]">
          {!doctor.schedule ? 'Booking unavailable' : role === 'receptionist' ? 'Add appointment request' : 'Request a 15-minute visit'}
        </Button>
      </div>
    </Card>
  )
}
