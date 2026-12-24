#!/usr/bin/env python3
"""Rotate Huanyu application rollback files after successful acceptance, never by age."""
import argparse
import fcntl
import hashlib
import json
import os
import re
import shutil
import tarfile
from pathlib import Path

ROOT = Path('/opt/huanyu')
WWW = Path('/var/www')
RELEASES = ROOT / 'releases'
BACKUPS = ROOT / 'backups'
VERSION = r'20[0-9]{12}'
STORES = {
    'web': ('website', WWW / 'huanyu', 'index.html'),
    'wa': ('whatsapp', ROOT / 'whatsapp', 'main.js'),
    'api': ('server', ROOT / 'server', 'dist/server.js'),
    'demo': ('expert-demo', WWW / 'huanyu-expert-demo', 'index.html'),
    'channel-web': ('channel-uat-web', WWW / 'channel-uat', 'index.html'),
    'channel-api': ('channel-uat-server', ROOT / 'channel-uat', 'dist/server.js'),
    'portal-uat-web': ('portal-uat-web', WWW / 'portal-uat', 'index.html'),
    'unified-uat-api': ('unified-uat-api', ROOT / 'unified-uat-20261222', 'dist/server.js'),
}
REVIEW = WWW / 'huanyu-expert-review'
LEGACY_DEMO = WWW / 'huanyu-expert-demo-backup-20261013-input-v4'

def require(ok, message):
    if not ok:
        raise SystemExit(message)

def read(path):
    return json.loads(path.read_text())

def check_archive(path, marker, expected=None):
    require(path.is_file() and path.resolve() == path, f'Invalid archive: {path}')
    seen = set()
    with tarfile.open(path, 'r|gz') as archive:
        for member in archive:
            name = member.name.removeprefix('./')
            require(not name.startswith('/') and '..' not in Path(name).parts, 'Unsafe archive entry')
            if member.isfile():
                seen.add(name)
                if expected and name in expected:
                    require(hashlib.sha256(archive.extractfile(member).read()).hexdigest() == expected[name],
                            f'Rollback checksum mismatch: {name}')
    require(marker in seen and (not expected or expected.keys() <= seen), 'Incomplete rollback archive')

def plan(component, version):
    require(re.fullmatch(VERSION, version), 'Use a 14-digit release ID')
    release = RELEASES / version
    require(release.resolve() == release, 'Invalid release path')
    if component == 'review':
        current = REVIEW.resolve(strict=True)
        previous = Path((release / 'expert-previous-target.txt').read_text().strip())
        pattern = r'huanyu-expert-review-(' + VERSION + r')(-cdn-fix)?'
        require(current == WWW / ('huanyu-expert-review-' + version), 'Review version not live')
        require(previous.parent == WWW and re.fullmatch(pattern, previous.name)
                and previous.resolve() == previous and previous.name < current.name, 'Missing prior review version')
        for folder in (current, previous):
            require((folder / 'index.html').is_file() and any((folder / 'assets').glob('*.js')), 'Incomplete review')
        return [p for p in WWW.iterdir() if re.fullmatch(pattern, p.name) and p.name < previous.name]
    prefix, live, marker = STORES[component]
    require((live / marker).is_file(), f'No current {component} entry point')
    archive = BACKUPS / f'{prefix}-before-{version}.tar.gz'
    pattern = re.compile(re.escape(prefix) + r'-before-(' + VERSION + r')\.tar\.gz')
    candidates = [p for p in BACKUPS.iterdir() if pattern.fullmatch(p.name)]
    if component == 'wa' and not candidates and (release / 'wa-initial.json').is_file():
        require((live / 'version').read_text().strip() == version and
                read(release / 'wa-initial.json') == manifest(component), 'First WhatsApp release mismatch')
        return []
    require(archive in candidates and archive == max(candidates), 'No matching newest pre-release backup')
    targets = [p for p in candidates if p != archive]
    if component == 'web':
        record = read(release / 'published.json')
        prior = record['base']
        require(record['version'] == version == read(live / 'version.json')['version']
                and re.fullmatch(VERSION, prior) and prior < version, 'Website version mismatch')
        old = RELEASES / prior
        require(read(old/'client-dist/version.json')['version'] == prior, 'Missing prior build')
        require((release/'seo-map-before.conf').read_bytes() == (old/'client-dist/seo-nginx-map.conf').read_bytes(),
                'Previous route map mismatch')
        expected = read(old/'dist-manifest.json')['files']
        require(marker in expected and 'version.json' in expected, 'Incomplete prior manifest')
        check_archive(archive, marker, expected)
        for d in RELEASES.iterdir():
            if not re.fullmatch(VERSION, d.name) or d.name >= prior:
                continue
            for name in ['client-dist','client-dist.tar.gz','client-delta.tar.gz','client.tar.gz']:
                item = d / name
                if item.exists():
                    if name == 'client-dist':
                        require(read(item/'version.json')['version'] == d.name, 'Unexpected build in '+str(d))
                    targets.append(item)
    else:
        # The manifest is computed on the active component BEFORE deployment.
        expected = read(release / (component + '-previous.json'))
        require(marker in expected and all(re.fullmatch('[0-9a-f]{64}', v) for v in expected.values()),
                'Invalid previous file manifest')
        check_archive(archive, marker, expected)
        require(expected != manifest(component), 'No release change; keep the previous rollback')
        if component == 'demo' and LEGACY_DEMO.exists():
            targets.append(LEGACY_DEMO)
    return targets

