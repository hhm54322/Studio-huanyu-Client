import { pageSeo, seoHead } from './metadata'

export function applyPageSeo(input: string, language?: string) {
  const seo = pageSeo(input, language)
  document.head.querySelectorAll('[data-huanyu-seo], link[rel="canonical"], link[rel="alternate"][hreflang], meta[name="description"], meta[name="robots"]').forEach(node => node.remove())
  const template = document.createElement('template')
  template.innerHTML = seoHead(input, language)
  // Reuse the document's existing title. Every other managed tag is replaced
  // as a set so query, back/forward and locale changes cannot leave stale tags.
  template.content.querySelector('title')?.remove()
  document.title = seo.title
  document.head.append(template.content)
}
