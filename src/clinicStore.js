import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  writeBatch,
  where,
} from 'firebase/firestore'
import { db } from './firebase'
import { assertSlotAvailable } from './bookingRules'
import { mergeDoctorProfile } from './utils/doctorProfiles'

export const defaultDoctors = [
  {
    id: 'sarah-mitchell',
    name: 'Dr. Sarah Mitchell',
    specialty: 'Cardiology',
    experience: '12 years experience',
    focus: 'Heart health and preventive cardiology',
    bio: 'Dr. Mitchell focuses on heart health, long-term prevention, and helping patients understand and manage cardiovascular symptoms.',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=640&q=85',
    color: 'sage',
    schedule: { days: [0, 1, 2, 3, 4, 5, 6], start: '09:00', end: '17:00' },
  },
  {
    id: 'james-wilson',
    name: 'Dr. James Wilson',
    specialty: 'Neurology',
    experience: '9 years experience',
    focus: 'Neurological symptoms and migraine care',
    bio: 'Dr. Wilson assesses neurological concerns, recurring headaches, and nerve-related symptoms with a practical, patient-first approach.',
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=640&q=85',
    color: 'blue',
    schedule: { days: [0, 1, 2, 3, 4, 5, 6], start: '09:00', end: '17:00' },
  },
  {
    id: 'emily-chen',
    name: 'Dr. Emily Chen',
    specialty: 'Dermatology',
    experience: '8 years experience',
    focus: 'Skin, hair, and common skin conditions',
    bio: 'Dr. Chen provides care for everyday skin concerns, rashes, acne, and ongoing skin conditions while helping patients build a suitable care plan.',
    image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=640&q=85',
    color: 'lavender',
    schedule: { days: [0, 1, 2, 3, 4, 5, 6], start: '09:00', end: '17:00' },
  },
  {
    id: 'daniel-hayes',
    name: 'Dr. Daniel Hayes',
    specialty: 'Orthopedics',
    experience: '15 years experience',
    focus: 'Joint, muscle, and mobility care',
    bio: 'Dr. Hayes treats joint and muscle concerns, sports injuries, and mobility problems, with an emphasis on recovery and everyday movement.',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=640&q=85',
    color: 'sand',
    schedule: { days: [0, 1, 2, 3, 4, 5, 6], start: '09:00', end: '17:00' },
  },
]

