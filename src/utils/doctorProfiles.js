export function mergeDoctorProfile(defaultProfile, storedProfile) {
  return {
    ...defaultProfile,
    ...storedProfile,
    id: defaultProfile.id,
    schedule: storedProfile?.schedule ?? null,
  }
}
