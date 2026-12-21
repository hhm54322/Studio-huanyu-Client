"""Strict, full-page RGB diff. Usage: python audit-report-pixels.py reference.pdf candidate.pdf output-dir
Dependencies: PyMuPDF and Pillow. No image registration, exclusions or color tolerance.
"""
import csv
import hashlib
import html
import sys
from pathlib import Path

import pymupdf
from PIL import Image, ImageChops

source, candidate, out = map(Path, sys.argv[1:4])
out.mkdir(exist_ok=True, parents=True)
docs = [pymupdf.open(p) for p in (source, candidate)]
count = max(map(len, docs))
rows, cards = [], []
for i in range(count):
    images = [d[i].get_pixmap(dpi=144, colorspace=pymupdf.csRGB, alpha=False).pil_image()
              if i < len(d) else None for d in docs]
    a, b = images
    same_size = a and b and a.size == b.size and docs[0][i].rect == docs[1][i].rect
    total = (a or b).width * (a or b).height
    if same_size:
        r, g, blue = ImageChops.difference(a, b).split()
        mask = ImageChops.lighter(ImageChops.lighter(r, g), blue)
        different = total - mask.histogram()[0]
        images.append(Image.composite(Image.new("RGB", a.size, "#e52b46"),
                                      Image.new("RGB", a.size, "#f3f5f8"),
                                      mask.point([0] + [255]*255)))
    else:
        different = None
    ok = different is not None and different*100 < total
    rate = f"{different/total:.6%}" if same_size else "缺页、多页或尺寸不同"
    rows.append((i+1, total, different, rate, 'PASS' if ok else 'FAIL'))
    links = []
    for label, image in zip(("reference", "candidate", "difference"), images):
        if image is not None:
            file = f"{i+1:02}-{label}.png"
            image.save(out/file, compress_level=2)
            links.append(f'<a href="{file}"><img loading="lazy" alt="{label}" src="{file}"></a>')
        else:
            links.append('<div>无对应页</div>')
    cards.append(f'<section><h2>第 {i+1} 页　{rate}　{rows[-1][-1]}</h2><article>{"".join(links)}</article></section>')
with (out/'pages.csv').open('w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f)
    w.writerow(['页码','整页像素','不同像素','误差率','逐页判定'])
    w.writerows(rows)
passed = sum(row[-1]=='PASS' for row in rows)
name = html.escape(candidate.name)
title = f'{name} · {passed}/{count} 页低于 1%'
digest = '<br>'.join(html.escape(p.name)+'　'+hashlib.sha256(p.read_bytes()).hexdigest() for p in [source,candidate])
(out/'index.html').write_text(f"""<!doctype html><meta charset="utf-8"><title>{title}</title>
<style>body{{background:#e5ebf1;color:#17324c;font:16px system-ui;margin:3%}}img{{width:100%}}article{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}}section{{margin-bottom:34px}}small{{overflow-wrap:anywhere}}</style>
<h1>{title}</h1><p>左为原稿，中间为待测 PDF，右侧红色为所有不同像素。点击单页查看原尺寸。</p>
<p>PyMuPDF {pymupdf.VersionBind} · 144 DPI · 任一 RGB 通道不同即计入，整页比较，缺页或多页判失败。文案和数值变化也会计入。</p>
<small>{digest}</small><p><a href="pages.csv">下载逐页统计</a></p>{''.join(cards)}""",encoding='utf-8')
print(title, "max",max(((row[2]/row[1],row[0]) for row in rows if row[2] is not None), default=None))
sys.exit(0 if count and passed==count else 1)
