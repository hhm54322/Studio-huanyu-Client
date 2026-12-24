export function formatReportQuote(locale: string, currency: string, min: number, max: number) {
  const formatter = new Intl.NumberFormat(locale, { style: 'currency', currency, currencyDisplay: 'code', maximumFractionDigits: 0 })
  const lower = formatter.format(min)
  return min === max ? lower : `${lower} - ${formatter.format(max)}`
}
