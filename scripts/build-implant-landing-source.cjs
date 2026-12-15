// Project the selected official Design nodes into the landing page's static baseline.
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const assert = require('node:assert/strict')
const sharp = require('sharp')
const { parseFigma } = require('./figma-source-gate.cjs')
const [exportFile, folder = 'artifacts/dental-landing-20261214'] = process.argv.slice(2)
assert.ok(exportFile, 'Pass an official current .fig export')
const doc = parseFigma(exportFile)
const fields = ['5393:73', '5393:732', '5393:1345', '5402:1606', '5403:1632', '5394:1603']
const faqAnswers = {
  zh: ['5433:1691','5433:1698','5433:1705','5433:1712','5433:1719','5433:1726','5433:1733'],
  en: ['5433:1792','5433:1800','5433:1808','5433:1816','5433:1824','5433:1833','5433:1841'],
}
const out = 'src/data/implant-landing'
const publicDir = 'public/images/figma/implant-landing'
const assets = {}
const pending = []
const mapping = []
for (const dir of [folder, out, publicDir]) fs.mkdirSync(dir, { recursive: true })
const round = value => Math.round(value * 10000) / 10000
const px = value => `${round(value || 0)}px`
const color = (c, opacity = 1) => c ? `rgba(${[c.r, c.g, c.b].map(v => Math.round(v * 255)).join(',')},${round((c.a ?? 1) * opacity)})` : 'transparent'
const shown = p => (p || []).filter(p => p.visible !== false)
const save = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n')
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex')
const esc = x => String(x).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const deviceShell = new Set(['5393:719','5393:720','5393:730','5393:1332','5393:1333','5393:1343','5393:1469','5393:1470','5393:1480'])
const weights = { Thin:100, Light:300, Regular:400, Medium:500, Semibold:600, DemiBold:600, Bold:700, Heavy:800, Black:900 }

function image(p, id) {
  const hash = Buffer.from(p.image.hash).toString('hex')
  const bytes = doc.archive[`images/${hash}`]
  assert.ok(bytes, `${id}: missing image ${hash}`)
  if (!assets[hash]) {
    const url = `/images/figma/implant-landing/${hash}.webp`
    assets[hash] = { url, sourceSHA256: sha(bytes), nodes: [] }
    pending.push(() => sharp(bytes).resize({ width: 1500, height: 1500, fit: 'inside', withoutEnlargement: true }).webp({ quality: 90 }).toFile('public' + url))
  }
  if (!assets[hash].nodes.includes(id)) assets[hash].nodes.push(id)
  return assets[hash].url
}

function gradient(p, n) {
  const t = p.transform
  // First row of Figma's inverse gradient transform gives the value of each
  // stop at a normalized layer position. Project the CSS line onto that row.
  const x = (t?.m00 ?? 1) / Math.max(1,n.size.x), y = (t?.m01 ?? 0) / Math.max(1,n.size.y)
  const a = Math.atan2(x, -y) * 180 / Math.PI
  const min = (t?.m02 || 0) + Math.min(t?.m00 ?? 1,0) + Math.min(t?.m01 ?? 0,0)
  const extent = Math.abs(t?.m00 ?? 1) + Math.abs(t?.m01 ?? 0) || 1
  return `linear-gradient(${round(a)}deg,${p.stops.map(s => `${color(s.color,p.opacity)} ${round(100*(s.position-min)/extent)}%`).join(',')})`
}

function background(p, n, id) {
  if (p.type === 'SOLID') { const c = color(p.color,p.opacity); return `linear-gradient(${c},${c})` }
  if (p.type === 'GRADIENT_LINEAR') return gradient(p,n)
  const url = image(p,id), t = p.transform
  if (p.type === 'VIDEO') return `url('${url}') center / cover no-repeat`
  if (p.imageScaleMode === 'STRETCH' && t?.m00 > 0 && t?.m11 > 0 && !t.m01 && !t.m10) {
    const x = Math.abs(1-t.m00) < .0001 ? 50 : 100*t.m02/(1-t.m00)
    const y = Math.abs(1-t.m11) < .0001 ? 50 : 100*t.m12/(1-t.m11)
    return `url('${url}') ${round(x)}% ${round(y)}% / ${round(100/t.m00)}% ${round(100/t.m11)}% no-repeat`
  }
  return `url('${url}') center / cover no-repeat`
}

function blobPath(blob) {
  const b = Buffer.from(doc.blobs[blob].bytes)
  let i = 0, result = ''
  while (i < b.length) {
    const command = b[i++], size = [0,2,2,4,6][command]
    assert.ok(size !== undefined, `Unknown vector opcode ${command}`)
    result += ['Z','M','L','Q','C'][command]
    for (let j=0;j<size;j++,i+=4) result += `${j?' ':''}${round(b.readFloatLE(i))}`
  }
  return result
}

