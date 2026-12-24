import type { PatientProfile } from '@/services/reportSubmissions'

export function isValidReportPhone(value: string) {
  const phone = value.trim()
  return !phone || /^\+?[0-9][0-9\s\-()]{6,19}$/.test(phone)
}

// The portal uses the email as its contact key when no phone was submitted.
// Keep that key intact for account actions and derive separate display fields.
export function profileForDisplay(profile?: PatientProfile) {
  if (!profile) return
  const contact = profile.contact?.trim() || ''
  const isEmail = contact.includes('@')
  return {
    ...profile,
    phone: isEmail || !contact ? '—' : contact,
    email: profile.email?.trim() || (isEmail ? contact : ''),
  }
}
