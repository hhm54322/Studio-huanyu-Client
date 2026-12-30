// The booking CTA has one customer-approved price across source revisions.
// Video consultations and package prices are separate services.
export const specialistVisitLabel = '预约专家面诊 $300起'

export function specialistVisitText(text: string): string | undefined {
  return /^预约专家面诊(?:\s*\$[\d,]+起)?$/.test(text) ? specialistVisitLabel : undefined
}
