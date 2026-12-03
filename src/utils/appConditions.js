import { Activity, CalendarDays, Clock3, Stethoscope } from 'lucide-react'

export function navigationForRole(role) {
  const dashboard = { id: 'dashboard', label: 'Dashboard', icon: Activity }
  if (role === 'patient') {
    return [dashboard,
      { id: 'doctors', label: 'Find a doctor', icon: Stethoscope },
      { id: 'appointments', label: 'My appointments', icon: CalendarDays },
    ]
  }
  if (role === 'doctor') {
    return [dashboard,
      { id: 'schedule', label: 'Working hours', icon: Clock3 },
      { id: 'appointments', label: 'My appointments', icon: CalendarDays },
    ]
  }
  return [dashboard,
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'requests', label: 'Requests & bookings', icon: CalendarDays },
    { id: 'doctors', label: 'Doctors', icon: Stethoscope },
  ]
}

export function appointmentsForUser(appointments, user, doctorId) {
  return appointments.filter((appointment) => {
    if (user?.role === 'patient') return appointment.patientEmail === user.email
    if (user?.role === 'doctor') return appointment.doctorId === doctorId
    return true
  })
}

export function visibleAppointmentsForUser(appointments, user, doctorId, query) {
  const searchText = query.toLowerCase()
  return appointmentsForUser(appointments, user, doctorId)
    .filter((appointment) => user?.role !== 'receptionist' || ['Pending', 'Confirmed'].includes(appointment.status))
    .filter((appointment) => [appointment.patientName, appointment.doctorName, appointment.status, appointment.date]
      .some((value) => value.toLowerCase().includes(searchText)))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
}

export function notificationCountForUser(appointments, role, userAppointments) {
  return role === 'patient'
    ? userAppointments.filter((appointment) => appointment.status === 'Confirmed').length
    : appointments.filter((appointment) => appointment.status === 'Pending').length
}

export function isAppointmentListPage(role, page) {
  return (role === 'patient' && page === 'appointments') ||
    (role === 'doctor' && page === 'appointments') ||
    (role === 'receptionist' && page === 'requests')
}

export function appPageFromPath(pathname) {
  const [page = 'home', profileDoctorId] = pathname.split('/').filter(Boolean)
  return {
    page,
    profileDoctorId: page === 'doctors' ? profileDoctorId || null : null,
  }
}

export function appPathForPage(page, profileDoctorId) {
  if (page === 'home') return '/'
  if (page === 'login' || page === 'signup') return `/${page}`
  if (page === 'doctors' && profileDoctorId) return `/doctors/${encodeURIComponent(profileDoctorId)}`
  return `/${page}`
}

export function isPageAvailableForRole(role, page) {
  return page === 'settings' || navigationForRole(role).some((item) => item.id === page)
}
