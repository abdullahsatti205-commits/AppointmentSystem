
const admin = require('firebase-admin')

const required = [
  'FIREBASE_PROJECT_ID',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_PRIVATE_KEY',
  'DOCTOR_EMAIL',
  'DOCTOR_PASSWORD',
  'RECEPTIONIST_EMAIL',
  'RECEPTIONIST_PASSWORD',
]

const missing = required.filter(
  (key) => !process.env[key] || !process.env[key].trim()
)

if (missing.length) {
  console.error(`Missing .env.seed values: ${missing.join(', ')}`)
  process.exit(1)
}

const projectId = process.env.FIREBASE_PROJECT_ID.trim()
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL.trim()

// Normalize Firebase private key
const privateKey = process.env.FIREBASE_PRIVATE_KEY
  .trim()
  .replace(/^["']|["']$/g, '')
  .replace(/\\n/g, '\n')
  .replace(/\r\n/g, '\n')
  .trim()

// Validate private key before connecting
if (
  !privateKey.includes('-----BEGIN PRIVATE KEY-----') ||
  !privateKey.includes('-----END PRIVATE KEY-----')
) {
  console.error(
    'Invalid Firebase private key. Copy the complete private_key value from your Firebase Admin SDK JSON file.'
  )
  process.exit(1)
}

admin.initializeApp({
  credential: admin.credential.cert({
    projectId,
    clientEmail,
    privateKey,
  }),
})

const db = admin.firestore()
const auth = admin.auth()

const doctorProfile = {
  id: process.env.DOCTOR_PROFILE_ID || 'sarah-mitchell',
  name: process.env.DOCTOR_NAME || 'Dr. Sarah Mitchell',
  specialty: 'Cardiology',
  experience: '12 years experience',
  focus: 'Heart health and preventive cardiology',
  bio: 'Cardiology specialist profile for the CareFlow clinic.',
  image:
    'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=640&q=85',
  color: 'sage',
  schedule: {
    days: [1, 2, 3, 4, 5],
    start: '09:00',
    end: '17:00',
  },
}

async function ensureAuthUser(email, password, displayName) {
  let user

  try {
    user = await auth.getUserByEmail(email)

    user = await auth.updateUser(user.uid, {
      password,
      displayName,
      disabled: false,
    })

    console.log(`Updated Auth account: ${email}`)
  } catch (error) {
    if (error.code !== 'auth/user-not-found') {
      throw error
    }

    user = await auth.createUser({
      email,
      password,
      displayName,
      emailVerified: false,
    })

    console.log(`Created Auth account: ${email}`)
  }

  return user
}

async function seedStaff() {
  const now = new Date().toISOString()

  const doctorEmail = process.env.DOCTOR_EMAIL.trim().toLowerCase()
  const receptionistEmail = process.env.RECEPTIONIST_EMAIL
    .trim()
    .toLowerCase()

  const doctorUser = await ensureAuthUser(
    doctorEmail,
    process.env.DOCTOR_PASSWORD,
    process.env.DOCTOR_NAME || 'Dr. Sarah Mitchell'
  )

  const receptionistUser = await ensureAuthUser(
    receptionistEmail,
    process.env.RECEPTIONIST_PASSWORD,
    process.env.RECEPTIONIST_NAME || 'Clinic Receptionist'
  )

  // Create or update doctor profile
  await db.collection('doctors').doc(doctorProfile.id).set(
    {
      ...doctorProfile,
      createdAt: now,
      updatedAt: now,
    },
    { merge: true }
  )

  // Create or update doctor user profile
  await db.collection('users').doc(doctorUser.uid).set(
    {
      role: 'doctor',
      name: process.env.DOCTOR_NAME || 'Dr. Sarah Mitchell',
      doctorId: doctorProfile.id,
      email: doctorEmail,
      updatedAt: now,
    },
    { merge: true }
  )

  // Create or update receptionist user profile
  await db.collection('users').doc(receptionistUser.uid).set(
    {
      role: 'receptionist',
      name: process.env.RECEPTIONIST_NAME || 'Clinic Receptionist',
      email: receptionistEmail,
      updatedAt: now,
    },
    { merge: true }
  )

  console.log('\nCareFlow staff accounts are ready!')
  console.log(`Doctor login: ${doctorEmail}`)
  console.log(`Receptionist login: ${receptionistEmail}`)
  console.log('Use the passwords entered in .env.seed.')
  console.log('Do not share your .env.seed file.')
}

seedStaff()
  .catch((error) => {
    console.error('\nStaff seeding failed:', error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    if (admin.apps.length) {
      await admin.app().delete()
    }
  })
