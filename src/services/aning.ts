// Mirrors the validated server aningSchema.
export type AningReport = {
  pricing?: {
    studySamples?: Array<{
      country: string
      method: string
      period: string
      count: number
      scope: 'study' | 'registry_sample'
      url: string
      checkedAt: string
    }>
  }
  alert?: string
  budget: {
    disease: string
    scoreBasis?: {
      version: 1
      checks: Record<
        | 'site'
        | 'domesticStudy'
        | 'tariff'
        | 'secondIssuer'
        | 'publication'
        | 'language'
        | 'timing'
        | 'request'
        | 'records',
        boolean
      >
    }
    score: number
    factors?: { access: number; pathway: number; logistics: number; readiness: number }
    message: string
    next: string
    uncertainty: string
    stay: string
    firstVisit: string
    course: string
    standard: string
    planComparison?: string
    standardDescription?: string
    alternativeDescription?: string
    standardNote: string
    alternative: string
    alternativeNote: string
    alternativeCny: [number, number] | null
    medical: Array<{ item: string; chartLabel?: string; cny: [number, number] | null; note: string }>
    living: Array<{ item: string; cny: [number, number] | null; note: string }>
    costAdvice: string
    patientReminders?: string[]
    reminders: Array<string>
  }
  world: {
    routes: Array<{
      country: string
      method: string
      currency: string
      local: [number, number] | null
      usd: [number, number] | null
      tech: string
      wait: string
      days: [number, number] | null
      outcome: string
      experience: string
      scores: Array<number | null>
    }>
    waitSummary?: string
    warning: string
    interpretation: Array<string>
  }
  team: {
    hospitals: Array<{
      name: string
      city: string
      level: string
      volume: string
      wait: string
      fee: string
      volumeLabel?: string
      feeLabel?: string
      serviceLabel?: string
      highlight?: string
      choiceSummary?: string
      contacts?: string[]
      profile: string
      tech: string
      mdt: string
      international: string
      fit: string
      reason: string
      doctors: Array<{
        role: string
        department: string
        duty: string
        why: string
      }>
    }>
    selection: string
    roles: Array<{ title: string; description: string }>
    support: Array<{
      role: string
      department: string
      duty: string
      why: string
    }>
    timeline: Array<{ title: string; description: string; time: string }>
    duration: string
    preparation: Array<{ title: string; description: string }>
    optional: string
    background: string
    teamCaption?: string
    rolesHeading?: string
    coordination?: string
    requiredRecords?: string
    requiredTests?: string
    teamOverview?: string
    upgradeIntro?: string
    costFactors?: string
    quoteNote?: string
    upgrade: string
    advancedQuestion: string
    advancedAnswer: string
    family: string
  }
  rate: number
}