def manifest(component):
    _, live, marker = STORES[component]
    folder = live / 'dist' if marker.startswith('dist/') else live
    files = [p for p in folder.rglob('*') if p.is_file()]
    if folder != live:
        files.extend(p for p in (live/'.env',live/'package.json',live/'package-lock.json') if p.is_file())
    live_root = live.resolve(strict=True)
    result = {}
    for p in files:
        require(p.resolve() == live_root / p.relative_to(live),
                'Unexpected link in component: '+str(p))
        result[p.relative_to(live).as_posix()] = hashlib.sha256(p.read_bytes()).hexdigest()
    require(marker in result, 'Missing entry point')
    return result

def snapshot(component, version):
    require(component in STORES and component != 'web', 'Use the existing website or review deployer')
    prefix, live, marker = STORES[component]
    files = manifest(component)
    release = RELEASES / version
    release.mkdir(mode=0o700, exist_ok=True)
    require(release.resolve() == release, 'Invalid release path')
    archive = BACKUPS / f'{prefix}-before-{version}.tar.gz'
    with tarfile.open(archive,'x:gz') as out:
        for name in files:
            out.add(live/name, arcname=name, recursive=False)
    check_archive(archive, marker, files)
    with (release / (component + '-previous.json')).open('x') as out:
        json.dump(files, out, indent=2)
    print('Verified', archive)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['snapshot','plan','verified'])
    parser.add_argument('component', choices=[*STORES,'review'])
    parser.add_argument('version')
    args = parser.parse_args()
    require(re.fullmatch(VERSION, args.version), 'Invalid version')
    os.umask(0o077)
    with (RELEASES/'.website-release.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if args.action == 'snapshot':
            return snapshot(args.component, args.version)
        targets = plan(args.component, args.version)
        for p in targets:
            require(p.resolve() == p and p.exists() and not p.is_mount(), 'Unexpected target: '+str(p))
            if p.is_dir():
                require((p/'index.html').is_file() and not any(q.is_mount() for q in p.rglob('*') if q.is_dir()),
                        'Unexpected tree: '+str(p))
                require(not any((p/name).exists() for name in ('uploads','exports','models','.env')), 'Protected tree')
            print(args.action, p)
        if args.action == 'verified':
            for p in targets:
                if p.is_dir():
                    shutil.rmtree(p)
                else:
                    p.unlink()
        print(args.component, args.action, len(targets))
if __name__ == '__main__':
    main()
