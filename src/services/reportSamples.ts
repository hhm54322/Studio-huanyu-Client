import type { AningReport } from './aning'
export type StudyGroup = NonNullable<NonNullable<AningReport['pricing']>['studySamples']>[number]
const countries: Record<string, RegExp> = {
  CN: /^(中国|中国大陆|china|cn|tiongkok|cina)$/iu,
  US: /^(美国|united states( of america)?|amerika serikat|amerika syarikat|estados unidos( da américa)?|u\.?s\.?a?\.?)$/iu,
  JP: /^(日本|japan|jepang|japão|jepun|jp)$/iu,
}
export function countrySamples(samples: StudyGroup[] | undefined, country: string) {
  return (
    samples?.filter(
      (s) =>
        countries[s.country]?.test(country.trim()) &&
        /^https:\/\/doi\.org\//.test(s.url) &&
        Number.isInteger(s.count) &&
        s.count > 0,
    ) ?? []
  )
}

// A paper may have multiple arms in one country. Never attribute all of them to
// the currently selected therapy. Ambiguous or unrecognised methods stay unlinked.
export function studyMethod(method: string): string | undefined {
  const names = [
    /(?:\bIMRT\b|调强放疗|调强放射治疗|intensity.modulated (?:photon|radiation|radiotherapy))/iu.test(
      method,
    ) &&
      !/质子调强|调强质子/.test(method) &&
      'IMRT',
    /\bIMPT\b|质子调强|调强质子|intensity.modulated proton/iu.test(method) && 'IMPT',
    /\ball[ -]?on[ -]?(4|four)(?![a-z0-9])|(?:四|4)枚?植体.{0,8}固定|固定.{0,8}(?:四|4)枚?植体/iu.test(
      method,
    ) && 'All-on-4',
  ].filter((name): name is string => !!name)
  if (/重离子|carbon.ion|all[ -]?on[ -]?6/i.test(method)) return
  return names.length === 1 ? names[0] : undefined
}
export function matchingSamples(samples: StudyGroup[] | undefined, country: string, method: string) {
  const key = studyMethod(method)
  return key ? countrySamples(samples, country).filter((s) => s.method === key) : []
}
