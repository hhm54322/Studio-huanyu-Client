// Static product names from the locked design exports. Never use this on
// patient input, clinical records or raw HTML. Keep legal identities intact.
const brandNames = /寰寰?宇(?:云医|医疗)|\b(?:Joyful Medical|Universal Doctor|Unido?ctor|Huanyu(?: Cloud)?(?: Medical)?|Univadoc)\b/gi
const protectedParts = /(https?:\/\/\S+|[\w.+-]+@[\w.-]+|\b[\w.-]+\.com\b|Hong Kong Huanyu Cloud Medical Technology Co\., Ltd\.)/i

export function publicBrandCopy(text) {
  if (text === '问问寰宇小助手' || text === '寰宇小助手') return '问阿宁'
  if (text === '寰') return 'Univadoc'
  if (text === 'www.huanyumedical.com') return 'www.univadoc.com'
  return text.split(protectedParts)
    .map((part, i) => i % 2 ? part : part.replace(brandNames, 'Univadoc')
      .replace(/Univadoc (?:Univadoc|Global MediNav)\b/g, 'Univadoc'))
    .join('')
}
