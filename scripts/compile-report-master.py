"""Build the text-free PDF stationery and type metrics from the approved A4 design.
Usage: python compile-report-master.py reference.pdf src/reportPdf /private/qa
Requires PyMuPDF. The editable proof copy is never included in the website.
"""
import sys, json, re, hashlib, unicodedata
from pathlib import Path
import pymupdf as pdf
source, dest, qa = map(Path, sys.argv[1:])
assert hashlib.sha256(source.read_bytes()).hexdigest() == '31d5b4b26ec2ddf41d38152e99060c962c09086a6fe8e39fc4cbc4811bdc76d4'
dest.mkdir(parents=True, exist_ok=True)
qa.mkdir(parents=True, exist_ok=True)
doc = pdf.open(source)
fonts, styles, pages, proof = {}, [], [], []
def key(pos):
    return tuple(round(v, 1) for v in pos)
def fid(name):
    return int(name.split('(')[1].split()[0])
def scrub(data):
    data = re.sub(rb'\bBT\b.*?\bET\b', b'', data, flags=re.S)
    return re.sub(rb'/\w+\s*<<[^>]*>>\s*BDC|\bEMC\b', b'', data)
for index, page in enumerate(doc,1):
    rows = []
    origins = {}
    for block in page.get_text('rawdict')['blocks']:
        for line in block.get('lines', []):
            x,y,r,b = line['bbox']
            row = []
            rows.append((round(y/.75),round(x/.75),round(r/.75),row))
            for span in line['spans']:
                for char in span['chars']:
                    origins[key(char['origin'])] = row
    for run in page.get_texttrace():
        f = fid(run['font'])
        desc = int(doc.xref_get_key(f,'FontDescriptor')[1].split()[0])
        family = doc.xref_get_key(desc,'FontName')[1].split('+')[-1]
        size = round(run['size'],5)
        style = [family, size, [round(v,5) for v in run['color']]]
        if style not in styles: styles.append(style)
        for cp, code, pos, box in run['chars']:
            if code < 0: continue
            c = chr(cp)
            if 0x2F00<=cp<=0x2FDF: c = unicodedata.normalize('NFKC',c)
            fonts.setdefault(family,{})[c] = [f,code,round((box[2]-box[0])/size,5)]
            origins[key(pos)].append((c,styles.index(style),*pos))
    lines,copy=[],[]
    for _,_,_,row in sorted(rows):
        if not row: continue
        copy.append(''.join(t[0] for t in row))
        # Store typographic runs, including tracking and superscripts. No text, glyph IDs or
        # drawings of letters in the layout. Glyphs are looked up by Unicode at composition.
        runs=[]
        for j,(c,style,x,y) in enumerate(row):
            if j==0 or style!=row[j-1][1] or abs(y-row[j-1][3])>.03 or abs(x-end)>.012:
                runs.append([j,style,round(x if j==0 else x-end,4),round(y,4)])
            end=x+fonts[styles[style][0]][c][2]*styles[style][1]
        lines.append([runs,round(end,4)])
    proof.append(copy)
    pages.append(lines)
    for x,*_ in page.get_xobjects():
        doc.update_stream(x,scrub(doc.xref_stream(x)))
    data=scrub(page.read_contents()).decode('ascii')
    # Remove the value-dependent score fill, doughnut, price columns and wait fills.
    for pattern in {1:[6],3:[484],4:[568,587,595,602],8:[763],9:[772,780,784]}.get(index,[]):
        m=data.index('/P%d scn'%pattern)
        a=data.rindex('\nq\n',0,data.rindex('\nq\n',0,m))
        b=data.index('\nQ\nQ\n',m)
        data=data[:a]+data[b+4:]
    if index==10:
        a=data.rindex('\nq\n',0,data.index('4.3032522',data.index('4.3032522')+22))
        b=data.index('\nQ\nQ\n',a)
        data=data[:a]+data[b+2:]
    if index==3: doc.xref_set_key(page.xref,'Resources/Pattern/P484','null')
    doc.update_stream(page.get_contents()[0],data.encode())
    doc.xref_set_key(page.xref,'Annots','null')
    doc.xref_set_key(page.xref,'StructParents','null')
    doc.xref_set_key(page.xref,'Resources/Font','<<>>')
# Keep a single shared font pool. The compositor assigns resources to pages as needed.
allfonts = sorted({v[0] for family in fonts.values() for v in family.values()})
doc.xref_set_key(doc[0].xref,'Resources/Font','<<'+' '.join('/F%d %d 0 R'%(i,i) for i in allfonts)+'>>')
root=doc.pdf_catalog()
for k in doc.xref_get_keys(root):
    if k not in ('Pages','Type'):doc.xref_set_key(root,k,'null')
doc.set_metadata({})
doc.save(dest/'stationery.pdf',garbage=4,deflate=True)
blank=pdf.open(dest/'stationery.pdf')
assert not any(p.get_text().strip() for p in blank)
for path,value in [(qa/'copy.json',proof),(dest/'typography.json',dict(fonts=fonts,styles=styles,pages=pages))]:
    path.write_text(json.dumps(value,ensure_ascii=False,separators=(',',':')))
