// Mirrors the validated server aningSchema.
export type AningReport = {
  budget: {
    disease: string
    score: number
    message: string
    next: string
    uncertainty: string
    stay: string
    firstVisit: string
    course: string
    standard: string
    standardNote: string
    alternative: string
    alternativeNote: string
    alternativeCny: [number, number] | null
    medical: Array<{ item: string; cny: [number, number] | null; note: string }>
    living: Array<{ item: string; cny: [number, number] | null; note: string }>
    costAdvice: string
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
    upgrade: string
    advancedQuestion: string
    advancedAnswer: string
    family: string
  }
  rate: number
}
