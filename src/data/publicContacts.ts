// User-confirmed public customer-service contacts. Keep all patient entry
// points in sync without modifying the immutable Figma handoff files.
export const sourceContactEmail = 'contact@huanyuyunyi.com'
export const legalName = '寰宇新辰生物科技有限公司'
export const siteCopyright = `© ${legalName} / Univadoc`
const email = 'gh20260826@qq.com'
const instagram = 'lvanqi2468@gmail.com'
const instagramHref = 'https://www.instagram.com/lvanqi2468?bqrl=MWc5OHRibHYxMHhvNg%3D%3D&utm_source=qr'
const phone = '15855159472'
const whatsappHref = '/go/wa'
const facebook = 'https://www.facebook.com/share/19QEe4vFdQ/?mibextid=wwXIfr'

export const publicContacts = Object.freeze({
  email,
  emailHref: `mailto:${email}`,
  instagram,
  instagramHref,
  phone,
  phoneHref: `tel:+86${phone}`,
  whatsappHref,
  facebookHref: facebook,
  youtubeHref: '',
})

export function publicContactText(sourceText: string): string | undefined {
  return sourceText === sourceContactEmail ? publicContacts.email : undefined
}
