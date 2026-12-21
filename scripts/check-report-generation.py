"""Validate the downloaded PDF against a local generated report JSON and approved stationery.
No network calls. Only report aggregates and fingerprint evidence; never dump the patient's text.
Usage: python scripts/check-report-generation.py src/reportPdf/stationery.pdf input.json download.pdf
"""
import sys,json,hashlib,unicodedata
from pathlib import Path
import pymupdf as pdf
master, data, download=map(Path,sys.argv[1:])
d=pdf.open(download)
m=pdf.open(master)
digest=lambda b: hashlib.sha256(b).hexdigest()
pages={digest(p.read_contents()):i+1 for i,p in enumerate(m)}
r=json.loads(data.read_text())
assert r['generatedBy']=='llm'
a=r['aning']
b=a['budget']
assert b['score']==r['score']==sum(b['factors'].values())
for k,maximum in zip(['access','pathway','logistics','readiness'],[35,30,20,15]):
    assert 0<=b['factors'][k]<=maximum
lines=b['medical']
total=None if any(row['cny'] is None for row in lines) else [sum(row['cny'][n] for row in lines) for n in [0,1]]
assert total==a['world']['routes'][0]['local']
assert all(row['scores'][3] is None for row in a['world']['routes'])
refs=a['pricing']
urls={record['url'] for record in refs['records']+refs.get('volumes',[])}
links={link.get('uri') for p in d for link in p.get_links()}
assert urls<=links
assert all(len(record['digest'])==64 for record in refs['records']+refs.get('volumes',[]))
assert sum(len(list(p.annots())) for p in d)==7
expected=list(range(1,28))
if len(a['team']['hospitals'])==1: expected.remove(13); expected.remove(14)
if len(a['team']['hospitals'])==2: expected.remove(14)
matched=[]
for i,p in enumerate(d):
    assert p.get_text().strip()
    if i < len(expected): assert p.rect == m[0].rect
    else: assert tuple(round(v,2) for v in p.rect)==(0,0,594.96,841.92)
    layer=[pages[digest(d.xref_stream(x))] for x in p.get_contents() if digest(d.xref_stream(x)) in pages]
    assert layer==expected[i:i+1], (i+1,layer)
    matched+=layer
    for run in p.get_texttrace():
        if not run['chars']: continue
        x,y,right,bottom=run['bbox']
        assert 0<=x<=right<=p.rect.width and 0<=y<=bottom<=p.rect.height, (i+1,run['bbox'])
assert matched==expected
text=''.join(unicodedata.normalize('NFKC',p.get_text()) for p in d)
assert str(b['score']) in d[0].get_text()
for k,cap in zip(['access','pathway','logistics','readiness'],[35,30,20,15]):
    assert str(b['factors'][k])+'/'+str(cap) in ''.join(text.split())
print(download.name, digest(download.read_bytes()))
print('Pages',len(d),'template pages',matched,'appendix',len(d)-len(matched))
print('Score sum, pricing, anchors, bounds, annotations verified. Linked sources',len(links))
