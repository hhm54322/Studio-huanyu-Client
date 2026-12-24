// This identifier is distinct from advertising attribution. Never store patient data here.
const key = import.meta.env.BASE_URL === '/' ? 'huanyu.firstChannel.v1' : `${import.meta.env.BASE_URL}huanyu.firstChannel.v1`
let current = ''
export function captureChannelReferral() {
  if (import.meta.env.VITE_CHANNEL_REFERRALS !== 'true') return
  const candidate = new URLSearchParams(location.search).get('ref')?.toUpperCase() || ''
  try { current ||= localStorage.getItem(key) || '' } catch { /* private browsing */ }
  if (/^[A-Z0-9_-]{3,30}$/.test(candidate) && !current) {
    current = candidate
    try { localStorage.setItem(key, current) } catch { /* keep for this session */ }
  }
}
export const channelReferral = () => current || undefined
