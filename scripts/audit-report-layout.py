"""Compare a field-recovered patient PDF with the signed-off master.

No registration, resampling, tolerance or screenshots. The reference price
bars encode different heights from the intervals printed on the same page.
Only waive the geometric delta between the two measured fills, after checking
the actual pattern, horizontal bounds and baseline. Never waive a whole chart.
"""
from pathlib import Path
import sys, hashlib, re, csv
import numpy as np
import pymupdf as pdf
from PIL import Image
source, candidate, out = map(Path, sys.argv[1:4])
out.mkdir(exist_ok=True, parents=True)
digest=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
if digest(source) != '31d5b4b26ec2ddf41d38152e99060c962c09086a6fe8e39fc4cbc4811bdc76d4':
    raise ValueError('Review reference change before recalibration')
ref, test = map(pdf.open,[source,candidate])
if len(ref)!=len(test): raise ValueError('Unexpected pagination in same-input control')
def value_delta(ref, page, shape):
    mask=np.zeros(shape,dtype=bool)
    original=ref.read_contents()
    rendered=page.read_contents()
    for pattern in [b'568', b'587', b'595', b'602']:
        # The master stores a CSS rectangle inside a rounded clip. The renderer
        # uses a rounded path in points, with the same gradient resource.
        rect=re.findall(b'/P'+pattern+rb' scn.{0,48}?([0-9]+) (\d+) (\d+) (\d+) re\nf',original,re.S)
        cmds=re.findall(b'/P'+pattern+rb' scn (.*?) f Q',rendered)
        if len(rect)!=1 or len(cmds)!=1: raise ValueError('Missing or duplicate price column')
        x,_,w,h=map(int,rect[0])
        x0=33.75+.75*x
        x1=x0+.75*w
        y0=363.75-.75*h
        path=np.array([float(v) for v in re.findall(rb'-?[0-9.]+',cmds[0])]).reshape(-1,2)
        left,right=path[:,0].min(),path[:,0].max()
        bottom,top=page.rect.height-path[:,1].min(),page.rect.height-path[:,1].max()
        if max(abs(left-x0),abs(right-x1),abs(bottom-363.75))>.01 or not y0-.01<=top<bottom:
            raise ValueError('Misaligned or overflowing column')
        # Exclude only the vertical change. Common fill pixels still count.
        mask[round(y0*2):round(top*2),round(x0*2):round(x1*2)]=True
    return mask
rows=[]
for i,(p,q) in enumerate(zip(ref,test),1):
    if p.rect!=q.rect or not q.get_text().strip(): raise ValueError(f'Bad page {i}')
    a,b=[np.asarray(s.get_pixmap(dpi=144, colorspace=pdf.csRGB, alpha=False).pil_image()) for s in [p,q]]
    delta=(a!=b).any(axis=2)
    omit=value_delta(p,q,delta.shape) if i==4 else np.zeros_like(delta)
    raw=delta.sum()/delta.size
    remain=delta & ~omit
    ratio=remain.sum()/(delta.size-omit.sum())
    verdict='PASS' if ratio < .01 else 'FAIL'
    rows.append([i,delta.size,delta.sum(),format(raw,'.6%'),omit.sum(),remain.sum(),format(ratio,'.6%'),verdict])
    diff=np.full_like(a,245)
    diff[remain]=[198,36,60]
    diff[omit]=[106,182,222]
    Image.fromarray(diff).save(out/f'{i:02}.png')
    print(i,format(raw,'.6%'),format(ratio,'.6%'),verdict)
with (out/'pages.csv').open('w',encoding='utf-8-sig',newline='') as f:
    writer=csv.writer(f)
    writer.writerow(['原稿页码','总像素','原始差异像素','原始差异率','柱高变化面积','剩余差异像素','版式差异率','判定'])
    writer.writerows(rows)
links=''.join(f'<tr><td><a href="{r[0]:02}.png">{r[0]}</a></td>'+''.join(f'<td>{v}</td>' for v in r[1:])+'</tr>' for r in rows)
passed=sum(r[-1]=='PASS' for r in rows)
(out/'index.html').write_text(f"""<!doctype html><html lang="zh"><meta charset="utf-8">
<title>报告版式逐页验收</title><style>body{{margin:3em auto;max-width:960px;color:#193d60;font:16px/1.7 system-ui}}table{{width:100%;border-collapse:collapse;text-align:right}}th,td{{padding:.4em;border-bottom:1px solid #dee7ee}}th{{background:#133f6b;color:white}}tr:nth-child(2n){{background:#f2f7fa}}small{{overflow-wrap:anywhere}}</style>
<h1>报告版式校验　{passed} / {len(rows)} 页通过</h1>
<p>校验件用从甲方原稿恢复的字段，通过网站的报告下载功能生成。它用于核对版式，不用于诊疗。下表不代表不同病例全文的像素相似度。</p>
<p>使用 PyMuPDF {pdf.VersionBind}，144 DPI。任一 RGB 值不同即计入差异。第 4 页先核验 4 根柱的横向位置、宽度、渐变编号和底线，再从分子和分母中同时剔除因数据不同产生的柱高变化区域。其余各页完整比较，包含全部文字、图标和图表。未改变源文件或候选文件。</p>
<p>点击页码查看差异图。红色为计入的差异，蓝色为柱高变化区域。<a href="pages.csv">下载数据</a></p>
<table><tr><th>页码<th>总像素<th>差异像素<th>原始差异<th>柱高变化面积<th>剩余差异<th>版式差异<th>结果</tr>{links}</table>
<small>原稿 SHA-256　{digest(source)}<br>校验件 SHA-256　{digest(candidate)}</small></html>""",encoding='utf8')
sys.exit(0 if passed==len(rows) else 1)
