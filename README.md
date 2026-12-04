# CareFlow React

Doctor appointment booking app built with React, Firebase Authentication, Cloud Firestore, Tailwind CSS, shadcn/ui, and Unsplash doctor photography.

## Run locally

```bash
npm install
npm run dev
npm test
npm run build
```

Without Firebase credentials, the app runs in patient demo mode and saves clinic data in this browser's local storage. Doctor and receptionist accounts require Firebase Authentication and administrator-created Firestore profiles.

## Connect Firebase

1. Create a Firebase project and enable Email/Password Authentication and Cloud Firestore.
2. After creating the default Cloud Firestore database in Firebase Console, copy `.env.example` to `.env.local` and add your Firebase web app configuration. The local configuration file is ignored by Git.
3. Publish the rules from `firestore.rules` in Firebase Console → Firestore Database → Rules.
4. Restart the Vite server.
5. Create patient accounts from the sign-in page. On the first receptionist sign-in, any missing doctor profiles are added to Firestore's `doctors` collection automatically.

Only patient accounts can self-register when Firebase is configured. To provision staff with the included script, copy `.env.seed.example` to `.env.seed`, enter the Firebase Admin SDK credentials and staff account details, then run `npm run seed:staff`. This creates or updates the four doctor accounts and profiles and the receptionist profile. Existing staff passwords are reset to the values in `.env.seed`, so keep that file private and never commit it.

Alternatively, create staff Firebase Auth accounts manually and add `users/{uid}` documents with `role: "receptionist"` or `role: "doctor"`. For doctors, set `doctorId` to one of `sarah-mitchell`, `james-wilson`, `emily-chen`, or `daniel-hayes`. This prevents users from granting themselves staff access.

## Appointment workflow

1. A doctor signs in and publishes weekly days and working hours.
2. Until hours are published, the receptionist and patients cannot request that doctor's times.
3. A patient requests one free 15-minute slot. A receptionist can also create a request for a patient.
4. Pending requests reserve both the doctor's slot and the patient's time. Firestore transactions and slot-lock documents prevent concurrent double-booking.
5. The receptionist confirms or declines the request. Patients see a confirmation message and status in **My appointments**.
6. Patients can cancel pending or confirmed appointments. The slot is released for new requests.

New Firestore doctor profiles start without published hours. Setting `VITE_SEED_DEMO_DATA=true` is an explicit demo-only exception that also seeds demo schedules and appointments.

## Firestore data

- `users/{uid}` stores the account name, role, and optional doctor ID.
- `doctors/{doctorId}` stores the complete doctor profile and published schedule. These profiles show on the patient's **Find a doctor** page, the receptionist overview, and the assigned doctor's working-hours page.
- `appointments/{appointmentId}` stores one 15-minute booking.
- `appointmentSlots/{doctorId_date_time}` and `patientSlotLocks/{email_date_time}` are transaction locks that prevent conflicting bookings.

## Retool

Retool is not connected in this workspace because no Retool workspace or resource credentials were provided. Receptionist review and confirmation currently work in the React app. When Retool access is available, connect it to these Firestore collections and keep the published Firestore rules enabled.
