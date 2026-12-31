"""Read-only public acceptance for the built patient site. Never submit a report."""
import argparse
import concurrent.futures
import hashlib
import json
import pathlib
import re
import subprocess
import tempfile

parser = argparse.ArgumentParser()
parser.add_argument('dist', type=pathlib.Path)
parser.add_argument('--local-port', type=int, help='Use loopback HTTP with the real Host header. Do not follow redirects.')
parser.add_argument('--edge', action='store_true', help='Check both live CDN records and shared HTML isolation')
parser.add_argument('--connect-cname', action='store_true', help='Test the allocated edge before a DNS cutover')
parser.add_argument('--redirects', action='store_true')
parser.add_argument('--full', action='store_true', help='Check all public localizations')
opt = parser.parse_args()
if opt.local_port is not None and (not 0 < opt.local_port <= 65535 or opt.edge or opt.connect_cname or opt.redirects):
    parser.error('Use --local-port with a valid port, without any external verification flags')
dist = opt.dist
version = json.loads((dist / 'version.json').read_text())['version']
entry = json.loads((dist / 'seo-entry-map.json').read_text())
primary = 'www.univadoc.com'
hosts = [primary, 'univadoc.com']


def check(test, msg):
    if not test:
        raise ValueError(msg)


def get(host, route, identity='', status=200):
    with tempfile.TemporaryDirectory() as tmp:
        headers = pathlib.Path(tmp) / 'headers'
        args = ['curl', '-sS', '--noproxy', '*', '--max-time', '25', '--retry', '2',
                '--compressed', '-D', str(headers)]
        if host in hosts and opt.connect_cname:
            args += ['--connect-to', f'{host}:443:{host}.queniuaa.com:443']
        for header in ([identity] if isinstance(identity,str) else identity):
            if header:
                args += ['-H', header]
        base = 'https://' + host
        if opt.local_port:
            base = f'http://127.0.0.1:{opt.local_port}'
            args += ['-H','Host: ' + host]
        # With --retry a pipe can contain a partial transfer followed by
        # the complete response. Let curl rewind a regular file on retry.
        payload = pathlib.Path(tmp) / 'body'
        subprocess.run([*args, '--output', str(payload), base + route], check=True)
        body = payload.read_bytes()
        head = headers.read_text(encoding='latin-1').strip().split('\n\n')[-1]
        check(head.split()[1] == str(status), (host, route, head.splitlines()[0]))
        h = {k.lower(): v.strip() for k, _, v in (l.partition(':') for l in head.splitlines()[1:])}
        if opt.edge and host in hosts and route == '/version.json':
            check('via' in h or 'x-cache' in h or 'eagleid' in h, (host, 'CDN headers missing'))
        return body, h


def exact(host, route, file=None):
    body, h = get(host, route)
    local = (dist / (file or route).lstrip('/')).read_bytes()
    check(body == local, (host, route, 'content differs from build', hashlib.sha256(body).hexdigest()))
    return h


def verify_host(host):
    for route in ['/version.json', '/patient-cache-sw.js', '/asset-cache-manifest.json',
                  '/robots.txt', '/sitemap.xml', '/favicon.ico', '/google55a45a028b25d081.html']:
        h = exact(host, route)
        if route.endswith(('.json', '.js')):
            check('no-store' in h.get('cache-control', ''), (host, route, 'cache policy'))
    for route in ['/en/', '/en/dental']:
        file = entry['pages'][route]
        h = exact(host, route, file)
        if opt.edge or opt.local_port:
            check('no-store' in h.get('cache-control', '') and 'HIT' not in h.get('x-cache', '').upper(),
                  (host, route, 'shared HTML cache must be disabled', h.get('cache-control'), h.get('x-cache')))
        for identity in ['Cookie: probe=univadoc', 'Authorization: Bearer synthetic-probe']:
            _, h = get(host, route, identity)
            check('no-store' in h.get('cache-control', '') and 'HIT' not in h.get('x-cache', '').upper(),
                  (host, route, identity.split(':')[0], h.get('cache-control'), h.get('x-cache')))
    for route in ['/en/?token=synthetic', '/en/dental?sourceSubmissionNo=synthetic', '/en/report?submissionNo=synthetic-missing', '/en/my-services', '/id/?token=synthetic', '/ms/professional-report']:
        body, h = get(host, route)
        check(b'noindex' in body and b'rel="canonical"' not in body and 'no-store' in h.get('cache-control', ''),
              (host, route, 'private HTML'))
    get(host, '/dental-implant/not-a-route', status=404)
    assets = re.findall(r'(?:src|href)="(/assets/[^"]+)"', (dist / 'index.html').read_text())
    check(assets, 'Missing first-screen files')
    for asset in set(assets):
        check('immutable' in exact(host, asset).get('cache-control', ''), (host, asset, 'asset TTL'))
    routes = [r for r in entry['pages'] if (opt.full and host == primary)
              or r[3:] in ['/', '/dental', '/guides/visa']]
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        list(pool.map(lambda r: exact(host, r, entry['pages'][r]), routes))
    print(host, version, len(routes), 'localized pages, critical assets and privacy checks OK', flush=True)


