export function assertSlotAvailable(booking, doctor, appointments, today = localDate()) {
  const schedule = doctor?.schedule
  if (!schedule || !Array.isArray(schedule.days) || !schedule.days.length || !isQuarterHour(schedule.start) || !isQuarterHour(schedule.end) || schedule.start >= schedule.end) {
    throw new Error('Doctor has not set valid working hours yet.')
  }
  if (!isValidDate(booking.date) || !isValidTime(booking.time)) {
    throw new Error('Choose a valid date and time.')
  }
  if (booking.date < today) throw new Error('Appointments cannot be booked in the past.')
  const day = new Date(`${booking.date}T12:00:00`).getDay()
  if (!schedule.days.includes(day)) throw new Error('Doctor is not working on this date.')

  const start = toMinutes(booking.time)
  if (start % 15 !== 0 || booking.duration !== 15) {
    throw new Error('Appointments must use an available 15-minute time slot.')
  }
  const end = start + 15
  if (start < toMinutes(schedule.start) || end > toMinutes(schedule.end)) {
    throw new Error('This appointment is outside the doctor’s working hours.')
  }

  const collision = appointments.find((item) => {
    if (!['Pending', 'Confirmed'].includes(item.status) || item.date !== booking.date) return false
    const itemStart = toMinutes(item.time)
    const itemEnd = itemStart + 15
    const overlaps = start < itemEnd && itemStart < end
    const sameDoctor = item.doctorId === booking.doctorId
    const samePatient = item.patientEmail === booking.patientEmail
    return overlaps && (sameDoctor || samePatient)
  })
  if (collision) {
    throw new Error(collision.doctorId === booking.doctorId
      ? 'That doctor already has an appointment at this time. Choose another slot.'
      : 'You already have an appointment at this time.')
  }
}

function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

function localDate() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function isValidTime(value) {
  return typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)
}

function isQuarterHour(value) {
  return isValidTime(value) && /:(00|15|30|45)$/.test(value)
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T12:00:00`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}
