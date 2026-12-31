// User-confirmed public customer-service contacts. Keep all patient entry
// points in sync without modifying the immutable Figma handoff files.
export const sourceContactEmail = 'contact@huanyuyunyi.com'
export const legalName = '寰宇新辰生物科技有限公司'
export const siteCopyright = `© ${legalName} / Univadoc`
const email = 'univadoc@outlook.com'
const instagram = '@lvanqi2468'
const instagramHref = 'https://www.instagram.com/lvanqi2468/'
const phone = '+19157049725'
const phoneDisplay = phone.slice(0, 2) + ' ' + phone.slice(2)
const whatsappHref = '/go/wa'
const facebook = 'https://www.facebook.com/people/Uni-doctor-dental/61552709772014/'

export const publicContacts = Object.freeze({
  email,
  emailHref: `mailto:${email}`,
  instagram,
  instagramHref,
  phone,
  phoneDisplay,
  phoneHref: `tel:${phone}`,
  whatsappHref,
  facebookHref: facebook,
  youtubeHref: '',
})

export function publicContactText(sourceText: string): string | undefined {
  if (sourceText === '+86 400-888-XXXX') return publicContacts.phoneDisplay
  return sourceText === sourceContactEmail ? publicContacts.email : undefined
}
