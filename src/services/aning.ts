// Mirrors the validated server aningSchema.
export type AningReport = {
  pricing?: {
    references?: Array<{
      id: string
      checkedAt: string
      url: string
      stagingDays?: [number, number]
      planningDays?: [number, number]
    }>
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
    enquiryOnly?: boolean
    scoreBasis?: {
      version: 2 | 3 | 4 | 5
      detail?: Record<string, Record<string, number>>
      status: 'scored' | 'insufficient' | 'limited' | 'urgent' | 'mismatch'
      focus?: 'consultation' | 'treatment' | 'resources' | 'hold'
      checks: Record<'site' | 'technology' | 'pathway' | 'tariff' | 'secondIssuer' | 'timing' | 'international', boolean>
    } | {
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
    score: number | null
    factors?: Record<'access' | 'technology' | 'pathway' | 'cost' | 'timing' | 'support', number> | { access: number; pathway: number; logistics: number; readiness: number }
    message: string
    next: string
    uncertainty: string
    stay: string
    schedule?: {
      trips: [number, number][]
      dailyLiving?: boolean
      reviewOnly?: boolean
      planningOnly?: boolean
      reference?: {
        range: [number, number]
        unit: 'day' | 'week' | 'month'
        series: boolean
        staged: boolean
        healing?: boolean
        study: boolean
      }
      arrival: [number, number] | null
      treatmentDays: [number, number] | null
      continuous: boolean
    }
    guide?: {
      courseTitle: string
      captions: string[]
      faq: [string, string][]
      family: [string, string][]
      serviceIntro: string[]
    }
    firstVisit: string
    course: string
    standard: string
    planComparison?: string
    standardDescription?: string
    alternativeDescription?: string
    standardNote: string
    alternative: string
    singlePlan?: boolean
    followingStage?: boolean
    firstMonthIncluded?: boolean
    screeningOffers?: Array<{ label: string; cny: number }>
    alternativeNote: string
    alternativeBasis?: 'basePlus' | 'independent' | 'variable'
    alternativeCny: [number, number] | null
    extras?: Array<{ item: string; cny: [number, number] | null; note: string }>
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
      priceComparable?: boolean
      accessExample?: { site: string; arrangement: string; preparation: string }
      visitQuote?: { facility: string; scope: 'consultation' | 'surgicalPlan' | 'initialAssessment'; from?: boolean }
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
      levelLabel?: string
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
  rateDate?: string
}
