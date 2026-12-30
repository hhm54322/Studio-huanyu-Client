"""Build a release-specific Aliyun CDN refresh and preheat list. Dry run by default."""
import argparse
import json
import pathlib
import re
import subprocess

parser = argparse.ArgumentParser()
parser.add_argument('dist', type=pathlib.Path)
parser.add_argument('--execute', action='store_true', help='Submit using the active Aliyun CLI account')
opt = parser.parse_args()
dist = opt.dist
domains = ['https://www.univadoc.com', 'https://univadoc.com']
version = json.loads((dist / 'version.json').read_text())['version']
if (dist / 'robots.txt').read_text().splitlines()[-1] != 'Sitemap: ' + domains[0] + '/sitemap.xml':
    raise ValueError('Check deployment origin')
refresh = ['/', '/dental', '/index.html', '/version.json', '/asset-cache-manifest.json',
           '/patient-cache-sw.js', '/robots.txt', '/sitemap.xml']
shells = json.loads((dist / 'seo-entry-map.json').read_text())['pages']
# Invalidate every public HTML cache key. Exclude private and report URLs.
public = sorted({key[3:] for key in shells} - {'/report', '/privacy', '/terms'})
# Drop previously cached error responses and the former trailing-slash HTML.
refresh.extend(['/trust-faq', '/about-us', '/dental/'])
# Previously cached query-form pages must no longer mask the new redirects.
refresh.extend(path + '?lang=' + lang for path in public for lang in ('en','zh','id','ms','pt'))
# Preheat the exact language URLs as well as the content-addressed shell
# files. A hit on a hashed file does not prime a different CDN cache key.
entries = ['/' + lang + path for path in ('/', '/dental') for lang in ('en','zh','id','ms')]
refresh = sorted(set(refresh + public + ['/favicon.ico', '/favicon.svg'] +
                     [key for key in shells if key[3:] in public]))
warm = {shells[key] for key in entries}
for f in (dist / 'assets').iterdir():
    if re.match(r'^(?:index|ui-icons|vue-vendor|PatientLayout|HomeSourceNode|homeSourceRegistry|HomeView|MobileHome|DentalView|DentalProjectSelection|DentalDesktopFlow|DentalMobileFlow|useWhatsAppContact)-[\w-]+\.(?:css|js)$', f.name):
        warm.add('/assets/' + f.name)
for asset, hashed in json.loads((dist / 'asset-cache-manifest.json').read_text())['assets'].items():
    if asset.startswith(('/images/brand/univadoc-', '/images/figma/home-revision/hero-', '/favicon.svg')):
        warm.add(hashed)
for url in warm:
    if not re.fullmatch(r'/(?:assets|static-assets|patient-shell)/[\w.-]+', url) or not (dist / url[1:]).is_file():
        raise ValueError(url)
result = {'version': version}
for operation, paths in [('RefreshObjectCaches', refresh), ('PushObjectCache', [*entries, *sorted(warm)])]:
    urls = [d + p for d in (domains if operation == 'RefreshObjectCaches' else domains[:1]) for p in paths]
    result[operation] = {'urls': urls, 'tasks': []}
    if opt.execute:
        options = ['--ObjectType', 'File'] if operation == 'RefreshObjectCaches' else ['--Area', 'overseas']
        for start in range(0, len(urls), 50):
            batch = '\n'.join(urls[start:start+50])
            data = subprocess.check_output(['aliyun', 'cdn', operation, '--ObjectPath', batch, *options])
            result[operation]['tasks'].append(json.loads(data))
print(json.dumps(result, indent=2))
