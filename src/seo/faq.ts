import { patientPath } from '../i18n/languages'

// Derive both the live and pre-rendered schema from the translated accordion.
export function syncFaq(main: HTMLElement, canonical: string | null) {
  let script = document.getElementById('patient-faq-schema')
  if (!canonical || !['/trust', '/dental/implants', '/insurance'].includes(patientPath(new URL(canonical).pathname))) {
    script?.remove()
    return
  }
  const questions = [...main.querySelectorAll('[aria-controls*="-answer-"]')].flatMap(button => {
    const id = button.getAttribute('aria-controls')!
    if (!/^(?:trust|implant|insurance-faq)-/.test(id)) return []
    const question = button.cloneNode(true) as HTMLElement
    question.querySelectorAll('svg,[aria-hidden=true]').forEach(icon => icon.remove())
    const name = question.textContent?.trim()
    const text = document.getElementById(id)?.textContent?.trim()
    return name && text ? [{ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } }] : []
  })
  if (!questions.length) {
    script?.remove()
    return
  }
  const json = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage',
    '@id': canonical + '#faq', mainEntity: questions }).replace(/</g, '\\u003c')
  if (!script) {
    script = document.createElement('script')
    script.id = 'patient-faq-schema'
    script.setAttribute('type', 'application/ld+json')
    document.head.append(script)
  }
  if (script.textContent !== json) script.textContent = json
}
