import type { HomeSourceNodeData } from '@/components/common/HomeSourceNode.vue'

type Box = { x:number; y:number; width:number; height:number }
type Options = { heightGroups?:string[][]; texts?:Record<string,string>; styles?:Record<string,string>; hidden?:string[] }
const withoutComments = (css:string) => css.replace(/\/\*[\s\S]*?\*\//g, '')
const number = (css:string, property:string, fallback:number) => {
  const values = [...withoutComments(css).matchAll(new RegExp(`(?:^|;)\\s*${property}:\\s*(-?[\\d.]+)px(?=\\s*(?:;|$))`, 'g'))]
  return values.length ? Number(values[values.length-1]![1]) : fallback
}
const declarations = (css:string, property:string) => { const values=[...withoutComments(css).matchAll(new RegExp(`(?:^|;)\\s*${property}:\\s*([^;]+)`, 'g'))]; return values[values.length-1]?.[1]?.trim() }
let context:CanvasRenderingContext2D|null
const widths = new Map<string,number>()
function textWidth(text:string,font:string) {
  const key = `${font}\0${text}`
  if (widths.has(key)) return widths.get(key)!
  context ||= document.createElement('canvas').getContext('2d')
  if (!context) return text.length * 8
  context.font = font
  const width = context.measureText(text).width
  if (widths.size > 30000) widths.clear()
  widths.set(key,width)
  return width
}
export function clearSourceFontMeasurements() { widths.clear() }

/** Reflow translated text using the copied Auto Layout direction and original
 * gaps. Chinese uses its untouched source tree. No image dimensions are inferred
 * from translated copy, and no text is ellipsized or scaled to hide overflow. */
export function sourceLocaleLayout(root:HomeSourceNodeData, translate:(text:string)=>string, options:Options={}) {
  const result:Record<string,string> = {}, preferred=new Map<string,number>(), minimums=new Map<string,number>(), original=new Map<string,Box>()
  const anchors=new Map<string,{x:number;y:number}>()
  const parents=new Map<string,HomeSourceNodeData>()
  function index(node:HomeSourceNodeData) { for(const child of node.children) { parents.set(child.id,node); index(child) } }
  index(root)
  const textContent=new Map<string,boolean>()
  const navigation=(node:HomeSourceNodeData)=>node.name==='Navigation'&&node.width>700
  const hasText=(node:HomeSourceNodeData):boolean=>{
    if(!textContent.has(node.id))textContent.set(node.id,node.type==='TEXT'&&Boolean(node.text)||node.children.some(hasText))
    return textContent.get(node.id)!
  }
  const hidden=new Set(options.hidden)
  function dimension(css:string,property:string,fallback:number,base:number) {
    const value=declarations(css,property)
    if(!value)return fallback
    if(/^-?[\d.]+px$/.test(value))return parseFloat(value)
    if(/^-?[\d.]+%$/.test(value))return parseFloat(value)*base/100
    const expression=value.match(/^calc\(\s*(-?[\d.]+)%\s*([+-])\s*([\d.]+)px\s*\)$/)
    return expression ? Number(expression[1])*base/100+(expression[2]==='+'?1:-1)*Number(expression[3]) : fallback
  }
  function maxWidth(node:HomeSourceNodeData, base:number) {
    const css=node.css+';'+(node.layoutCss||'')+';'+(options.styles?.[node.id]||'')
    const value=declarations(css,'max-width')
    if(!value)return Number.POSITIVE_INFINITY
    if(/^-?[\d.]+px$/.test(value))return parseFloat(value)
    if(/^-?[\d.]+%$/.test(value))return parseFloat(value)*base/100
    return Number.POSITIVE_INFINITY
  }
  const box = (node:HomeSourceNodeData):Box => {
    if (!original.has(node.id)) {
      // Business data can append updated geometry to the copied source CSS
      // (e.g. a physician name filling its identity column). Use its final
      // declaration, including %/calc(), rather than the stale export width.
      const css=node.css+';'+(options.styles?.[node.id]||'')
      const parent=parents.get(node.id), base=parent?box(parent):{width:node.width,height:node.height}
      const b={x:dimension(css,'left',node.x,base.width),y:dimension(css,'top',node.y,base.height),width:dimension(css,'width',node.width,base.width),height:dimension(css,'height',node.height,base.height)}
      // Native mirrored image fills use an anchor at their far edge. Layout
      // uses the visual bounds; write the original matrix anchor back later.
      const matrix=declarations(node.css,'transform')?.match(/^matrix\(\s*(-?1),\s*0,\s*0,\s*(-?1),\s*0,\s*0\)$/)
      const offset={x:matrix?.[1]==='-1'?b.width:0,y:matrix?.[2]==='-1'?b.height:0}
      if(matrix&&/transform-origin:\s*0(?:px)?\s+0(?:px)?/.test(node.css)) {
        anchors.set(node.id,offset);b.x-=offset.x;b.y-=offset.y
      }
      original.set(node.id,b)
    }
    return original.get(node.id)!
  }
  const children = (node:HomeSourceNodeData) => node.children.filter(child=>child.visible&&!hidden.has(child.id)&&!/(?:^|;)\s*display:\s*none/.test(options.styles?.[child.id]||''))
  // A masked table and its border occupy the same canvas. Both are
  // absolutely positioned, so counting them as flex siblings adds a blank
  // screen after the last country when a visitor swipes horizontally.
  const direction = (node:HomeSourceNodeData) => node.name === 'Mask group' &&
    children(node).every(child => declarations(child.layoutCss || child.css, 'position') === 'absolute')
    ? 'free' : /display:\s*(?:inline-)?flex/.test(node.layoutCss||'')
    ? /flex-direction:\s*column/.test(node.layoutCss||'') ? 'column'
      : /flex-wrap:\s*wrap/.test(node.layoutCss||'')&&children(node).some(child=>Math.abs(box(child).y-box(children(node)[0]!).y)>1) ? 'free' : 'row'
    : 'free'
  function containerPadding(node:HomeSourceNodeData) {
    const css=node.layoutCss||'', values=declarations(css,'padding')?.split(/\s+/).map(parseFloat)||[]
    return {
      top:number(css,'padding-top',values[0]??0),
      left:number(css,'padding-left',values[3]??values[1]??values[0]??0),
      right:number(css,'padding-right',values[1]??values[0]??0),
    }
  }
  function metrics(node:HomeSourceNodeData) {
    const css=node.css+';'+(options.styles?.[node.id]||'')
    const size=number(css,'font-size',16), line=number(css,'line-height',size*1.5)
    const font=`${declarations(css,'font-weight')||'400'} ${size}px ${declarations(css,'font-family')||'sans-serif'}`
    const raw=options.texts?.[node.id]??node.text
    // Canvas measureText does not implement CSS text-transform. Measure what
    // the browser actually paints or uppercase captions will overlap below.
    const translated=translate(raw), transform=declarations(css,'text-transform')
    const text=transform==='uppercase'?translated.toLocaleUpperCase():transform==='lowercase'?translated.toLocaleLowerCase():translated
    const spacing=number(css,'letter-spacing',0)
    // CSS adds tracking to each character, including the final character.
    // Dev Mode often places a percentage comment after line-height; parsing
    // through that comment must not drop the following letter-spacing rule.
    const measure=(value:string)=>textWidth(value,font)+[...value].length*spacing
    return {text,font,line,measure,changed:text!==node.text,natural:Math.max(0,...text.split('\n').map(measure))}
  }
  function desired(node:HomeSourceNodeData):number {
    if(preferred.has(node.id))return preferred.get(node.id)!
    const b=box(node), kids=children(node), mode=direction(node)
    if(navigation(node))return b.width
    let width=b.width
    if(node.type==='TEXT'&&node.text) {
      const m=metrics(node)
      if(m.changed&&b.height<=m.line*1.5)width=Math.max(width,Math.ceil(m.natural)+2)
    } else if(kids.length&&mode==='row') {
      const ordered=[...kids].sort((a,b)=>box(a).x-box(b).x)
      width+=ordered.reduce((sum,child)=>sum+Math.max(0,desired(child)-box(child).width),0)
    } else if(kids.length&&(mode==='column'||mode==='free'&&!node.svg&&!/url\(/.test(node.css)&&kids.every(hasText))) {
      width=Math.max(width,...kids.map(child=>b.width-box(child).width+desired(child)))
    }
    width=Math.min(width,maxWidth(node,b.width))
    preferred.set(node.id,width)
    return width
  }
  function minimum(node:HomeSourceNodeData):number {
    if(minimums.has(node.id))return minimums.get(node.id)!
    const b=box(node),kids=children(node),mode=direction(node)
    let width=0
    if(!hasText(node))width=b.width
    else if(node.type==='TEXT'&&node.text) {
      const m=metrics(node)
      // Numeric ratings and unchanged native rich-text runs cannot be
      // compressed: their authored spans retain their own pixel widths.
      if(!m.changed&&(node.textLines||node.textRuns||node.textParagraphs||/^[\d\s.,%+$€¥/–-]+$/.test(node.text)))width=Math.max(b.width,m.natural)
    } else if(kids.length) {
      const padding=containerPadding(node)
      if(mode==='row') {
        const ordered=[...kids].sort((a,b)=>box(a).x-box(b).x)
        width=padding.left+padding.right+ordered.reduce((sum,child,i)=>sum+minimum(child)+(i?Math.max(0,box(child).x-box(ordered[i-1]!).x-box(ordered[i-1]!).width):0),0)
      } else width=padding.left+padding.right+Math.max(0,...kids.map(minimum))
    }
    minimums.set(node.id,width)
    return width
  }
  function textHeight(node:HomeSourceNodeData,width:number) {
    const m=metrics(node)
    // The browser paints explicitly non-wrapping counters on one line,
    // even if their glyphs are wider than the original text bounds.
    if (/^nowrap(?:\s*!important)?$/i.test(declarations(options.styles?.[node.id]||'', 'white-space')||'')) {
      return Math.max(box(node).height, m.line)
    }
    let lines=0
    for(const paragraph of m.text.split('\n')) {
      if(!paragraph){lines++;continue}
      let used=0; lines++
      for(const token of paragraph.match(/\s+|\S+/g)||[]) {
        const measured=m.measure(token)
        // Browser glyph advances round per run. Leave one CSS pixel at a
        // wrap boundary instead of accepting a nearly fitting extra word.
        if(used&&used+measured>width-1&&!/^\s+$/.test(token)){lines++;used=0}
        if(measured>width-1) {
          for(const char of token) {
            const size=m.measure(char)
            if(used&&used+size>width-1){lines++;used=0}
            used+=size
          }
        } else used+=used||!/^\s+$/.test(token)?measured:0
      }
    }
    const css=node.css+';'+(options.styles?.[node.id]||'')
    const lineClamp=Number.parseInt(declarations(css,'-webkit-line-clamp') || '',10)
    if (lineClamp > 0 && /overflow(?:-y)?:\s*(?:hidden|clip)/.test(css)) lines=Math.min(lines,lineClamp)
    return Math.max(box(node).height,Math.ceil(lines*m.line))
  }
  // The cost comparison is exported as one label and a nested group
  // of three prices per row. All rows must use the same column lines.
  function comparison(node: HomeSourceNodeData, rows:HomeSourceNodeData[]):Box|undefined {
    if(node.name!=='Table'||!rows.length||!rows.every(r=>/^Table (Header|Row)$/.test(r.name)))return
    const entries=rows.map(r=>{
      const [label,amounts]=children(r)
      if(!label||!amounts||children(r).length!==2||children(amounts).length!==3)return
      const cells=[label,...children(amounts)]
      if(!cells.every(cell=>children(cell).length===1&&children(cell)[0]!.type==='TEXT'))return
      return {r,amounts,cells}
    })
    if(entries.some(row=>!row))return
    const b=box(node), first=entries[0]!, inset=box(first.r).x
    const start=box(first.amounts).x
    const colWidth=(b.width-2*inset-start)/3
    const geometry=(x:number,y:number,w:number,h:number)=>`left:${x}px;top:${y}px;width:${w}px;height:${h}px;`
    let y=box(first.r).y
    for(const entry of entries){
      const {r,amounts,cells}=entry!
      const top=box(amounts).y
      const lines=cells.map((cell,i)=>{
        const text=children(cell)[0]!, t=box(text)
        const w=(i?colWidth:start)-2*t.x
        const h=textHeight(text,w)
        return {cell,text,w,h}
      })
      const height=Math.max(box(r).height-top,...lines.map(({cell,text,h})=>box(cell).height-box(text).height+h))
      result[r.id]=geometry(inset,y,b.width-2*inset,height+top)
      result[amounts.id]=geometry(start,top,3*colWidth,height)
      lines.forEach(({cell,text,w,h},i)=>{
        result[cell.id]=geometry(i?(i-1)*colWidth:0,i?0:top,i?colWidth:start,height)
        result[text.id]=geometry(box(text).x,(height-h)/2,w,h)+`white-space:pre-wrap;overflow-wrap:${i ? 'normal' : 'anywhere'};word-break:normal;text-align:left;`
      })
      y+=height+top
    }
    const height=y+inset
    result[node.id]=`width:${b.width}px;height:${height}px;`
    return {...b,height}
  }
  const sharedHeights = new Map<string,number>()
  function visit(node:HomeSourceNodeData,assigned:number):Box {
    // Measure wrapped text at the same maximum width the browser renders.
    // Otherwise CSS constrains the text after this pass and its additional
    // lines overlap the next source node.
    const b=box(node), width=Math.max(1,Math.min(assigned,maxWidth(node,b.width))), kids=children(node), mode=direction(node)
    const grouped=comparison(node,kids)
    if(grouped)return grouped
    const table = node.name === 'Table' && kids.every(child => child.name === 'Table Cell' || child.name === 'Header Cell')
    const definitionGrid = node.name === 'Definition List' && kids.every(child => child.name === 'Definition Term' || child.name === 'Definition Description')
    // Collapsed accordions intentionally keep their descendants mounted.
    // Translation must not turn a zero-height hidden state into an open panel.
    if(b.height<=0&&/overflow(?:-y)?:\s*(?:hidden|clip)/.test(node.css+';'+(options.styles?.[node.id]||'')))return {...b,width,height:0}
    // The live shared navigation already owns label wrapping, menus and its
    // compact rows. Do not measure its replaced Figma children a second time.
    if(navigation(node))return {...b,width}
    if(node.type==='TEXT'&&node.text&&node.text!=='\uf005') {
      const m=metrics(node)
      // Public records can already use Latin names. Even without a dictionary
      // replacement they need wrapping when the assigned identity column is
      // narrower than the name. Preserve untouched native rich-text runs.
      if(!sharedHeights.has(node.id)&&!m.changed&&(m.natural<=width+1||node.textLines||node.textRuns||node.textParagraphs))return {...b,width}
      const height=Math.max(textHeight(node,width),sharedHeights.get(node.id)??0)
      result[node.id]=`width:${width}px;height:${height}px;white-space:pre-wrap;overflow-wrap:anywhere;word-break:normal;`
      return {...b,width,height}
    }
    if(!kids.length)return {...b,width}
    // A caller may explicitly clip an authored container to its visible
    // content. Do not reserve space for its hidden translated descendants.
    const visibleHeightLimit = number(node.css+';'+(options.styles?.[node.id]||''), 'max-height', Number.POSITIVE_INFINITY)
    const ordered=[...kids].sort((a,b)=>mode==='row'?box(a).x-box(b).x:box(a).y-box(b).y||box(a).x-box(b).x)
    // A centered child's x is its alignment offset, not container padding.
    // Treating it as padding pushed long translations to the right edge.
    const insets=containerPadding(node)
    const left=mode==='free'?Math.min(...kids.map(k=>box(k).x)):insets.left
    // An absolute close icon may sit inside the panel's padding. It must not
    // reduce the inset available to a wider translated heading/body column.
    const right=mode==='free'?Math.max(insets.right,b.width-Math.max(...kids.map(k=>box(k).x+box(k).width)),0):insets.right
    const usable=Math.max(1,width-left-right)
    const sizes=new Map<string,number>()
    const grid = /display:\s*(?:inline-)?grid/.test(node.layoutCss || '')
    if(mode==='row') {
      const columns=ordered.length>1&&ordered.every(k=>k.type!=='TEXT'&&box(k).height>=80&&box(k).width>=120)
      // Distributed space is available to translated labels. Only the
      // authored gap is reserved; recompute the remaining space after sizing.
      const distributed=ordered.length>1&&/justify-content:\s*space-between/.test(node.layoutCss||'')
      const gaps=distributed ? number(node.layoutCss||'','gap',0)*(ordered.length-1) : ordered.slice(1).reduce((sum,k,i)=>sum+Math.max(0,box(k).x-box(ordered[i]!).x-box(ordered[i]!).width),0)
      const desiredTotal=ordered.reduce((sum,k)=>sum+desired(k),0), available=Math.max(1,usable-gaps)
      const flexible=ordered.filter(hasText)
      const fixed=ordered.filter(k=>!flexible.includes(k)).reduce((sum,k)=>sum+box(k).width,0)
      const flexDesired=flexible.reduce((sum,k)=>sum+desired(k),0)
      const minimumTotal=flexible.reduce((sum,k)=>sum+Math.min(desired(k),minimum(k)),0)
      const remaining=Math.max(0,available-fixed-minimumTotal)
      for(const k of ordered) sizes.set(k.id,columns ? box(k).width : desiredTotal<=available
        ? flexible.length===1&&flexible[0]===k&&k.type!=='TEXT'&&!/^Heading /.test(k.name)&&
          !(ordered.length===1&&/justify-content:\s*center/.test(node.layoutCss||'')) ? Math.max(desired(k),available-fixed) : desired(k)
        : flexible.includes(k)?Math.max(1,Math.min(desired(k),minimum(k))+(desired(k)-Math.min(desired(k),minimum(k)))*remaining/Math.max(1,flexDesired-minimumTotal)):box(k).width)
    } else for(const k of ordered) {
      const c=box(k)
      const positioned=declarations(k.layoutCss||'','position')==='absolute'
      // The final, unpaired card still occupies one authored grid track.
      const cardColumn=mode==='free'&&c.width>=120&&c.height>=80&&(grid || ordered.some(s=>
        s!==k&&Math.abs(box(s).y-c.y)<=1&&Math.abs(box(s).width-c.width)<=1&&Math.abs(box(s).height-c.height)<=1))
      // Small absolute labels hug their copy over an image; side columns and
      // cards retain their authored widths. Otherwise a city becomes a
      // vertical string while the last card expands into unused grid space.
      const overlayLabel=positioned&&c.width<b.width&&c.height<80
      const blockers=mode==='free'?ordered.filter(s=>s!==k&&box(s).x>=c.x+c.width-1&&box(s).y<c.y+c.height&&box(s).y+box(s).height>c.y):[]
      const edge=Math.min(width-(overlayLabel?insets.right:right),...blockers.map(s=>box(s).x-Math.max(0,box(s).x-c.x-c.width)))
      const available=Math.max(1,edge-(mode==='column'&&!positioned?left:c.x))
      // A wide centred content column has a deliberate maximum width in the
      // source, even when the exported CSS expresses it only through its
      // geometry. Let translated text wrap inside it instead of expanding the
      // column towards the viewport edges and shifting the whole page left.
      const centeredPageColumn = mode==='column' && !positioned && /align-items:\s*center/.test(node.layoutCss||'')
        && b.width >= 700 && c.width >= 400 && c.width < b.width - 1
      // Explicit viewport-wide source backgrounds extend beyond the centered
      // design canvas; clamping their text-bearing children cuts off the right.
      const fullBleed = c.width > b.width && /(?:^|;)\s*width:\s*[\d.]+px/.test(options.styles?.[k.id]||'')
      const definitionTerm = definitionGrid && k.name === 'Definition Term'
      const definitionWidth = definitionTerm ? Math.min(Math.max(c.width, desired(k)), width * .38) : c.width
      sizes.set(k.id,definitionGrid ? definitionWidth : table || fullBleed || !hasText(k) ? c.width : cardColumn||positioned&&!overlayLabel||centeredPageColumn ? Math.min(c.width,available) : mode==='column'&&k.type==='TEXT' ? available : Math.min(Math.max(c.width,desired(k)),available))
    }
    const laid=ordered.map(k=>({node:k,old:box(k),next:visit(k,sizes.get(k.id)!)}))
    // Cells are authored as independent absolute layers. Synchronize each
    // grid row to its tallest translated cell before positioning later rows.
    if (table || definitionGrid) for (const item of laid) {
      const row = laid.filter(other => Math.abs(other.old.y-item.old.y)<1)
      const height = Math.max(...row.map(other => other.next.height))
      row.forEach(other => { other.next.height = height })
    }
    let definitionShift = 0
    if (definitionGrid) {
      definitionShift = Math.max(0, ...laid.filter(item => item.node.name === 'Definition Term').map(item => item.next.width - (Math.min(...laid.filter(row => row.node.name === 'Definition Description' && Math.abs(row.old.y-item.old.y)<1).map(row => row.old.x), width) - item.old.x - 24)))
      for (const item of laid.filter(item => item.node.name === 'Definition Description')) {
        const target = Math.max(1, item.old.width - definitionShift)
        item.next = visit(item.node, target)
      }
      for (const item of laid) {
        const row = laid.filter(other => Math.abs(other.old.y-item.old.y)<1)
        const height = Math.max(...row.map(other => other.next.height))
        row.forEach(other => { other.next.height = height })
      }
    }
    // Native grid tracks may differ by a pixel after fractional rounding.
    // Group by the original row, before a longer translation shifts later rows.
    // Leave asymmetric editorial columns and layered artwork alone.
    const synced = new Set<string>()
    for (const first of laid) {
      const isButton = (item: typeof first) => /^(Button|Link)$/.test(item.node.name)
      if (synced.has(first.node.id) || first.node.type === 'TEXT' ||
          (first.old.height < 80 && !isButton(first))) continue
      const row = laid.filter(item => item.node.type !== 'TEXT' &&
        Math.abs(item.old.y - first.old.y) <= 1 &&
        Math.abs(item.old.height - first.old.height) <= 1 &&
        (Math.abs(item.old.width - first.old.width) <= 1 || isButton(first) && isButton(item)))
      if (row.length < 2 || row.some((item,i) => i && row[i-1]!.old.x + row[i-1]!.old.width > item.old.x + 1)) continue
      const height = Math.max(...row.map(item => item.next.height))
      for (const item of row) {
        synced.add(item.node.id)
        const extra = height - item.next.height
        if (extra > 0 && isButton(item) && item.old.height < 80) {
          for (const child of children(item.node)) {
            const style = result[child.id] || ''
            result[child.id] = style + `top:${number(style, 'top', box(child).y) + extra / 2}px;`
          }
        }
        item.next.height = height
      }
    }
    let maxBottom=0
    const rowHeight=Math.max(0,...laid.map(k=>k.next.height-k.old.height))
    const rowWidth=laid.reduce((total,item,i)=>total+item.next.width+(i?Math.max(0,item.old.x-laid[i-1]!.old.x-laid[i-1]!.old.width):0),0)
    const distributedGap=mode==='row'&&laid.length>1&&/justify-content:\s*space-between/.test(node.layoutCss||'')
      ? Math.max(0,(usable-laid.reduce((sum,item)=>sum+item.next.width,0))/(laid.length-1)) : undefined
    const rowStart=/justify-content:\s*center/.test(node.layoutCss||'')?left+Math.max(0,usable-rowWidth)/2
      : /justify-content:\s*(?:flex-)?end/.test(node.layoutCss||'')?width-right-rowWidth:laid[0]?.old.x||left
    for(let i=0;i<laid.length;i++) {
      const item=laid[i]!, c=item.old
      let x=c.x,y=c.y
      if(mode==='row') {
        if(i) {const prev=laid[i-1]!;x=prev.next.x+prev.next.width+(distributedGap??Math.max(0,c.x-prev.old.x-prev.old.width))} else x=rowStart
        if(/align-items:\s*center/.test(node.layoutCss||''))y+=Math.max(0,rowHeight-(item.next.height-c.height))/2
      } else {
        // Decorative overlays can lack a position declaration in the Auto
        // Layout export. Keep their canvas coordinates (e.g. edge fades).
        const positioned=declarations(item.node.layoutCss||'','position')==='absolute'||
          (!hasText(item.node)&&c.y<insets.top&&c.height>=b.height-1)
        if(mode==='column'&&!positioned&&/align-items:\s*center/.test(node.layoutCss||''))x=left+Math.max(0,usable-item.next.width)/2
        else if(mode==='column'&&!positioned&&/align-items:\s*(?:flex-)?end/.test(node.layoutCss||''))x=width-right-item.next.width
        if (definitionGrid && item.node.name === 'Definition Description') {
          x = c.x + definitionShift
        }
        for(let j=0;j<i;j++) {
          const prev=laid[j]!
          if(prev.old.y+prev.old.height<=c.y+1&&(definitionGrid || prev.old.x<c.x+c.width&&prev.old.x+prev.old.width>c.x))
            y=Math.max(y,prev.next.y+prev.next.height+Math.max(0,c.y-prev.old.y-prev.old.height))
        }
      }
      item.next.x=x;item.next.y=y
      const size=item.next
      const anchor=anchors.get(item.node.id)
      result[item.node.id]=(result[item.node.id]||'')+`left:${x+(anchor?.x||0)}px;top:${y+(anchor?.y||0)}px;width:${size.width}px;height:${size.height}px;`
      const clipsChildren=/overflow(?:-y)?:\s*(?:hidden|clip)/.test(node.css+';'+(options.styles?.[node.id]||''))
      // A larger photo is intentionally cropped by its original viewport.
      // Its unchanged hidden pixels cannot increase the translated card height.
      maxBottom=Math.max(maxBottom,clipsChildren&&!hasText(item.node)?Math.min(b.height,y+size.height):y+size.height)
    }
    const oldBottom=Math.max(...kids.map(k=>box(k).y+box(k).height)), padding=Math.max(0,b.height-oldBottom)
    const height=Math.min(visibleHeightLimit,Math.max(b.height,maxBottom+padding,sharedHeights.get(node.id)??0))
    result[node.id]=`width:${width}px;height:${height}px;`
    return {...b,width,height}
  }
  let dimensions=visit(root,box(root).width)
  // Compare like-for-like content inside a card row after measuring the
  // actual locale. Reflow from the original coordinates, never a shifted box.
  for(const group of options.heightGroups??[]) {
    const heights=group.map(id=>number(result[id]||'','height',0))
    const tallest=Math.max(...heights)
    if(heights.every(h=>h>0)&&heights.some(h=>h<tallest)) {
      group.forEach(id=>sharedHeights.set(id,tallest))
    }
  }
  if(sharedHeights.size) dimensions=visit(root,box(root).width)
  return {styles:result,height:dimensions.height}
}
