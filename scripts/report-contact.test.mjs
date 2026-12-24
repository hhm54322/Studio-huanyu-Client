import assert from 'node:assert/strict'
import test from 'node:test'
import { isValidReportPhone, profileForDisplay } from '../src/utils/reportContact.ts'

test('reports allow an empty phone and still validate supplied numbers', () => {
  for (const phone of ['', '   ', '+12025550123', ' +1 (202) 555-0123 ']) {
    assert.equal(isValidReportPhone(phone), true, phone)
  }
  for (const phone of ['123', 'invalid', 'qa@example.com', '++12025550123']) {
    assert.equal(isValidReportPhone(phone), false, phone)
  }
})

test('an email contact appears only as email, without changing the underlying profile', () => {
  const email = 'qa@example.com'
  const profile = Object.freeze({ name: 'QA', country: 'MY', need: 'other', contact: email, email })
  assert.deepEqual(profileForDisplay(profile), { ...profile, phone: '—' })
  assert.equal(profileForDisplay({ ...profile, email: '' }).email, email)
  assert.equal(profileForDisplay({ ...profile, email: 'new@example.com' }).email, 'new@example.com')
})

test('profiles preserve actual phone numbers and tolerate missing fields in old records', () => {
  const profile = { contact: '+12025550123', email: 'qa@example.com' }
  assert.equal(profileForDisplay(profile).phone, profile.contact)
  assert.equal(profileForDisplay({ email: profile.email }).phone, '—')
  assert.equal(profileForDisplay({ contact: '  ' }).phone, '—')
  assert.equal(profileForDisplay(undefined), undefined)
})