function dateFromToday(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

export const defaultAppointments = [
  {
    id: 'demo-appointment-1',
    doctorId: 'sarah-mitchell',
    doctorName: 'Dr. Sarah Mitchell',
    patientName: 'Ayesha Khan',
    patientEmail: 'ayesha@example.com',
    date: dateFromToday(1),
    time: '10:00',
    duration: 15,
    reason: 'Routine heart-health consultation',
    status: 'Pending',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'demo-appointment-2',
    doctorId: 'james-wilson',
    doctorName: 'Dr. James Wilson',
    patientName: 'Hamza Ali',
    patientEmail: 'hamza@example.com',
    date: dateFromToday(1),
    time: '11:30',
    duration: 15,
    reason: 'Recurring headache consultation',
    status: 'Confirmed',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'demo-appointment-3',
    doctorId: 'emily-chen',
    doctorName: 'Dr. Emily Chen',
    patientName: 'Sara Ahmed',
    patientEmail: 'sara@example.com',
    date: dateFromToday(2),
    time: '14:15',
    duration: 15,
    reason: 'Skin consultation',
    status: 'Pending',
    createdAt: new Date().toISOString(),
  },
]

const doctorsCollection = () => collection(db, 'doctors')
const appointmentsCollection = () => collection(db, 'appointments')
const appointmentRef = (id) => doc(db, 'appointments', id)
const doctorRef = (id) => doc(db, 'doctors', id)
const doctorSlotRef = (doctorId, date, time) => doc(db, 'appointmentSlots', `${doctorId}_${date}_${time}`)
const patientSlotRef = (email, date, time) => doc(db, 'patientSlotLocks', `${email.toLowerCase()}_${date}_${time}`)

export function watchClinic(user, setDoctors, setAppointments, setSlots, onError) {
  if (!db) return () => {}

  let doctorsLoaded = false
  let appointmentsLoaded = false
  let slotsLoaded = false
  const stopDoctors = onSnapshot(doctorsCollection(), (snapshot) => {
    const storedDoctors = new Map(snapshot.docs.map((item) => [item.id, item.data()]))
    setDoctors(defaultDoctors.map((doctor) => mergeDoctorProfile(doctor, storedDoctors.get(doctor.id))))
    doctorsLoaded = true
    if (doctorsLoaded && appointmentsLoaded && slotsLoaded) onError(null)
  }, onError)

  let appointmentQuery = appointmentsCollection()
  if (user.role === 'patient') {
    appointmentQuery = query(appointmentQuery, where('patientEmail', '==', user.email))
  } else if (user.role === 'doctor' && user.doctorId) {
    appointmentQuery = query(appointmentQuery, where('doctorId', '==', user.doctorId))
  }
  const stopAppointments = onSnapshot(appointmentQuery, (snapshot) => {
    setAppointments(snapshot.docs.map((item) => ({ ...item.data(), id: item.id })))
    appointmentsLoaded = true
    if (doctorsLoaded && appointmentsLoaded && slotsLoaded) onError(null)
  }, onError)

  const stopSlots = onSnapshot(collection(db, 'appointmentSlots'), (snapshot) => {
    setSlots(snapshot.docs.map((item) => item.data()))
    slotsLoaded = true
    if (doctorsLoaded && appointmentsLoaded && slotsLoaded) onError(null)
  }, onError)

  return () => {
    stopDoctors()
    stopAppointments()
    stopSlots()
  }
}

export async function seedDoctorProfiles(seedDemoSchedule = false) {
  if (!db) return
  const snapshot = await getDocs(doctorsCollection())
  const existingIds = new Set(snapshot.docs.map((item) => item.id))
  const missingProfiles = defaultDoctors.filter((doctor) => !existingIds.has(doctor.id))
  if (!missingProfiles.length) return

  const batch = writeBatch(db)
  const now = new Date().toISOString()
  missingProfiles.forEach((doctor) => {
    batch.set(doctorRef(doctor.id), {
      ...doctor,
      schedule: seedDemoSchedule ? doctor.schedule : null,
      createdAt: now,
      updatedAt: now,
    })
  })
  await batch.commit()
}

export async function seedDemoAppointments() {
  if (!db) return
  const demoAppointments = defaultAppointments.map((appointment) => ({ ...appointment }))
  for (const appointment of demoAppointments) {
    const existing = await getDoc(appointmentRef(appointment.id))
    if (existing.exists()) continue
    await createBooking({ ...appointment, status: 'Pending' })
    if (appointment.status === 'Confirmed') await updateBookingStatus(appointment.id, 'Confirmed')
  }
}

export async function saveDoctorSchedule(doctorId, schedule) {
  if (!db) return
  await runTransaction(db, async (transaction) => {
    const reference = doctorRef(doctorId)
    const existing = await transaction.get(reference)
    const defaultProfile = defaultDoctors.find((doctor) => doctor.id === doctorId)
    transaction.set(reference, {
      ...defaultProfile,
      ...(existing.exists() ? existing.data() : {}),
      schedule,
      id: doctorId,
    })
  })
}

export async function createBooking(booking) {
  if (!db) return
  await runTransaction(db, async (transaction) => {
    const doctorSlot = doctorSlotRef(booking.doctorId, booking.date, booking.time)
    const patientSlot = patientSlotRef(booking.patientEmail, booking.date, booking.time)
    const [doctorSnapshot, doctorSlotSnapshot, patientSlotSnapshot] = await Promise.all([
      transaction.get(doctorRef(booking.doctorId)),
      transaction.get(doctorSlot),
      transaction.get(patientSlot),
    ])
    const doctor = doctorSnapshot.exists() ? doctorSnapshot.data() : null
    if (!doctor?.schedule) throw new Error('Doctor has not set working hours yet.')
    assertSlotAvailable(booking, doctor, [])
    if (doctorSlotSnapshot.exists()) {
      throw new Error('That doctor already has an appointment at this time. Choose another slot.')
    }
    if (patientSlotSnapshot.exists()) {
      throw new Error('This patient already has an appointment at this time.')
    }
    transaction.set(appointmentRef(booking.id), booking)
    transaction.set(doctorSlot, {
      bookingId: booking.id,
      doctorId: booking.doctorId,
      date: booking.date,
      time: booking.time,
    })
    transaction.set(patientSlot, {
      bookingId: booking.id,
      patientEmail: booking.patientEmail.toLowerCase(),
      date: booking.date,
      time: booking.time,
    })
  })
}

export async function updateBookingStatus(bookingId, status) {
  if (!db) return
  await runTransaction(db, async (transaction) => {
    const bookingSnapshot = await transaction.get(appointmentRef(bookingId))
    if (!bookingSnapshot.exists()) throw new Error('Appointment could not be found.')
    const booking = bookingSnapshot.data()
    if (status === 'Confirmed') {
      const doctorSnapshot = await transaction.get(doctorRef(booking.doctorId))
      const doctor = doctorSnapshot.exists() ? doctorSnapshot.data() : defaultDoctors.find((item) => item.id === booking.doctorId)
      assertSlotAvailable(booking, doctor, [])
    }
    transaction.update(appointmentRef(bookingId), { status, updatedAt: new Date().toISOString() })
    if (['Cancelled', 'Declined'].includes(status)) {
      transaction.delete(doctorSlotRef(booking.doctorId, booking.date, booking.time))
      transaction.delete(patientSlotRef(booking.patientEmail, booking.date, booking.time))
    }
  })
}