function svg(n,id) {
  const fills = shown(n.fillPaints), strokes = shown(n.strokePaints)
  const vector = [
    ...(n.fillGeometry || []).flatMap(g => fills.filter(p=>p.type==='SOLID').slice(-1).map(p=>[g,p])),
    ...(n.strokeGeometry || []).flatMap(g => strokes.filter(p=>p.type==='SOLID').slice(-1).map(p=>[g,p])),
  ]
  if (!vector.length) return
  const v = `<svg xmlns="http://www.w3.org/2000/svg" width="${n.size.x}" height="${Math.max(n.size.y,.01)}" style="overflow:visible" aria-hidden="true">${vector.map(([g,p])=>`<path d="${blobPath(g.commandsBlob)}" fill="${color(p.color,p.opacity)}"${g.windingRule==='EVENODD'?' fill-rule="evenodd"':''}/>`).join('')}</svg>`
  return v
}

function textCSS(n) {
  const f=n.fontName, size=n.fontSize, line=n.lineHeight, tracking=n.letterSpacing
  const family=f?.family
  const fallback=family === 'SF Pro' ? "'SF Pro Text',-apple-system,BlinkMacSystemFont" : family === 'Alibaba PuHuiTi' ? "'Alibaba PuHuiTi Source'" : ''
  const weight=weights[f?.style?.replace(/[ -]/g,'').replace(/^SemiBold$/,'Semibold')]
  return [
    family && `font-family:"${family}",${fallback ? fallback+',' : ''}"PingFang SC",Arial,sans-serif`,
    weight && `font-weight:${weight}`, f?.style?.includes('Italic') && 'font-style:italic',
    size && `font-size:${px(size)}`,
    line?.units==='PIXELS' && `line-height:${px(line.value)}`,
    line?.units==='PERCENT' && `line-height:${round(line.value)}%`,
    tracking?.value && `letter-spacing:${tracking.units==='PIXELS'?px(tracking.value):`${round(tracking.value/100)}em`}`,
    shown(n.fillPaints).at(-1)?.color && `color:${color(shown(n.fillPaints).at(-1).color,shown(n.fillPaints).at(-1).opacity)}`,
  ].filter(Boolean).join(';')
}

function project(id, root, parent = null, order = 0, visible = true, device = false) {
  const n = doc.nodes.get(id)
  assert(n, id)
  const shownNode = visible && n.visible !== false
  device ||= deviceShell.has(id)
  const t = n.transform || {m00:1,m01:0,m02:0,m10:0,m11:1,m12:0}
  const {x:w=0,y:h=0} = n.size || {}
  const fills = shown(n.fillPaints), strokes = shown(n.strokePaints)
  const nativeVector = n.type==='VECTOR' && svg(n,id)
  const radii = n.rectangleCornerRadii || (n.rectangleTopLeftCornerRadius !== undefined ? [n.rectangleTopLeftCornerRadius,n.rectangleTopRightCornerRadius,n.rectangleBottomRightCornerRadius,n.rectangleBottomLeftCornerRadius] : null)
  const backgrounds = (n.type!=='TEXT' && !nativeVector) ? fills.map(p=>background(p,n,id)).reverse() : []
  const separateBackgrounds=backgrounds.length>1 && fills.some(p=>p.type==='IMAGE' && p.opacity<.999)
  const effects=shown(n.effects)
  const shadows=effects.filter(x=>x.type==='DROP_SHADOW').map(x=>`${px(x.offset?.x)} ${px(x.offset?.y)} ${px(x.radius)} ${px(x.spread)} ${color(x.color)}`)
  const blur=effects.find(x=>x.type==='FOREGROUND_BLUR')
  const glass=effects.find(x=>x.type==='BACKGROUND_BLUR')
  const line=(n.textData?.characters || '').replaceAll('\u2028','\n')
  const runStyles = new Map((n.textData?.styleOverrideTable || []).map(s=>[s.styleID,textCSS(s)]))
  const runs=[]
  for(let i=0;i<line.length;i++) {
    const css=runStyles.get(n.textData?.characterStyleIDs?.[i]) || ''
    if(runs.at(-1)?.css===css) runs.at(-1).text+=line[i]
    else runs.push({text:line[i],css})
  }
  const text = n.type==='TEXT'
  const separateStroke = [n.borderTopWeight,n.borderRightWeight,n.borderBottomWeight,n.borderLeftWeight]
  const drawBorder = !text && !nativeVector && strokes[0]?.color && ((n.strokeWeight||0)>0 || separateStroke.some(Boolean))
  const css=[
    n.type==='ELLIPSE' ? 'border-radius:50%' : radii ? `border-radius:${radii.map(px).join(' ')}` : n.cornerRadius ? `border-radius:${px(n.cornerRadius)}` : '',
    backgrounds.length && !separateBackgrounds && `background:${backgrounds.join(',')}`,
    n.opacity!==undefined&&n.opacity!==1&&`opacity:${round(n.opacity)}`,
    n.frameMaskDisabled===false && n.type==='FRAME' && 'overflow:hidden',
    drawBorder && (n.borderStrokeWeightsIndependent
      ? `box-shadow:inset 0 ${px(separateStroke[0])} 0 ${color(strokes[0].color,strokes[0].opacity)}`
      : `box-shadow:inset 0 0 0 ${px(n.strokeWeight)} ${color(strokes[0].color,strokes[0].opacity)}`),
    shadows.length && `box-shadow:${[...shadows,...(drawBorder&&!n.borderStrokeWeightsIndependent?[`inset 0 0 0 ${px(n.strokeWeight)} ${color(strokes[0].color,strokes[0].opacity)}`]:[])].join(',')}`, blur && `filter:blur(${px(blur.radius/2)})`, glass && `backdrop-filter:blur(${px(glass.radius/2)})`,
    text && textCSS(n), text && `text-align:${(n.textAlignHorizontal||'LEFT').toLowerCase()}`,
    text && `white-space:pre-wrap;${n.textAlignVertical==='CENTER'?'align-content:center;':''}`,
    (t.m00!==1||t.m01||t.m10||t.m11!==1)&&`transform-origin:0 0;transform:matrix(${[t.m00,t.m10,t.m01,t.m11,0,0].map(round).join(',')})`,
  ].filter(Boolean).join(';')
  const video=fills.find(p=>p.type==='VIDEO')
  mapping.push({id,root,parent,order,name:n.name,type:n.type,visible:shownNode,size:n.size,transform:t,css,
    runtime: !shownNode?'hidden design alternative':device?'browser presentation chrome':id.startsWith('5394:')?'PatientFooter / shared implant link':`[data-figma-node="${id}"]`})
  return {
    id, name: n.name || '', type: n.type, x: id===root?0:round(t.m02), y:id===root?0:round(t.m12), w:round(w), h:round(h), css,
    ...(line ? { text:line, ...(runs.some(r=>r.css)?{runs}:{}), ...(n.derivedTextData?.baselines?.length>1 ? { breaks:n.derivedTextData.baselines.slice(1).map(l=>l.firstCharacter) }: {}) } : {}),
    ...(nativeVector ? { vector:nativeVector } : {}),
    ...(separateBackgrounds ? { paints:backgrounds.toReversed().map((background,i)=>({background,opacity:fills[i].type==='IMAGE'?round(fills[i].opacity):1,...(fills[i].blendMode!=='NORMAL'?{mixBlendMode:fills[i].blendMode.toLowerCase().replaceAll('_','-')}: {})})) } : {}),
    ...(video ? { poster:image(video,id), video:video.image.name.includes('车院长')?'doctor':'cases' } : {}),
    ...(!shownNode||device?{hidden:true}:{}),
    children:(doc.children.get(id)||[]).map((c,i)=>project(c,root,id,i,shownNode,device)),
  }
}

