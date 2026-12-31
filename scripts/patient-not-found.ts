import { siteCopyright } from '../src/data/publicContacts'
import { infoText } from '../src/i18n/patientInfo'
import { localeCookie, localeCookieOptions, patientLocalePreferenceKey, patientDirectory, patientLanguages, type PatientLocale } from '../src/i18n/languages'
import { htmlLanguages, pageSeo } from '../src/seo/metadata'

// Standalone file for a real HTTP 404. No analytics, session or patient query is replayed.
export function notFoundHtml(lang: PatientLocale) {
  const text = (key: Parameters<typeof infoText>[1]) => infoText(lang, key)
  const paths = ['/', '/steps', '/insurance', '/about', '/contact']
  const copy = Object.fromEntries(patientLanguages.map(({ code }) => [code, {
    lang: htmlLanguages[code],
    title: infoText(code, 'notFound'),
    missing: infoText(code, 'missing'),
    links: paths.map(path => ({
      url: patientDirectory(path, code),
      title: path === '/' ? infoText(code, 'home') : pageSeo(path, code).title.split(' | ')[0]!,
    })),
  }]))
  const links = copy[lang]!.links.map(({url, title}, index) =>
    '<a data-page="' + index + '" href="' + url + '">' + title.replaceAll('&','&amp;') + '</a>')
  const options = patientLanguages.map(item => '<a lang="' + item.code + '" href="/' + item.code + '/404">' + item.label + '</a>')
  return `<!doctype html><html lang="${htmlLanguages[lang]}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer"><title>404 · ${text('notFound')} | Univadoc</title>
<link rel="icon" href="/favicon.ico"><link rel="icon" href="/favicon.svg"><style>
body{margin:0;background:#f7f9fc;color:#163454;font:16px/1.6 system-ui;display:flex;flex-direction:column;min-height:100vh}
header,footer,nav{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:10px 22px}
header,footer{padding:24px;background:white}footer{background:#061e31;color:white}a{color:inherit}
main{margin:auto;padding:48px 20px;text-align:center}strong{font-size:54px;color:#dc651d}h1{margin:0;font-size:clamp(26px,5vw,40px)}
main a{display:inline-block;padding:12px 24px;border-radius:12px;color:white;background:#1e3a5f;text-decoration:none;margin:6px}
main a:last-child{background:#11783c}</style></head>
<body><header><a href="/${lang}/"><img alt="Univadoc" src="/images/brand/univadoc-2026-11-30-dark.png" width="129"></a>
<nav>${options.join('')}</nav></header><main><strong>404</strong><h1>${text('notFound')}</h1><p>${text('missing')}</p>
${links[0]}<a href="/go/wa?src=site&amp;entry=not-found&amp;page=not-found&amp;lang=${lang}">WhatsApp</a></main>
<footer>${links.slice(1).join('')}<span>${siteCopyright}</span></footer>
<script>
  // Switch the error page itself, without copying private query parameters.
  const path = location.pathname.replace(/^\\/(?:zh|en|ms|id|pt)(?=\\/|$)/i,'')
  const copy = ${JSON.stringify(copy).replaceAll('<', '\\u003c')}
  for (const link of document.querySelectorAll('nav a[lang]')) {
    link.pathname = '/' + link.lang + path
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return
      const page = copy[link.lang]
      history.replaceState(null, '', link.pathname)
      event.preventDefault()
      document.documentElement.lang = page.lang
      document.title = '404 · ' + page.title + ' | Univadoc'
      document.querySelector('h1').textContent = page.title
      document.querySelector('main p').textContent = page.missing
      document.querySelector('header > a').href = page.links[0].url
      for (const anchor of document.querySelectorAll('a[data-page]')) {
        const item = page.links[anchor.dataset.page]
        anchor.textContent = item.title
        anchor.href = item.url
      }
      document.querySelector('main a:last-child').search = '?src=site&entry=not-found&page=not-found&lang=' + link.lang
      try { localStorage.setItem('${patientLocalePreferenceKey}', link.lang) } catch {}
      const domain = location.hostname === 'www.univadoc.com' ? '; Domain=univadoc.com' : ''
      const secure = location.protocol === 'https:' ? '; Secure' : ''
      try { document.cookie = '${localeCookie}' + link.lang + '${localeCookieOptions}' + domain + secure } catch {}
    })
  }
</script></body></html>`
}
