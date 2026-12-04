import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import { Avatar, CareFlowMark } from './components'
import { AppointmentItem } from './components/AppointmentItem'
import { BookingDialog } from './components/BookingDialog'
import { DoctorCard } from './components/DoctorCard'
import { DoctorProfile } from './components/DoctorProfile'
import { Header } from './components/Header'
import { LoginScreen } from './components/LoginScreen'
import { ScheduleEditor } from './components/ScheduleEditor'
import { clockLabel, dateLabel, landingPage, localDate, readLocal, restoreSavedArray } from './utils/clinicUi'
import {
  appointmentsForUser,
  appPageFromPath,
  appPathForPage,
  isPageAvailableForRole,
  isAppointmentListPage,
  navigationForRole,
  notificationCountForUser,
  visibleAppointmentsForUser,
} from './utils/appConditions'
import { mergeDoctorProfile } from './utils/doctorProfiles'
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  LogOut,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react'
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { auth, db, firebaseConfigured, seedDemoData } from './firebase'
import { assertSlotAvailable } from './bookingRules'
import HomePage from './pages/Home'
import SettingsPage from './pages/Settings'
import {
  createBooking,
  defaultAppointments,
  defaultDoctors,
  saveDoctorSchedule,
  seedDemoAppointments,
  seedDoctorProfiles,
  updateBookingStatus,
  watchClinic,
} from './clinicStore'

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const route = appPageFromPath(location.pathname)
  const activePage = route.page
  const selectedProfileDoctorId = route.profileDoctorId
  const authActionInProgress = useRef(false)
  const [user, setUser] = useState(() => firebaseConfigured ? null : readLocal('careflow-session', null))
  const [authReady, setAuthReady] = useState(!firebaseConfigured)
  const [doctors, setDoctors] = useState(() => {
    if (firebaseConfigured) return defaultDoctors.map((doctor) => mergeDoctorProfile(doctor, null))
    const storedDoctors = readLocal('careflow-doctors', [])
    const byId = new Map(storedDoctors.map((doctor) => [doctor.id, doctor]))
    return defaultDoctors.map((doctor) => {
      const stored = byId.get(doctor.id)
      return { ...doctor, ...stored, schedule: stored?.schedule || doctor.schedule }
    })
  })
  const [appointments, setAppointments] = useState(() => {
    const stored = readLocal('careflow-appointments', null)
    if (firebaseConfigured) return []
    return restoreSavedArray(stored, defaultAppointments)
  })
  const [firestoreSlots, setFirestoreSlots] = useState([])
  const [clinicReady, setClinicReady] = useState(!firebaseConfigured)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [bookingError, setBookingError] = useState('')
  const [actionError, setActionError] = useState('')
  const [toast, setToast] = useState('')
  const [busy, setBusy] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [query, setQuery] = useState('')
  const navigateToPage = useCallback((page, profileDoctorId, replace = false) => {
    navigate(appPathForPage(page, profileDoctorId), { replace })
  }, [navigate])

  useEffect(() => {
    if (!firebaseConfigured) return undefined
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null)
        setAuthReady(true)
        return
      }
      if (authActionInProgress.current) {
        setAuthReady(true)
        return
      }
      try {
        const profile = await getDoc(doc(db, 'users', firebaseUser.uid))
        if (!profile.exists()) {
          setLoginError('Your account profile could not be found. Please ask the clinic administrator to set it up.')
          await signOut(auth)
          return
        }
        const profileData = profile.data()
        if (!['patient', 'doctor', 'receptionist'].includes(profileData.role)) {
          setLoginError('This account has an unsupported clinic role. Contact your clinic administrator.')
          await signOut(auth)
          return
        }
        if (profileData.role === 'doctor' && !profileData.doctorId) {
          setLoginError('This doctor account is missing its doctor profile assignment. Contact your clinic administrator.')
          await signOut(auth)
          return
        }
        setClinicReady(false)
        setUser({ ...profileData, uid: firebaseUser.uid, email: firebaseUser.email })
      } catch {
        setLoginError('Could not load your account. Check the Firebase connection and try again.')
      } finally {
        setAuthReady(true)
      }
    })
  }, [])

  useEffect(() => {
    if (!authReady) return
    if (!user) {
      if (!['home', 'login', 'signup'].includes(activePage)) navigateToPage('home', undefined, true)
      return
    }
    if (['home', 'login', 'signup'].includes(activePage) || !isPageAvailableForRole(user.role, activePage)) {
      navigateToPage(landingPage(user.role), undefined, true)
    }
  }, [activePage, authReady, navigateToPage, user])

  useEffect(() => {
    if (!firebaseConfigured || !user) return undefined
    return watchClinic(user, setDoctors, setAppointments, setFirestoreSlots, (error) => {
      if (error) {
        setClinicReady(false)
        setActionError('Could not sync clinic data. Check your connection and try again.')
      } else {
        setClinicReady(true)
        setActionError('')
      }
    })
  }, [user])

  useEffect(() => {
    if (!firebaseConfigured || user?.role !== 'receptionist') return
    const seedClinic = async () => {
      await seedDoctorProfiles(seedDemoData)
      if (seedDemoData) await seedDemoAppointments()
    }
    seedClinic().catch(() => {
      setActionError('Clinic demo data could not be added to Firebase. Publish the updated Firestore rules, then try again.')
    })
  }, [user])

  useEffect(() => {
    if (firebaseConfigured) return
    localStorage.setItem('careflow-doctors', JSON.stringify(doctors))
  }, [doctors])

  useEffect(() => {
    if (firebaseConfigured) return
    localStorage.setItem('careflow-appointments', JSON.stringify(appointments))
  }, [appointments])

  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(() => setToast(''), 5000)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const handleLogin = async ({ role, name, email, password, doctorId: selectedDoctorId, createAccount }) => {
    authActionInProgress.current = true
    setBusy(true)
    setLoginError('')
    let activeRole = role
    try {
      if (firebaseConfigured) {
        let credential
        if (createAccount && role !== 'patient') throw new Error('Only patient accounts can sign up publicly.')
        credential = createAccount
          ? await createUserWithEmailAndPassword(auth, email, password)
          : await signInWithEmailAndPassword(auth, email, password)

        const profileRef = doc(db, 'users', credential.user.uid)
        const currentProfile = await getDoc(profileRef)
        if (!currentProfile.exists() && !createAccount) {
          await signOut(auth)
          throw new Error('This account has no clinic profile yet. Ask your clinic administrator to set it up.')
        }
        const profile = currentProfile.exists()
          ? currentProfile.data()
          : { role: 'patient', name: name.trim(), doctorId: null }
        if (!['patient', 'doctor', 'receptionist'].includes(profile.role)) throw new Error('This account has an invalid clinic role. Contact your administrator.')
        if (profile.role === 'doctor' && !profile.doctorId) throw new Error('This doctor account is missing its doctor profile assignment. Contact your clinic administrator.')
        if (profile.role === 'doctor' && selectedDoctorId && profile.doctorId !== selectedDoctorId) {
          await signOut(auth)
          throw new Error('This account is not assigned to the selected doctor. Choose the correct doctor profile.')
        }
        if (createAccount && currentProfile.exists() && profile.role !== 'patient') throw new Error('Only patient accounts can sign up publicly.')
        if (!createAccount && profile.role !== role) {
          await signOut(auth)
          throw new Error(`This account is registered as ${profile.role}. Select the correct account type and sign in again.`)
        }
        if (!currentProfile.exists()) await setDoc(profileRef, profile)
        activeRole = profile.role
        setUser({ ...profile, uid: credential.user.uid, email: credential.user.email })
      } else {
        if (role !== 'patient') throw new Error('Staff accounts require Firebase authentication. Configure Firebase or sign in with a patient account in demo mode.')
        const demoUser = {
          uid: `patient-${email.toLowerCase()}`,
          role: 'patient',
          email: email.toLowerCase(),
          name: name.trim() || email.split('@')[0],
          doctorId: null,
        }
        localStorage.setItem('careflow-session', JSON.stringify(demoUser))
        setUser(demoUser)
        activeRole = demoUser.role
      }
      if (firebaseConfigured) setClinicReady(false)
      setAuthReady(true)
      navigateToPage(landingPage(activeRole))
    } catch (error) {
      if (firebaseConfigured && auth.currentUser) {
        try { await signOut(auth) } catch { /* Keep the original sign-in error visible. */ }
      }
      const firebaseErrorMessages = {
        'auth/invalid-credential': 'Email or password is incorrect.',
        'auth/invalid-email': 'Enter a valid email address.',
        'auth/email-already-in-use': 'An account already uses this email. Sign in instead.',
        'auth/weak-password': 'Choose a stronger password with at least 6 characters.',
        'auth/network-request-failed': 'Could not reach the clinic service. Check your connection and try again.',
        'auth/too-many-requests': 'Too many attempts. Wait a little before trying again.',
        'auth/operation-not-allowed': 'Email/password sign-in is disabled in Firebase. Enable it in Firebase Authentication → Sign-in method.',
        'auth/configuration-not-found': 'Firebase Authentication is not configured yet. Enable Email/Password sign-in in Firebase Console.',
        'auth/invalid-api-key': 'Firebase configuration is invalid. Check the API key in .env.local.',
        'auth/app-not-authorized': 'This website is not authorized for the configured Firebase project. Check Firebase Authentication settings.',
        'not-found': 'Cloud Firestore has not been set up for this Firebase project yet. Create the default database, then try again.',
        'failed-precondition': 'Cloud Firestore is not ready for this project. Create the default database, then try again.',
        'unavailable': 'Cloud Firestore is unavailable. Confirm that the default database has been created, then try again.',
        'permission-denied': 'Firebase access was denied. Publish the Firestore rules and check this account’s role.',
      }
      const missingProfileMessage = 'This account has no clinic profile yet. Ask your clinic administrator to set it up.'
      const knownMessage = error.message && (
        error.message === missingProfileMessage
        || error.message.startsWith('This account is registered as ')
        || error.message.startsWith('Only patient accounts')
        || error.message.startsWith('Staff accounts require Firebase')
        || error.message.startsWith('This doctor account is missing its doctor profile assignment')
      )
      setLoginError(knownMessage
        ? error.message
        : firebaseConfigured
          ? firebaseErrorMessages[error.code] || 'Could not sign in. Check your connection and try again.'
          : error.message || 'Could not sign in. Please check the form and try again.')
    } finally {
      authActionInProgress.current = false
      setBusy(false)
    }
  }

  const handleSignOut = async () => {
    if (firebaseConfigured) await signOut(auth)
    localStorage.removeItem('careflow-session')
    setUser(null)
    if (firebaseConfigured) {
      setDoctors(defaultDoctors)
      setAppointments([])
      setFirestoreSlots([])
    }
    setClinicReady(!firebaseConfigured)
    setLoginError('')
    setActionError('')
    setToast('')
    setQuery('')
    navigateToPage('home')
  }

  const submitBooking = async ({ doctor, date, time, reason, patientName, patientEmail }) => {
    setBusy(true)
    setBookingError('')
    const booking = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      doctorId: doctor.id,
      doctorName: doctor.name,
      patientName: user.role === 'receptionist' ? patientName.trim() : user.name,
      patientEmail: user.role === 'receptionist' ? patientEmail.trim().toLowerCase() : user.email,
      date,
      time,
      duration: 15,
      reason: reason.trim(),
      status: 'Pending',
      createdAt: new Date().toISOString(),
    }
    try {
      assertSlotAvailable(booking, doctor, appointments)
      if (firebaseConfigured) await createBooking(booking)
      else setAppointments((current) => [...current, booking])
      setSelectedDoctor(null)
      setToast(`Request created for ${booking.patientName}. ${doctor.name} · ${dateLabel(date)} at ${clockLabel(time)}. Confirm it from appointment requests.`)
    } catch (error) {
      setBookingError(error.message || 'Could not request the appointment. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleScheduleSave = async (doctor, schedule) => {
    if (!clinicReady) {
      setActionError('Clinic data is still loading. Please try again in a moment.')
      return
    }
    setBusy(true)
    setActionError('')
    try {
      const affected = appointments.some((appointment) => {
        if (appointment.doctorId !== doctor.id || !['Pending', 'Confirmed'].includes(appointment.status)) return false
        const day = new Date(`${appointment.date}T12:00:00`).getDay()
        const start = appointment.time
        const endMinutes = Number(start.slice(0, 2)) * 60 + Number(start.slice(3)) + 15
        const end = `${String(Math.floor(endMinutes / 60)).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`
        return !schedule.days.includes(day) || start < schedule.start || end > schedule.end
      })
      if (affected) {
        setActionError('These hours would invalidate a pending or confirmed appointment. Resolve the affected appointment first.')
        return
      }
      if (firebaseConfigured) await saveDoctorSchedule(doctor.id, schedule)
      else setDoctors((current) => current.map((item) => item.id === doctor.id ? { ...item, schedule } : item))
      setToast(`${doctor.name}’s working hours are now published. Reception can schedule 15-minute appointments.`)
    } catch (error) {
      setActionError(error.message || 'Could not save working hours.')
    } finally {
      setBusy(false)
    }
  }

  const handleAppointmentStatus = async (appointment, status) => {
    setActionError('')
    try {
      if (firebaseConfigured) await updateBookingStatus(appointment.id, status)
      else setAppointments((current) => current.map((item) => item.id === appointment.id ? { ...item, status, updatedAt: new Date().toISOString() } : item))
      if (status === 'Confirmed') setToast(`Appointment confirmed. ${appointment.patientName} will see the confirmation in their account.`)
      if (status === 'Declined') setToast('The appointment request was declined.')
      if (status === 'Cancelled') setToast('Appointment cancelled. This 15-minute slot is available again.')
    } catch (error) {
      setActionError(error.message || 'Could not update the appointment.')
    }
  }

  const currentDoctor = doctors.find((doctor) => doctor.id === user?.doctorId) || doctors[0]
  const selectedProfileDoctor = doctors.find((doctor) => doctor.id === selectedProfileDoctorId)
  const visibleAppointments = visibleAppointmentsForUser(appointments, user, currentDoctor?.id, query)
  const userAppointments = appointmentsForUser(appointments, user, currentDoctor?.id)
  const bookedSlots = firebaseConfigured
    ? firestoreSlots
    : appointments.filter((item) => ['Pending', 'Confirmed'].includes(item.status)).map(({ doctorId, date, time }) => ({ doctorId, date, time }))

  if (import.meta.env.PROD && !firebaseConfigured) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f2f6f3] px-5 text-[#1b3326]">
        <section className="max-w-lg rounded-2xl border border-[#dce9df] bg-white p-8 shadow-sm">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#fff4df] px-3 py-1.5 text-xs font-semibold text-[#805a13]">
            <ShieldCheck size={14} /> Firebase setup required
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Clinic sign-in is unavailable.</h1>
          <p className="mt-3 text-sm leading-6 text-[#6e7d73]">
            This production build is missing Firebase web configuration. Add the required VITE_FIREBASE_* values to the deployment environment and publish a new build. Demo patient accounts are available only during local development.
          </p>
        </section>
      </main>
    )
  }

  if (!user) return activePage === 'home'
    ? <HomePage onLogin={() => { setLoginError(''); navigateToPage('login') }} onSignup={() => { setLoginError(''); navigateToPage('signup') }} />
    : <LoginScreen onLogin={handleLogin} busy={busy} error={loginError} initialSignup={activePage === 'signup'} demoMode={!firebaseConfigured} onBack={() => navigateToPage('home')} onSignupChange={(isSignup) => navigateToPage(isSignup ? 'signup' : 'login')} />

  const nav = navigationForRole(user.role)
  const pendingCount = notificationCountForUser(appointments, user.role, userAppointments)

  return (
    <div className="min-h-screen bg-[#eef3ef] text-[#1c2b22]">
      {mobileNavOpen && <button className="fixed inset-0 z-30 bg-[#10251a]/35 lg:hidden" aria-label="Close menu" onClick={() => setMobileNavOpen(false)} />}
      <aside className={`careflow-sidebar fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-[#dfe7e2] bg-[#fbfcfb] shadow-[8px_0_30px_rgba(29,70,48,.025)] transition-transform lg:translate-x-0 ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-[76px] items-center gap-3 px-5">
          <CareFlowMark className="h-10 w-10 rounded-xl" />
          <div><p className="font-bold tracking-tight text-[#193e2c]">CareFlow</p><p className="text-[11px] text-[#829087]">Clinic appointments</p></div>
        </div>
        <div className="mx-4 mt-4 rounded-xl bg-[#f0f5f1] p-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#79877e]">Signed in as</p>
          <p className="mt-1 truncate text-sm font-bold text-[#294133]">{user.name}</p>
          <p className="mt-0.5 text-xs capitalize text-[#748279]">{user.role}</p>
        </div>
        <nav className="mt-6 flex-1 px-3">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[#89958d]">Workspace</p>
          {[...nav, { id: 'settings', label: 'Settings', icon: ShieldCheck }].map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => { navigateToPage(id); setMobileNavOpen(false); setActionError('') }} className={`mb-1 flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold transition ${activePage === id ? 'bg-[#e7f1ea] text-[#216846]' : 'text-[#66756c] hover:bg-[#f1f5f2]'}`}>
              <Icon size={17} />{label}
              {id === 'requests' && pendingCount > 0 && <span className="ml-auto rounded-full bg-[#dfede4] px-2 py-0.5 text-[10px] font-bold text-[#216846]">{pendingCount}</span>}
            </button>
          ))}
        </nav>
        <div className="border-t border-[#e7ece8] p-4">
          <p className="mb-3 text-[11px] leading-5 text-[#7a877f]">Appointments are 15 minutes. Pending requests hold their slot until confirmed, declined, or cancelled.</p>
          <button onClick={handleSignOut} className="flex h-10 w-full items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[#66756c] hover:bg-[#f1f5f2]"><LogOut size={16} /> Sign out</button>
        </div>
      </aside>

      <main className="lg:pl-[248px]">
        <Header user={user} onSignOut={handleSignOut} onNavigate={navigateToPage} activePage={selectedProfileDoctor ? 'doctorProfile' : activePage} notifications={pendingCount} setMobileNavOpen={setMobileNavOpen} />
        <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9">
          {toast && (
            <div role="status" className="careflow-toast mb-5 flex items-start gap-3 rounded-xl border border-[#cfe2d5] bg-[#edf6ef] p-4 text-sm leading-5 text-[#2b6041]">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" /><p className="flex-1">{toast}</p><button aria-label="Dismiss notification" onClick={() => setToast('')}><X size={16} /></button>
            </div>
          )}
          {actionError && activePage !== 'schedule' && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{actionError}</p>}

          {activePage === 'dashboard' && (
            <section>
              <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#548164]">Your workspace</p><h2 className="mt-2 text-3xl font-bold tracking-tight">Welcome, {user.name || user.role}.</h2><p className="mt-2 text-sm text-[#718077]">Your {user.role} dashboard brings your clinic activity together.</p></div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <Card className="rounded-2xl border-[#e0e8e2] shadow-none"><CardContent className="p-5"><p className="text-sm font-semibold text-[#77847c]">{user.role === 'receptionist' ? 'Pending requests' : 'Appointments'}</p><p className="mt-2 text-3xl font-bold">{user.role === 'receptionist' ? appointments.filter(item => item.status === 'Pending').length : userAppointments.length}</p><p className="mt-1 text-xs text-[#8a968e]">{user.role === 'patient' ? 'Your booking activity' : user.role === 'doctor' ? 'Assigned to your profile' : 'Waiting for review'}</p></CardContent></Card>
                <Card className="rounded-2xl border-[#e0e8e2] shadow-none"><CardContent className="p-5"><p className="text-sm font-semibold text-[#77847c]">Confirmed visits</p><p className="mt-2 text-3xl font-bold">{userAppointments.filter(item => item.status === 'Confirmed').length}</p><p className="mt-1 text-xs text-[#8a968e]">Current appointment records</p></CardContent></Card>
                <Card className="rounded-2xl border-[#e0e8e2] shadow-none"><CardContent className="p-5"><p className="text-sm font-semibold text-[#77847c]">Available doctors</p><p className="mt-2 text-3xl font-bold">{doctors.length}</p><p className="mt-1 text-xs text-[#8a968e]">Clinic care team</p></CardContent></Card>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">{user.role === 'patient' && <Button onClick={() => navigateToPage('doctors')} className="rounded-xl bg-[#246b4a] hover:bg-[#195739]">Find a doctor</Button>}{user.role === 'doctor' && <Button onClick={() => navigateToPage('schedule')} className="rounded-xl bg-[#246b4a] hover:bg-[#195739]">Manage working hours</Button>}{user.role === 'receptionist' && <Button onClick={() => navigateToPage('requests')} className="rounded-xl bg-[#246b4a] hover:bg-[#195739]">Review requests</Button>}<Button variant="outline" onClick={() => navigateToPage('settings')} className="rounded-xl">Account settings</Button></div>
            </section>
          )}

          {user.role === 'patient' && activePage === 'doctors' && (
            <>
              {selectedProfileDoctor ? (
                <DoctorProfile
                  doctor={selectedProfileDoctor}
                  role={user.role}
                  disabled={busy}
                  onBack={() => navigateToPage('doctors')}
                  onBook={(item) => { setBookingError(''); setSelectedDoctor(item) }}
                />
              ) : (
                <>
                  <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div><h2 className="text-2xl font-bold tracking-[-0.035em] text-[#1b2c22]">Care that fits your day.</h2><p className="mt-1.5 max-w-xl text-sm leading-6 text-[#718077]">Choose a specialist and request a 15-minute visit. Your clinic confirms the appointment before it’s final.</p></div>
                    <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#5c7264] ring-1 ring-[#e0e8e2]"><ShieldCheck size={15} className="text-[#37825a]" />Clinic confirmation required</div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {doctors.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} disabled={busy} onView={(item) => navigateToPage('doctors', item.id)} onBook={(item) => { setBookingError(''); setSelectedDoctor(item) }} />)}
                  </div>
                </>
              )}
            </>
          )}

          {user.role === 'doctor' && activePage === 'schedule' && (
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(300px,.9fr)]">
              <div>
                <h2 className="text-2xl font-bold tracking-[-0.035em]">Your availability, your call.</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#718077]">Publish the days and hours you see patients. Receptionists cannot book for you until working hours are set.</p>
                <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#dce7df] bg-[#edf5ef] p-3.5 text-sm text-[#466450]"><ShieldCheck size={19} className="shrink-0 text-[#348256]" />Reception booking stays locked until you publish your schedule.</div>
                <div className="mt-5"><ScheduleEditor doctor={currentDoctor} onSave={handleScheduleSave} busy={busy} error={actionError} clinicReady={clinicReady} /></div>
              </div>
              <Card className="h-fit overflow-hidden rounded-2xl border-[#e0e8e2] py-0 shadow-none">
                <img src={currentDoctor.image} alt={currentDoctor.name} className="h-56 w-full object-cover object-[center_28%]" />
                <CardContent className="p-5">
                  <p className="text-lg font-bold">{currentDoctor.name}</p><p className="mt-1 text-sm text-[#718077]">{currentDoctor.specialty} · {currentDoctor.experience}</p>
                  <div className="mt-4 flex items-center gap-2 text-sm text-[#607168]"><Clock3 size={16} />{currentDoctor.schedule ? `${currentDoctor.schedule.days.length} working days · ${clockLabel(currentDoctor.schedule.start)}–${clockLabel(currentDoctor.schedule.end)}` : 'No working hours published yet'}</div>
                </CardContent>
              </Card>
            </div>
          )}

          {user.role === 'receptionist' && activePage === 'overview' && (
            <>
              <div className="mb-6"><h2 className="text-2xl font-bold tracking-[-0.035em]">Clinic at a glance.</h2><p className="mt-1.5 text-sm text-[#718077]">Confirm patient requests after checking each doctor’s published hours.</p></div>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ['Pending requests', appointments.filter((item) => item.status === 'Pending').length, 'Need your review'],
                  ['Confirmed today', appointments.filter((item) => item.status === 'Confirmed' && item.date === localDate()).length, '15-minute visits'],
                  ['Doctors ready', doctors.filter((item) => item.schedule).length, `of ${doctors.length} with hours set`],
                ].map(([label, value, detail]) => <Card key={label} className="rounded-2xl border-[#e0e8e2] py-0 shadow-none"><CardContent className="p-5"><p className="text-sm font-semibold text-[#77847c]">{label}</p><p className="mt-2 text-3xl font-bold tracking-tight">{value}</p><p className="mt-1 text-xs text-[#8a968e]">{detail}</p></CardContent></Card>)}
              </div>
              <Card className="mt-5 rounded-2xl border-[#e0e8e2] shadow-none">
                <CardHeader className="pb-2"><CardTitle className="text-lg">Doctor availability</CardTitle><p className="text-sm text-[#77847c]">Doctors without published hours cannot be booked.</p></CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {doctors.map((doctor) => <div key={doctor.id} className="flex items-center gap-3 rounded-xl bg-[#f5f8f6] p-3"><Avatar doctor={doctor} className="h-10 w-10" /><div className="min-w-0"><p className="truncate text-sm font-bold">{doctor.name}</p><p className={`mt-0.5 text-xs ${doctor.schedule ? 'text-emerald-700' : 'text-amber-800'}`}>{doctor.schedule ? `${doctor.schedule.days.length} days · ${clockLabel(doctor.schedule.start)}–${clockLabel(doctor.schedule.end)}` : 'Hours not set'}</p></div></div>)}
                </CardContent>
              </Card>
              <Button onClick={() => navigateToPage('requests')} className="mt-5 rounded-xl bg-[#246b4a] hover:bg-[#195739]">Review appointment requests</Button>
            </>
          )}

          {user.role === 'receptionist' && activePage === 'doctors' && (
            <>
              {selectedProfileDoctor ? (
                <DoctorProfile
                  doctor={selectedProfileDoctor}
                  role={user.role}
                  disabled={busy}
                  onBack={() => navigateToPage('doctors')}
                  onBook={(item) => { setBookingError(''); setSelectedDoctor(item) }}
                />
              ) : (
                <>
                  <div className="mb-6"><h2 className="text-2xl font-bold tracking-[-0.035em]">Doctor working hours</h2><p className="mt-1.5 text-sm text-[#718077]">The doctor must publish hours before the reception team can confirm a request.</p></div>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{doctors.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} role={user.role} disabled={busy} onView={(item) => navigateToPage('doctors', item.id)} onBook={(item) => { setBookingError(''); setSelectedDoctor(item) }} />)}</div>
                </>
              )}
            </>
          )}

          {activePage === 'settings' && <SettingsPage user={user} onSave={async (name) => { if (firebaseConfigured) await updateDoc(doc(db, 'users', user.uid), { name }); else { const updated = { ...user, name }; localStorage.setItem('careflow-session', JSON.stringify(updated)); setUser(updated) } setUser((current) => ({ ...current, name })) }} />}

          {isAppointmentListPage(user.role, activePage) && (
            <>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div><h2 className="text-2xl font-bold tracking-[-0.035em]">{user.role === 'receptionist' ? 'Review and confirm requests.' : user.role === 'doctor' ? 'Your upcoming visits.' : 'Your appointments.'}</h2><p className="mt-1.5 text-sm text-[#718077]">{user.role === 'receptionist' ? 'Confirmations are sent to patients as soon as you approve a slot.' : 'Every visit is 15 minutes. Pending requests are not confirmed until the clinic reviews them.'}</p></div>
                {user.role === 'receptionist' && <div className="flex h-10 items-center gap-2 rounded-xl border border-[#dfe7e1] bg-white px-3"><Search size={15} className="text-[#849188]" /><input aria-label="Search appointments" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search bookings" className="w-36 bg-transparent text-sm outline-none" /></div>}
              </div>
              <Card className="overflow-hidden rounded-2xl border-[#e0e8e2] py-0 shadow-none">
                <CardContent className="p-0">
                  {visibleAppointments.length ? visibleAppointments.map((item) => (
                    <AppointmentItem key={item.id} appointment={item} doctor={doctors.find((doctor) => doctor.id === item.doctorId)} role={user.role} onStatus={handleAppointmentStatus} />
                  )) : <div className="px-5 py-14 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#edf3ef] text-[#518166]"><CalendarDays size={21} /></div><h3 className="mt-3 font-bold">{user.role === 'receptionist' ? 'No appointment requests yet' : 'No appointments yet'}</h3><p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[#77847c]">{user.role === 'patient' ? 'Choose a doctor and request an available 15-minute slot. Your clinic will confirm it here.' : 'New patient requests will appear here as soon as they are submitted.'}</p>{user.role === 'patient' && <Button onClick={() => navigateToPage('doctors')} className="mt-4 rounded-xl bg-[#246b4a] hover:bg-[#195739]">Find a doctor</Button>}</div>}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>

      {selectedDoctor && <BookingDialog doctor={selectedDoctor} user={user} appointments={appointments} bookedSlots={bookedSlots} onClose={() => setSelectedDoctor(null)} onSubmit={submitBooking} error={bookingError} busy={busy} />}
    </div>
  )
}

export default App
