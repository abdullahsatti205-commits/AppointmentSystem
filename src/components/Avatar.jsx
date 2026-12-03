import { unsplashFallback } from '../utils/clinicUi'

export function Avatar({ doctor, className = '' }) {
  return (
    <img
      className={`h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-white ${className}`}
      src={doctor.image || unsplashFallback}
      alt={doctor.name}
      onError={(event) => {
        event.currentTarget.onerror = null
        event.currentTarget.src = unsplashFallback
      }}
    />
  )
}
