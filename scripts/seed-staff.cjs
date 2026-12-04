
const admin = require('firebase-admin')

const required = [
  'FIREBASE_PROJECT_ID',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_PRIVATE_KEY',
  'SARAH_EMAIL',
  'JAMES_EMAIL',
  'EMILY_EMAIL',
  'DANIEL_EMAIL',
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

const doctorProfiles = [
  {
    id: 'sarah-mitchell',
    name: 'Dr. Sarah Mitchell',
    emailKey: 'SARAH_EMAIL',
    specialty: 'Cardiology',
    experience: '12 years experience',
    focus: 'Heart health and preventive cardiology',
    bio: 'Dr. Mitchell focuses on heart health, long-term prevention, and helping patients understand and manage cardiovascular symptoms.',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=640&q=85',
    color: 'sage',
  },
  {
    id: 'james-wilson',
    name: 'Dr. James Wilson',
    emailKey: 'JAMES_EMAIL',
    specialty: 'Neurology',
    experience: '9 years experience',
    focus: 'Neurological symptoms and migraine care',
    bio: 'Dr. Wilson assesses neurological concerns, recurring headaches, and nerve-related symptoms with a practical, patient-first approach.',
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=640&q=85',
    color: 'blue',
  },
  {
    id: 'emily-chen',
    name: 'Dr. Emily Chen',
    emailKey: 'EMILY_EMAIL',
    specialty: 'Dermatology',
    experience: '8 years experience',
    focus: 'Skin, hair, and common skin conditions',
    bio: 'Dr. Chen provides care for everyday skin concerns, rashes, acne, and ongoing skin conditions while helping patients build a suitable care plan.',
    image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=640&q=85',
    color: 'lavender',
  },
  {
    id: 'daniel-hayes',
    name: 'Dr. Daniel Hayes',
    emailKey: 'DANIEL_EMAIL',
    specialty: 'Orthopedics',
    experience: '15 years experience',
    focus: 'Joint, muscle, and mobility care',
    bio: 'Dr. Hayes treats joint and muscle concerns, sports injuries, and mobility problems, with an emphasis on recovery and everyday movement.',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=640&q=85',
    color: 'sand',
  },
]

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
  const receptionistEmail = process.env.RECEPTIONIST_EMAIL
    .trim()
    .toLowerCase()

  const receptionistUser = await ensureAuthUser(
    receptionistEmail,
    process.env.RECEPTIONIST_PASSWORD,
    process.env.RECEPTIONIST_NAME || 'Clinic Receptionist'
  )

  for (const profile of doctorProfiles) {
    const doctorEmail = process.env[profile.emailKey].trim().toLowerCase()
    const doctorUser = await ensureAuthUser(
      doctorEmail,
      process.env.DOCTOR_PASSWORD,
      profile.name
    )

    const { emailKey: _emailKey, ...doctorProfile } = profile
    await db.collection('doctors').doc(profile.id).set(
      {
        ...doctorProfile,
        schedule: null,
        createdAt: now,
        updatedAt: now,
      },
      { merge: true }
    )

    await db.collection('users').doc(doctorUser.uid).set(
      {
        role: 'doctor',
        name: profile.name,
        doctorId: profile.id,
        email: doctorEmail,
        updatedAt: now,
      },
      { merge: true }
    )

    console.log(`Prepared doctor login: ${profile.name} - ${doctorEmail}`)
  }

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
  console.log('Doctor logins use DOCTOR_PASSWORD.')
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
