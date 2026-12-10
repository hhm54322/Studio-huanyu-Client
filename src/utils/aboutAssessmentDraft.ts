// Short-lived in-memory handoff. Patient records never enter URLs or storage.
export interface AboutAssessmentDraft {
  name: string
  contact: string
  files: File[]
}
let draft: AboutAssessmentDraft | undefined
export function setAboutAssessmentDraft(value: AboutAssessmentDraft) {
  draft = value
}
export function takeAboutAssessmentDraft() {
  const value = draft
  draft = undefined
  return value
}
