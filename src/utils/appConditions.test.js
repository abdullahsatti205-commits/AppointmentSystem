import test from 'node:test'
import assert from 'node:assert/strict'
import {
  appointmentsForUser,
  appPageFromPath,
  appPathForPage,
  isPageAvailableForRole,
  isAppointmentListPage,
  navigationForRole,
  notificationCountForUser,
  visibleAppointmentsForUser,
} from './appConditions.js'
import { restoreSavedArray } from './clinicUi.js'
import { mergeDoctorProfile } from './doctorProfiles.js'

const appointments = [
  { id: 'later', patientEmail: 'patient@example.com', doctorId: 'doctor-1', patientName: 'Sam', doctorName: 'Dr One', status: 'Confirmed', date: '2026-12-02', time: '10:00' },
  { id: 'pending', patientEmail: 'other@example.com', doctorId: 'doctor-1', patientName: 'Alex', doctorName: 'Dr One', status: 'Pending', date: '2026-12-01', time: '09:00' },
  { id: 'declined', patientEmail: 'other@example.com', doctorId: 'doctor-2', patientName: 'Lee', doctorName: 'Dr Two', status: 'Declined', date: '2026-12-01', time: '08:00' },
]

test('appointment lists respect the selected role, search, and status filters', () => {
  const patient = { role: 'patient', email: 'patient@example.com' }
  assert.deepEqual(visibleAppointmentsForUser(appointments, patient, null, '').map(({ id }) => id), ['later'])

  const receptionist = { role: 'receptionist' }
  assert.deepEqual(visibleAppointmentsForUser(appointments, receptionist, null, 'alex').map(({ id }) => id), ['pending'])
})

test('navigation and notification counts follow the active role', () => {
  assert.deepEqual(navigationForRole('patient').map(({ id }) => id), ['dashboard', 'doctors', 'appointments'])
  assert.deepEqual(navigationForRole('doctor').map(({ id }) => id), ['dashboard', 'schedule', 'appointments'])
  assert.deepEqual(navigationForRole('receptionist').map(({ id }) => id), ['dashboard', 'overview', 'requests', 'doctors'])
  assert.equal(notificationCountForUser(appointments, 'patient', [appointments[0]]), 1)
  assert.equal(notificationCountForUser(appointments, 'receptionist', []), 1)
})

test('appointment list route is limited to role-specific pages', () => {
  assert.equal(isAppointmentListPage('patient', 'appointments'), true)
  assert.equal(isAppointmentListPage('receptionist', 'requests'), true)
  assert.equal(isAppointmentListPage('doctor', 'requests'), false)
  assert.equal(appointmentsForUser(appointments, { role: 'doctor' }, 'doctor-1').length, 2)
})

test('page paths can be restored directly, including doctor profiles', () => {
  assert.deepEqual(appPageFromPath('/settings'), { page: 'settings', profileDoctorId: null })
  assert.deepEqual(appPageFromPath('/doctors/james-wilson'), { page: 'doctors', profileDoctorId: 'james-wilson' })
  assert.equal(appPathForPage('doctors', 'james-wilson'), '/doctors/james-wilson')
  assert.equal(appPathForPage('home'), '/')
})

test('private page availability follows the signed-in role', () => {
  assert.equal(isPageAvailableForRole('patient', 'doctors'), true)
  assert.equal(isPageAvailableForRole('doctor', 'schedule'), true)
  assert.equal(isPageAvailableForRole('doctor', 'doctors'), false)
  assert.equal(isPageAvailableForRole('receptionist', 'settings'), true)
})

test('an intentionally empty saved appointment list stays empty after reload', () => {
  assert.deepEqual(restoreSavedArray([], ['demo-appointment']), [])
  assert.deepEqual(restoreSavedArray(null, ['demo-appointment']), ['demo-appointment'])
})

test('Firestore doctor profiles stay unpublished until a schedule is stored', () => {
  const defaultProfile = { id: 'doctor-1', name: 'Dr One', schedule: { days: [0, 1, 2, 3, 4, 5, 6], start: '09:00', end: '17:00' } }
  assert.equal(mergeDoctorProfile(defaultProfile, null).schedule, null)
  assert.equal(mergeDoctorProfile(defaultProfile, { schedule: null }).schedule, null)
  assert.deepEqual(
    mergeDoctorProfile(defaultProfile, { schedule: { days: [1, 2, 3, 4, 5], start: '10:00', end: '16:00' } }).schedule,
    { days: [1, 2, 3, 4, 5], start: '10:00', end: '16:00' },
  )
})
