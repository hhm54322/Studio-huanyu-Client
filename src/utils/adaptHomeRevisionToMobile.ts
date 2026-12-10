import type { HomeSourceNodeData } from '@/components/common/HomeSourceNode.vue'

const layoutValue = (node: HomeSourceNodeData, key: string) => node.layoutCss?.match(new RegExp(`(?:^|;)\\s*${key}:\\s*([^;]+)`))?.[1]
const isImage = (node: HomeSourceNodeData) => node.css.includes('url(')
const isIcon = (node: HomeSourceNodeData) => /^(?:Icon|Vector)(?:[ \d]|$)/.test(node.name) || Boolean(node.svg)
const isBadge = (node: HomeSourceNodeData) => node.width === node.height && node.width <= 84 &&
  node.children.some(child => /^\d{2}$/.test(child.text))
const isRoot = (node: HomeSourceNodeData) => node.width === 1440

// Source icons are assembled from individually positioned vector paths.
function keepIconGeometry(node: HomeSourceNodeData, root = true): HomeSourceNodeData {
  return {
    ...node,
    layoutCss: root ? `${node.css};position:relative;inset:auto;flex:none;` : node.css,
    children: node.children.map(child => keepIconGeometry(child, false)),
  }
}

/** Preserve the grain of the desktop design while moving cards and copy into
 * regular document flow at phone widths. Small icon rows remain horizontal. */
export function adaptHomeRevisionToMobile(node: HomeSourceNodeData, fixedRoots: ReadonlySet<string> = new Set(), compact = false, autoLayoutDefaults = false): HomeSourceNodeData {
  if (fixedRoots.has(node.id)) return node
  if (isIcon(node)) return keepIconGeometry(node)
  const layout = node.layoutCss || node.css
  const base = layout.replace(/(?:^|;)\s*(?:width|height|position|inset|top|left|padding|gap|row-gap|column-gap|overflow|transform)\s*:[^;]*/g, '')
  const details = ['position:relative', 'inset:auto', 'min-width:0', 'max-width:100%', 'margin:0']
  const children = node.children.filter(child => child.visible)
  const root = isRoot(node)
  const row = layoutValue(node,'flex-direction') === 'row' || autoLayoutDefaults && layoutValue(node,'display')?.includes('flex') && layoutValue(node,'flex-direction') !== 'column'
  const grid = layoutValue(node,'display') === 'grid'
  const severalCards = children.filter(x => x.width > 230 && x.height > 120 && !x.text).length >= 2
  const isAction = /^(Link|Button)( |$)/.test(node.name) && node.height <= 72
  const badge = isBadge(node)
  const artwork = isImage(node) && node.width <= 84 && node.height <= 84
  const compactRow = isAction || row && !severalCards && children.some(child => isIcon(child) || isBadge(child) || isImage(child) && child.width <= 84)
  if (node.type === 'TEXT') {
    details.push('width:auto','height:auto','white-space:pre-wrap','overflow-wrap:break-word')
    const size = Number(layoutValue(node,'font-size')?.replace('px',''))
    if (size >= 40) details.push('font-size:clamp(28px,7vw,38px)','line-height:1.18')
    else if (size >= 34) details.push('font-size:28px','line-height:1.25')
    else if (size >= 22) details.push('font-size:20px','line-height:1.28')
    else if (size >= 14) details.push('line-height:1.45')
    if (compact) details.push('flex:0 1 auto')
  } else if (isImage(node) && (!children.length || artwork)) {
    if (artwork) details.push(`width:${node.width}px`,`height:${node.height}px`,'flex:none')
    else details.push('width:100%','height:auto',`aspect-ratio:${node.width}/${node.height}`,'overflow:hidden')
  } else if (badge) {
    details.push(`width:${node.width}px`,`height:${node.height}px`,'flex:none')
  } else if (children.length) {
    details.push('display:flex',`flex-direction:${compactRow ? 'row' : 'column'}`,'height:auto')
    if (compactRow) details.push('align-items:center',`gap:${Math.min(Number.parseFloat(layoutValue(node,'gap') || '8'), 12)}px`)
    else {
      const gap = Number(layoutValue(node,'gap')?.replace('px','') || 0)
      details.push('align-items:stretch',`gap:${grid || severalCards ? 16 : Math.min(gap,24)}px`)
    }
    if (isAction) details.push('width:max-content','min-height:44px','max-width:100%','padding:10px 14px')
    else if (root) details.push('width:100%','padding:42px 18px')
    else {
      details.push(compact ? 'width:auto' : 'width:100%')
      const pad = (layoutValue(node,'padding') || '').split(' ').map(x=>Number(x.replace('px','')) || 0)
      const styled = /(?:background|border-radius|border):/.test(layout)
      const top = Math.min(20,pad[0] || 0)
      const side = Math.min(18,pad[1] ?? (autoLayoutDefaults ? pad[0] : 0) ?? 0)
      if((styled || autoLayoutDefaults) && (top || side)) details.push(`padding:${top}px ${side}px`)
      if(node.name.includes(':margin')) details.push('margin-top:18px')
    }
  } else {
    details.push('width:auto','height:0','overflow:hidden')
  }
  return { ...node, layoutCss:`${base};${details.join(';')};`, children: children.map(child => adaptHomeRevisionToMobile(child, fixedRoots, compactRow || badge, autoLayoutDefaults)) }
}
