import fontkit from '@pdf-lib/fontkit'
import scUrl from './noto-sans-sc-chinese-simplified-400-normal.ttf?url'
import supplementalUrl from './NotoSans-Regular.ttf?url'

async function loadFace(doc, url, face) {
  const response = await fetch(url)
  if (!response.ok) throw Error('Report typeface unavailable')
  const font = await doc.embedFont(await response.arrayBuffer(), { subset: false })
  const supported = new Set(font.getCharacterSet())
  return (char) => supported.has(char.codePointAt(0))
    ? [font.ref, font.encodeText(char).toString(), face]
    : undefined
}

// Preserve Unicode for medical notation and names outside the CJK subset.
// Each face needs a separate PDF resource to keep previously encoded glyphs intact.
export async function extend(doc) {
  doc.registerFontkit(fontkit)
  const sc = await loadFace(doc, scUrl, 'NotoSC')
  let supplemental
  return async (char) => {
    const primary = sc(char)
    if (primary) return primary
    supplemental ??= await loadFace(doc, supplementalUrl, 'NotoSupplement')
    const extra = supplemental(char)
    if (!extra) throw Error('Unsupported report character U+' + char.codePointAt(0).toString(16))
    return extra
  }
}
