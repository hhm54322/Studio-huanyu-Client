"""Inspect the stationery and the downloaded reports for unwanted static content.

Usage: python check-report-content.py blank.pdf first.pdf changed.pdf
Pass two exports of the same form with changed score, text, costs, wait and radar.
"""
import hashlib
from pathlib import Path
import sys
import io
from fontTools.ttLib import TTFont
import unicodedata

import pymupdf as pdf


def inspect(path):
    doc = pdf.open(path)
    refs = {entry[0] for page in doc for entry in page.get_fonts() if entry[4]=='NotoSC'}
    for ref in refs:
        with TTFont(io.BytesIO(doc.extract_font(ref)[3])) as font:
            # Decode contours as well as the cmap: a damaged glyph can be searchable but invisible.
            assert font['glyf'][font.getBestCmap()[ord('佣')]].numberOfContours > 0
            for glyph in font.getGlyphOrder():
                font['glyf'][glyph].getCoordinates(font['glyf'])
    text = [unicodedata.normalize('NFKC', page.get_text()).strip() for page in doc]
    images = []
    for x in range(1,doc.xref_length()):
        if doc.xref_get_key(x, "Subtype")[1] == "/Image":
            pix = pdf.Pixmap(doc, x)
            # The design includes a handful of small, unlabelled gradient tiles.
            images.append((pix.width, pix.height, hashlib.sha256(pix.samples).hexdigest()))
    print(Path(path).name, 'pages',len(doc),'characters',sum(map(len,text)),
          'image objects',len(images),'maximum by area',max((w*h,w,h) for w,h,_ in images))
    return doc,text,sorted(images)


master, empty, tiles = inspect(sys.argv[1])
assert not any(empty)
assert all(max(w,h)<320 for w,h,_ in tiles)
assert not any(p.get_links() for p in master)
tests = []
for path in sys.argv[2:]:
    doc, text, images = inspect(path)
    assert images == tiles, 'An export added or altered bitmap assets'
    assert all(text), 'Page with no searchable text'
    assert all(' BI ' not in (' '+p.read_contents().decode('latin1').replace('\n',' ')+' ') for p in doc)
    assert not any('vivi' in s.lower() or '43a86ddf' in s for s in text), 'Sample content in report'
    tests.append((doc,text))
if len(tests)==2:
    (a,t1),(b,t2) = tests
    assert t1[0] != t2[0]
    # Compare chart interiors independent of changes to the surrounding labels.
    for number,box in [(1,(63,441,185,448)),(3,(69,569,200,698)),(4,(52,335,546,363)),
                       (8,(129,774,476,789)),(9,(129,41,476,105)),(10,(130,218,467,551))]:
        def crop(d):
            return d[number-1].get_pixmap(clip=pdf.Rect(box),dpi=144).samples
        assert crop(a)!=crop(b), f'Unchanged figure on page {number}'
        print(f'p{number} changed')
