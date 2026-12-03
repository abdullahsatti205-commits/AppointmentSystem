import test from 'node:test'
import assert from 'node:assert/strict'
import { assertSlotAvailable } from '../src/bookingRules.js'

const doctor = {
  id: 'doctor-a',
  schedule: { days: [1], start: '09:00', end: '10:00' },
}

const appointment = (overrides = {}) => ({
  id: 'booking-1',
  doctorId: doctor.id,
  patientEmail: 'patient@example.com',
  date: '2030-01-07',
  time: '09:15',
  duration: 15,
  status: 'Pending',
  ...overrides,
})

const request = (overrides = {}) => ({
  id: 'booking-2',
  doctorId: doctor.id,
  patientEmail: 'other@example.com',
  date: '2030-01-07',
  time: '09:15',
  duration: 15,
  ...overrides,
})

test('requires a published schedule and a 15-minute slot inside working hours', () => {
  assert.throws(() => assertSlotAvailable(request(), { id: doctor.id }, [], '2030-01-01'), /working hours/)
  assert.doesNotThrow(() => assertSlotAvailable(request({ time: '09:45' }), doctor, [], '2030-01-01'))
  assert.throws(() => assertSlotAvailable(request({ time: '09:50' }), doctor, [], '2030-01-01'), /15-minute/)
  assert.throws(() => assertSlotAvailable(request({ time: '10:00' }), doctor, [], '2030-01-01'), /outside/)
})

test('blocks pending and confirmed double bookings but permits back-to-back slots', () => {
  assert.throws(() => assertSlotAvailable(request(), doctor, [appointment()], '2030-01-01'), /already has an appointment/)
  assert.throws(() => assertSlotAvailable(request(), doctor, [appointment({ status: 'Confirmed' })], '2030-01-01'), /already has an appointment/)
  assert.doesNotThrow(() => assertSlotAvailable(request({ time: '09:30' }), doctor, [appointment()], '2030-01-01'))
})

test('prevents one patient from having overlapping visits with different doctors', () => {
  const otherDoctorBooking = appointment({ doctorId: 'doctor-b', time: '09:00' })
  assert.throws(() => assertSlotAvailable(request({ patientEmail: 'patient@example.com', time: '09:00' }), doctor, [otherDoctorBooking], '2030-01-01'), /already have an appointment/)
})

test('cancelled and declined appointments release the slot', () => {
  assert.doesNotThrow(() => assertSlotAvailable(request(), doctor, [
    appointment({ status: 'Cancelled' }),
    appointment({ id: 'booking-3', status: 'Declined' }),
  ], '2030-01-01'))
})


test('rejects malformed dates, impossible dates and invalid clock times', () => {
  assert.throws(() => assertSlotAvailable(request({ date: '2030-02-30' }), doctor, [], '2030-01-01'), /valid date and time/)
  assert.throws(() => assertSlotAvailable(request({ date: '2030-99-99' }), doctor, [], '2030-01-01'), /valid date and time/)
  assert.throws(() => assertSlotAvailable(request({ time: '29:15' }), doctor, [], '2030-01-01'), /valid date and time/)
  assert.throws(() => assertSlotAvailable(request({ time: '09:10' }), doctor, [], '2030-01-01'), /15-minute/)
})

test('rejects invalid doctor working-hour configuration', () => {
  assert.throws(() => assertSlotAvailable(request(), { schedule: { days: [], start: '09:00', end: '10:00' } }, [], '2030-01-01'), /valid working hours/)
  assert.throws(() => assertSlotAvailable(request(), { schedule: { days: [1], start: '25:00', end: '10:00' } }, [], '2030-01-01'), /valid working hours/)
})