def redirect(page, target, host=primary, headers=(), dest=primary):
    _, hdr = get(host, page, headers, status=301)
    check(hdr.get('location') == 'https://' + dest + target, (host, page, hdr.get('location'), target))
    check('no-store' in hdr.get('cache-control', ''), ('redirect caching',page))


verify_host(primary)
for page, target in [('/about-us?lang=ms', '/ms/about'), ('/trust-faq?lang=id', '/id/trust'),
                     ('/dental/?lang=zh', '/zh/dental'), ('/steps?lang=xx', '/en/steps'),
                     ('/id/about-us/', '/id/about'), ('/zh/trust-faq', '/zh/trust'),
                     ('/ms', '/ms/'), ('/en/index.html', '/en/'), ('/pt', '/en/'),
                     ('/steps/toolkit-detail?article=visa&lang=ms&ref=1', '/ms/guides/visa?ref=1'),
                     ('/dental?utm_source=a&lang=pt&utm_campaign=a%20b&gclid=AB%2BCD', '/en/dental?utm_source=a&utm_campaign=a%20b&gclid=AB%2BCD'),
                     ('/dental?lang=id&step=2&doctor=li-teng', '/id/dental?step=2&doctor=li-teng'),
                     ('/report?lang=ms&submissionNo=synthetic', '/ms/report?submissionNo=synthetic'),
                     ('/my-services?lang=pt','/en/my-services'),('/professional-report?lang=zh','/zh/professional-report')]:
    redirect(page, target)
redirect('/news?lang=ms', '/ms/news', 'univadoc.com')
redirect('/zh/about', '/zh/about', 'univadoc.com')
redirect('/sitemap.xml', '/sitemap.xml', 'univadoc.com')
redirect('/report?token=synthetic&lang=ms', '/ms/report?token=synthetic', 'univadoc.com', dest='univadoc.com')
redirect('/', '/en/')
redirect('/steps', '/id/steps', headers=['Accept-Language: fr, ID-ID;q=0.9,en;q=0.6'])
redirect('/', '/zh/', headers=['Cookie: univadoc_locale=zh','Accept-Language: ms-MY'])
redirect('/en/?lang=ms', '/en/')
redirect('/news?lang=xx','/en/news',headers=['Cookie: univadoc_locale=id'])
redirect('/about?lang=en','/en/about',headers=['Cookie: univadoc_locale=ms'])
for language in ['zh','en','ms','id']:
    for page in ['/not-a-page?lang=' + language, '/' + language + '/not-a-page']:
        body, headers = get(primary, page, status=404)
        check(body == (dist / ('not-found-' + language + '.html')).read_bytes(), page)
        check(b'Univadoc' in body and b'noindex' in body and b'/go/wa' in body, '404 ' + language)
        check('nosniff' in headers.get('x-content-type-options',''), 'missing content type protection')
if opt.full:
    # Verify each former language URL. Run the full campaign matrix on loopback.
    paths = [key[3:] for key in entry['pages'] if key.startswith('/en/')]
    for path in paths:
        for lang in ('en','zh','ms','id','pt'):
            new = '/' + ('en' if lang == 'pt' else lang) + path
            redirect(path + '?lang=' + lang, new)
            if not opt.local_port:
                continue
            redirect(path + '?utm_source=ad&lang=' + lang + '&ref=1', new + '?utm_source=ad&ref=1')
            if lang == 'pt':
                redirect('/pt' + path, new)
            else:
                redirect(new, new, 'univadoc.com')
                redirect(new.rstrip('/') if path == '/' else new + '/', new)
    print(len(paths)*5, 'legacy language URLs passed')
print('301, language preference, aliases and localized 404 checks passed')
if opt.redirects:
    for domain in ['huanyumedical.com', 'www.huanyumedical.com']:
        # A single 301 can look right while the edge replays it to every
        # language. Exercise the SAME path with different queries in order.
        for page in ['/', '/dental?step=1&lang=en&utm_source=test',
                     '/guides/visa?lang=pt', '/guides/visa?lang=zh&utm_source=visa-zh',
                     '/guides/visa?lang=en&utm_source=visa-en', '/guides/visa',
                     '/guides/visa?lang=zh']:
            _, hdr = get(domain, page, status=301)
            check(hdr.get('location') == 'https://' + primary + page, (domain, page, 'redirect destination'))
            check('HIT' not in hdr.get('x-cache', '').upper(), (domain, page, 'shared redirect cache'))
        for page in ['/report?lang=zh', '/?token=synthetic', '/my-services', '/en/my-services', '/zh/report?token=synthetic', '/id/professional-report']:
            get(domain, page)
        print(domain, 'public redirects and private exceptions OK', flush=True)
