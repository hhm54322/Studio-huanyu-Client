import en from './en.json'
import zh from './zh.json'
import mobileBar from './floating.json'
import type { CSSProperties } from 'vue'

export interface ImplantNode {
  id: string
  name: string
  type: string
  x: number
  y: number
  w: number
  h: number
  css: string
  text?: string
  breaks?: number[]
  runs?: { text: string; css: string }[]
  vector?: string
  paints?: { background: string; opacity: number; mixBlendMode?:CSSProperties['mixBlendMode'] }[]
  poster?: string
  video?: 'doctor' | 'cases'
  hidden?: boolean
  children: ImplantNode[]
}

type Source = { root: ImplantNode; secondCase: ImplantNode }
export const sourceFor = (chinese: boolean) => (chinese ? zh : en) as Source
export const floating = mobileBar as ImplantNode
export const nodeId = (id: number) => `5393:${id}`
export function flatten(n: ImplantNode): ImplantNode[] { return [n, ...n.children.flatMap(flatten)] }
export const headings = Object.fromEntries([
  [118,763].map(id=>[nodeId(id),'h1']),
  [203,234,276,312,380,443,510,586,624,668,815,846,898,934,991,1052,1119,1195,1233,1277].map(id=>[nodeId(id),'h2']),
  [206,280,289,818,902,911].map(id=>[nodeId(id),'h3']),
  [['5402:1610','h3'],['5403:1636','h3']],
].flat())

export const sections = ['navigation','hero','expert','doctor-film','impact','cases','technology','cost','coordination','timeline','aftercare','faq','contact','disclosure'] as const
export type Section = typeof sections[number]

const identifiers = {
  zh: { language:91, flag:94, locale:96, logo:99, menu:100, book:105, heroCta:155, caseFilm:281, casePlay:282,
    caseCard:285, caseNavigation:296, previous:297, first:299, second:300, next:301, doctorPlay:717, faq:628, action:673, phone:677, site:684,
    socials:[692,696,697,701,702,703], expert:195, caseIntro:277, priceCards:[384,409], technologyCards:[316,319], flowCards:[514,589], fake:[284] },
  en: { language:736, flag:739, locale:741, logo:744, menu:745, book:750, heroCta:796, caseFilm:903, casePlay:904,
    caseCard:907, caseNavigation:918, previous:919, first:921, second:922, next:923, doctorPlay:1330, faq:1237, action:1282, phone:1290, site:1297,
    socials:[1305,1309,1310,1314,1315,1316], expert:807, caseIntro:899, priceCards:[994,1019], technologyCards:[937,940], flowCards:[1123,1198], fake:[906] },
}
export const idsFor = (chinese: boolean) => identifiers[chinese ? 'zh' : 'en']

