# CareFlow updated project

This version adds a public Home page, a dedicated role-based Dashboard, a Settings page, and a patient-only public signup flow while retaining the existing appointment booking components and workflows.

## Requirements
- Node.js 24.12 or newer (required by the Firebase packages resolved by this lockfile)
- npm
- A Firebase project with Email/Password Authentication and Cloud Firestore enabled

## Run locally
1. Open this `Doctorappoinment` folder in VS Code.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` (or keep your existing `.env.local`) and check it contains your Firebase web app configuration (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`).
4. Run `npm run dev`.

## Account roles
- Patients: use **Patient sign up** on the public Home page. The app creates a Firebase Authentication account and a `users/{uid}` Firestore profile with role `patient`.
- Doctors and receptionists: public signup is deliberately unavailable. An administrator must create their accounts in Firebase Authentication, then create the matching Firestore document at `users/{AUTH_UID}`.

Doctor profile example:
```js
{
  role: "doctor",
  name: "Dr. Example",
  doctorId: "doctor-profile-id"
}
```

Receptionist profile example:
```js
{
  role: "receptionist",
  name: "Clinic Reception"
}
```

The `doctorId` for a doctor must match an existing doctor profile ID used by the clinic data. Do not let users choose or edit their own role. Create staff profiles only through a trusted administrator workflow / Firebase Console.

## Security
The existing `firestore.rules` file is retained. Review and publish it in Firebase Console → Firestore Database → Rules. Firestore rules are the security boundary; hiding a page in React is not sufficient security. The current rules allow users to create only their own patient profile and prevent a user from changing their role.

## Main additions
- `src/pages/Home.jsx` – public landing page (Unsplash imagery)
- `src/pages/Settings.jsx` – profile settings
- `src/components/LoginScreen.jsx` – role-aware sign-in UI, patient-only signup, and password visibility control
- `src/App.jsx` – auth flow, role dashboard entry and settings integration
- `src/utils/appConditions.js` – role-specific navigation with Dashboard entry

## Login behavior
- Choose Patient, Doctor, or Receptionist before signing in; the selected role is checked against the Firestore profile.
- Public signup is available only for patients. Staff accounts must be provisioned by an administrator.
- If the selected role does not match the stored account role, the app signs out and shows a clear message.
- Without Firebase configuration, only local development uses patient demo mode; the login screen labels this mode clearly. Production builds without Firebase configuration stop at a setup message instead of silently accepting demo accounts.

## GitHub and deployment
- GitHub Actions checks tests, lint, and the production build on pushes and pull requests.
- Netlify deploys commits from its connected GitHub repository. Set `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, and `VITE_FIREBASE_APP_ID` in the Netlify build environment; never put Firebase Admin credentials or staff passwords in `VITE_` variables.


## Reliability and validation updates
- The public Home page now has responsive desktop/mobile navigation and dedicated Services, How it works, For clinics, and Contact sections.
- Dashboard sections, sign-in, signup, settings, and doctor profiles use same-tab URLs, so navigation, browser back/forward, and page refresh restore the selected page.
- Demo-mode appointments and schedules persist in browser storage, including an intentionally empty appointment list. Firebase uses its persistent browser cache to retain previously synced records across reloads; new Firebase changes still require a working connection.
- Firebase sessions do not initialize from the browser's demo-mode local session.
- Authentication validates the stored clinic role and requires doctor accounts to be assigned a `doctorId`.
- Appointment validation rejects impossible calendar dates, malformed clock times, invalid working-hour schedules, and non-15-minute booking intervals.
- Signing out clears Firebase-loaded account data from the active screen. Demo-mode local clinic data is preserved.

## Important scope and security note
This version supports the existing three roles: `patient`, `doctor`, and `receptionist`. It does **not** add an Admin login or admin dashboard. A secure administrator workflow should be implemented with Firebase Admin SDK / trusted server-side provisioning (and, ideally, Firebase custom claims); adding an `admin` value only in client-side Firestore data would not be a secure admin system. Do not assign an admin role manually using the public patient signup flow.

## Runtime requirement
Use Node.js **24.12.0 or newer** with this project's current Firebase dependency lockfile. Older Node versions may show `EBADENGINE` warnings and can cause install/build issues.


## Seed doctor and receptionist login accounts

Doctor and receptionist sign-in is enabled in the login page, but they must be created in Firebase Authentication and assigned matching Firestore profiles before they can sign in. This project includes a trusted Firebase Admin SDK seed script that creates/updates both accounts and their Firestore role profiles in one operation.

1. In Firebase Console, open **Project settings → Service accounts** and generate a private key for a service account with permission to manage Firebase Authentication and Firestore.
2. Copy `.env.seed.example` to `.env.seed`.
3. Fill in the Firebase project ID, service-account email, and the complete `private_key` from the downloaded Admin SDK JSON, plus the doctor/receptionist emails and strong unique passwords. Keep the key's line breaks as literal `\n` sequences inside the quoted `.env.seed` value; do not use a truncated/example key. Set `DOCTOR_PROFILE_ID` to an existing doctor ID from the clinic's doctor list; the default is `sarah-mitchell`.
4. Run `npm install` so the `firebase-admin` dependency is installed.
5. Run `npm run seed:staff` once from this project folder.
6. In CareFlow, choose **Doctor** or **Receptionist** on the login screen and use the corresponding email/password from `.env.seed`.

The script is safe to re-run for the same email addresses, but it will reset those staff passwords to the values in `.env.seed` each time. Do not run it casually after staff have changed their passwords. It creates a doctor profile for `DOCTOR_PROFILE_ID` and links the doctor Auth UID to `users/{uid}` with role `doctor`; it creates the receptionist Auth account and `users/{uid}` profile with role `receptionist`.

**Security:** `.env.seed` contains a Firebase Admin private key and staff passwords. Never upload it, commit it to Git, or put it in `src/` or any `VITE_` variable. The seed script runs only on your local trusted machine and uses Admin SDK credentials; never bundle Admin SDK credentials into the browser app. Rotate the service-account key and seeded passwords if they are exposed. Patients continue to self-register publicly; staff signup remains disabled.