const base = Object.fromEntries(fields.map(id=>[id,project(id,id)]))
const layout = n => `left:${px(n.x)};top:${px(n.y)};width:${px(n.w)};height:${px(n.h)};${n.css}`
function render(n, includeChrome) {
  if(n.hidden&&!includeChrome) return ''
  return `<div data-figma-node="${n.id}" style="${esc(layout(n))}">${n.paints?.map(p=>`<i style="position:absolute;inset:0;background:${esc(p.background)};opacity:${p.opacity}"></i>`).join('')||''}${n.text ? (n.runs||[{text:n.text,css:''}]).map(r=>`<span style="${esc(r.css)}">${esc(r.text)}</span>`).join('') : n.vector || ''}${n.children.map(c=>render(c,includeChrome)).join('')}</div>`
}
for (const [key,id] of Object.entries({zh:'5393:73',en:'5393:732'})) {
  save(`${out}/${key}.json`, {root:base[id], secondCase:base[key==='zh'?'5402:1606':'5403:1632']})
  fs.writeFileSync(`${folder}/baseline-${key}.html`,`<!doctype html><html lang="${key}"><meta charset=utf-8><link rel=stylesheet href="/fonts/home-source-fonts.css"><link rel=stylesheet href="./baseline.css"><title>${key} implant source</title>${render(base[id],false)}`)
}
save(`${out}/floating.json`,base['5393:1345'].children.find(c=>c.id==='5393:1482'))
save(`${out}/faq.json`,Object.fromEntries(Object.entries(faqAnswers).map(([lang, ids])=>[
  lang, ids.map(id=>{const {text,css,runs}=project(id,id); return {id,text,css,runs}}),
])))
fs.writeFileSync(`${folder}/baseline.css`,'html,body{margin:0} [data-figma-node]{position:absolute;box-sizing:border-box;margin:0} svg{display:block} \n')
save(`${folder}/node-map.json`,{source:doc.file,sha256:doc.sha256,exportedAt:doc.exportedAt,nodes:mapping})
save(`${folder}/assets.json`,assets)
;(async()=>{for(const generate of pending)await generate();console.log(`Projected ${mapping.length} nodes and ${pending.length} images.`)})().catch(e=>{console.error(e);process.exitCode=1})
