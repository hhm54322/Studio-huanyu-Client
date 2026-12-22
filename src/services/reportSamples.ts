import type { AningReport } from './aning'
export type StudyGroup = NonNullable<NonNullable<AningReport['pricing']>['studySamples']>[number]
const countries: Record<string, RegExp> = {
 CN: /^(中国|中国大陆|china|cn|tiongkok|cina)$/iu,
 US: /^(美国|united states( of america)?|amerika serikat|amerika syarikat|estados unidos( da américa)?|u\.?s\.?a?\.?)$/iu,
 JP: /^(日本|japan|jepang|japão|jepun|jp)$/iu,
}
export function countrySamples(samples:StudyGroup[] | undefined, country:string){
 return samples?.filter(s=>countries[s.country]?.test(country.trim()) && /^https:\/\/doi\.org\//.test(s.url) && Number.isInteger(s.count) && s.count>0) ?? []
}
