import type { GeneratedReport } from '@/services/reportSubmissions'

type Country = GeneratedReport['countries'][number]
const missing = /^(?:[-—–]+|资料不足|暂不|暂无|需预审|需进一步|待|未提供|未返回|pending|unavailable|not available)/i
const detail = (text?: string) => !!text?.trim() && !missing.test(text.trim())
const isChina = (row: Country) => /^(中国|中国大陆|中国内地|中华人民共和国|china|mainlandchina)$/i.test(
  row.name.replace(/[（）()\s]/g, '').replace(/推荐|recommended/ig, ''))
const moneyKey = (text: string) => {
  const value = text.replace(/[,\s]/g,'').replace(/[–—~至]/g, '-').replace(/USD/ig, '$').replace(/¥/g,'￥')
  return value.match(/([$￥])\d+(?:\.\d+)?(?:-[$￥]?\d+(?:\.\d+)?)?/)?.[0]?.replace(/-[$￥]/, '-') || ''
}

// Old saved reports may contain a trip total in the China row and repeated quotes.
export function comparison(report: GeneratedReport) {
  const costs = report.plan.costBreakdown
  const rows = report.countries.map(row => isChina(row) && costs
    ? { ...row, fee: costs.coreMedical.subtotal } : row)
  const keys = rows.filter(row => !isChina(row)).map(row => moneyKey(row.fee))
  const repeated = (value: string) => !!moneyKey(value) && keys.filter(k => k === moneyKey(value)).length > 1
  return {
    reference: costs && !repeated(costs.summary.referenceCost) && rows.some(row =>
      !isChina(row) && row.name.trim() === costs.summary.referenceCountry.trim() &&
      moneyKey(row.fee) && moneyKey(row.fee) === moneyKey(costs.summary.referenceCost))
      ? costs.summary.referenceCost : undefined,
    rows: rows.map(row => {
      const feeReview = row.feeReview || (!isChina(row) && repeated(row.fee))
      const fee = feeReview ? '' : row.fee
      const fields = [!!moneyKey(fee) && detail(fee), detail(row.tech), detail(row.wait), detail(row.prognosis)]
      return { ...row, fee, feeReview, fields }
    }),
  }
}
