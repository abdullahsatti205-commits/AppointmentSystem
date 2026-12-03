import test from 'node:test'
import assert from 'node:assert/strict'
import {
  appointmentsForUser,
  isAppointmentListPage,
  navigationForRole,
  notificationCountForUser,
  visibleAppointmentsForUser,
} from './appConditions.js'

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
