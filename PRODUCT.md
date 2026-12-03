# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Patients who want to find a doctor and request clinic appointments.
- Doctors who manage their working hours and assigned appointments.
- Receptionists who coordinate clinic appointments.
- The product retains the existing patient, doctor, and receptionist roles; no additional role was requested.

## Product Purpose

Inferred from the existing project and confirmed role requirements: CareFlow helps patients and clinic staff coordinate doctor appointments through one web application.

## Operating Context

- Patients can create an account and request appointments.
- Doctor and receptionist accounts are provisioned by the clinic using the existing trusted staff-seeding workflow.
- Doctors manage their schedule and see appointments assigned to their doctor profile.
- Receptionists review booking requests and coordinate appointments.

## Capabilities and Constraints

- The existing application uses React, Firebase Authentication, and Cloud Firestore.
- Preserve the three existing roles: `patient`, `doctor`, and `receptionist`.
- Patient self-registration is allowed; staff self-registration is not.
- The user has not yet specified any changes to the existing role-specific appointment permissions. Keep those permissions until clarified.
- The requested application areas are a public home page, a role-specific dashboard, and settings.
- The requested interface language is English. Explain implementation phases in Roman Urdu.
- Staff account credentials and Firebase Admin private keys must remain in local trusted configuration and must never be embedded in the browser app or shared in chat.

## Evidence on Hand

- Existing workflows and role rules: `README.md`, `README-CAREflow-UPDATED.md`, `firestore.rules`, and `src/clinicStore.js`.
- The existing project includes Unsplash image URLs in `src/pages/Home.jsx` and the sign-in interface.
- No customer testimonials, clinic claims, or patient outcome evidence were provided; do not invent them.

## Product Principles

- Preserve clear separation between patient, doctor, and receptionist access.
- Keep patient signup self-service and restrict staff account creation to a trusted provisioning path.
- Coordinate appointments with clear ownership and request status.
