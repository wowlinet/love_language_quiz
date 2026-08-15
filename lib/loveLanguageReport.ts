import type { Locale } from '@/i18n/config'

export type LoveLanguageScore = {
  language: string
  score: number
}

export type LoveLanguageAnswer = {
  questionId: number
  optionIndex: number
  language: string
  answer: string
}

export type ProfessionalReport = {
  locale: Locale
  generatedAt: string
  primaryLanguage: string
  secondaryLanguage: string
  combinationName: string
  executiveSummary: {
    overview: string
    coreNeed: string
    easiestConnection: string
    likelyMisunderstanding: string
    keyAdvice: string
  }
  scorePattern: { label: string; analysis: string }
  receiveLove: { summary: string; patterns: string[]; mayMiss: string[] }
  expressLove: { summary: string; patterns: string[]; growthAreas: string[] }
  emotionalNeeds: {
    summary: string
    needs: string[]
    triggers: Array<{ situation: string; possibleMeaning: string; helpfulResponse: string }>
  }
  strengths: Array<{ title: string; description: string; balanceTip: string }>
  blindSpots: Array<{
    situation: string
    yourInterpretation: string
    partnerInterpretation: string
    reframe: string
  }>
  conflictPattern: { summary: string; cycle: string[]; interruptionSteps: string[] }
  communicationScripts: Array<{ situation: string; insteadOf: string; tryThis: string }>
  partnerGuide: {
    helpsMeFeelLoved: string[]
    mayUnintentionallyHurt: string[]
    duringConflict: string[]
    simpleWaysToConnect: string[]
    doNotAssume: string[]
  }
  compatibilityGuides: Array<{
    language: string
    commonGround: string
    likelyMisunderstanding: string
    actions: string[]
  }>
  actionPlan: Array<{ day: number; title: string; action: string; reflection: string }>
  reflectionQuestions: string[]
  disclaimer: string
}

export const reportStorageKey = (locale: Locale) => `loveLanguageFullReport_${locale}`

export const REPORT_PROGRESS_START = 6
export const REPORT_PROGRESS_LIMIT = 90

export function getNextReportProgress(currentProgress: number) {
  const current = Number.isFinite(currentProgress)
    ? Math.min(REPORT_PROGRESS_LIMIT, Math.max(REPORT_PROGRESS_START, currentProgress))
    : REPORT_PROGRESS_START

  if (current >= REPORT_PROGRESS_LIMIT) return REPORT_PROGRESS_LIMIT

  const remaining = REPORT_PROGRESS_LIMIT - current
  const increment = Math.max(0.6, remaining * 0.16)
  return Math.min(REPORT_PROGRESS_LIMIT, Math.round((current + increment) * 10) / 10)
}

export function isValidLoveLanguageScoreDistribution(
  value: unknown,
  questionCount: unknown,
): value is LoveLanguageScore[] {
  if (!Number.isInteger(questionCount) || typeof questionCount !== 'number' || questionCount < 1 || questionCount > 100) {
    return false
  }

  if (!Array.isArray(value) || value.length !== 5) return false

  const scores = value as Array<Partial<LoveLanguageScore>>
  const validScores = scores.every((score) =>
    typeof score.language === 'string' && score.language.trim().length > 0 &&
    typeof score.score === 'number' && Number.isInteger(score.score) &&
    score.score >= 0 && score.score <= questionCount)

  if (!validScores) return false

  const total = scores.reduce((sum, score) => sum + (score.score as number), 0)
  const uniqueLanguages = new Set(scores.map((score) => (score.language as string).trim().toLocaleLowerCase()))

  return total === questionCount && uniqueLanguages.size === 5
}

export function isValidLoveLanguageAnswers(
  value: unknown,
  questionCount: number,
  results: LoveLanguageScore[],
): value is LoveLanguageAnswer[] {
  if (!Array.isArray(value) || value.length !== questionCount) return false

  const answers = value as Array<Partial<LoveLanguageAnswer>>
  const questionIds = new Set<number>()
  const answerCounts = new Map<string, number>()

  for (const answer of answers) {
    if (!Number.isInteger(answer.questionId) || typeof answer.questionId !== 'number' || answer.questionId < 1 || answer.questionId > questionCount) return false
    if (!Number.isInteger(answer.optionIndex) || typeof answer.optionIndex !== 'number' || answer.optionIndex < 0 || answer.optionIndex > 20) return false
    if (typeof answer.language !== 'string' || !answer.language.trim() || answer.language.length > 100) return false
    if (typeof answer.answer !== 'string' || !answer.answer.trim() || answer.answer.length > 500) return false

    questionIds.add(answer.questionId)
    answerCounts.set(answer.language, (answerCounts.get(answer.language) || 0) + 1)
  }

  if (questionIds.size !== questionCount) return false
  return results.every((result) => (answerCounts.get(result.language) ?? 0) === result.score)
}

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0

const isStringArray = (value: unknown, minimum = 1): value is string[] =>
  Array.isArray(value) && value.length >= minimum && value.every(isNonEmptyString)

const isObjectArray = <T>(
  value: unknown,
  minimum: number,
  predicate: (item: unknown) => item is T,
): value is T[] => Array.isArray(value) && value.length >= minimum && value.every(predicate)

const hasStringFields = (value: unknown, fields: string[]) => {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return fields.every((field) => isNonEmptyString(record[field]))
}

export function isProfessionalReportContent(value: unknown): value is Omit<ProfessionalReport, 'locale' | 'generatedAt'> {
  if (!value || typeof value !== 'object') return false

  const report = value as Partial<ProfessionalReport>
  const summary = report.executiveSummary
  const scorePattern = report.scorePattern
  const receiveLove = report.receiveLove
  const expressLove = report.expressLove
  const emotionalNeeds = report.emotionalNeeds
  const conflictPattern = report.conflictPattern
  const partnerGuide = report.partnerGuide

  return Boolean(
    isNonEmptyString(report.primaryLanguage) &&
    isNonEmptyString(report.secondaryLanguage) &&
    isNonEmptyString(report.combinationName) &&
    summary && hasStringFields(summary, ['overview', 'coreNeed', 'easiestConnection', 'likelyMisunderstanding', 'keyAdvice']) &&
    scorePattern && hasStringFields(scorePattern, ['label', 'analysis']) &&
    receiveLove && isNonEmptyString(receiveLove.summary) && isStringArray(receiveLove.patterns, 4) && isStringArray(receiveLove.mayMiss, 3) &&
    expressLove && isNonEmptyString(expressLove.summary) && isStringArray(expressLove.patterns, 4) && isStringArray(expressLove.growthAreas, 3) &&
    emotionalNeeds && isNonEmptyString(emotionalNeeds.summary) && isStringArray(emotionalNeeds.needs, 4) &&
    isObjectArray(emotionalNeeds.triggers, 3, (item): item is ProfessionalReport['emotionalNeeds']['triggers'][number] =>
      hasStringFields(item, ['situation', 'possibleMeaning', 'helpfulResponse'])) &&
    isObjectArray(report.strengths, 3, (item): item is ProfessionalReport['strengths'][number] =>
      hasStringFields(item, ['title', 'description', 'balanceTip'])) &&
    isObjectArray(report.blindSpots, 3, (item): item is ProfessionalReport['blindSpots'][number] =>
      hasStringFields(item, ['situation', 'yourInterpretation', 'partnerInterpretation', 'reframe'])) &&
    conflictPattern && isNonEmptyString(conflictPattern.summary) && isStringArray(conflictPattern.cycle, 5) && isStringArray(conflictPattern.interruptionSteps, 4) &&
    isObjectArray(report.communicationScripts, 6, (item): item is ProfessionalReport['communicationScripts'][number] =>
      hasStringFields(item, ['situation', 'insteadOf', 'tryThis'])) &&
    partnerGuide && isStringArray(partnerGuide.helpsMeFeelLoved, 4) && isStringArray(partnerGuide.mayUnintentionallyHurt, 3) &&
    isStringArray(partnerGuide.duringConflict, 3) && isStringArray(partnerGuide.simpleWaysToConnect, 5) && isStringArray(partnerGuide.doNotAssume, 3) &&
    isObjectArray(report.compatibilityGuides, 5, (item): item is ProfessionalReport['compatibilityGuides'][number] => {
      if (!item || typeof item !== 'object') return false
      const guide = item as ProfessionalReport['compatibilityGuides'][number]
      return hasStringFields(guide, ['language', 'commonGround', 'likelyMisunderstanding']) && isStringArray(guide.actions, 3)
    }) &&
    isObjectArray(report.actionPlan, 7, (item): item is ProfessionalReport['actionPlan'][number] => {
      if (!item || typeof item !== 'object') return false
      const day = item as ProfessionalReport['actionPlan'][number]
      return Number.isInteger(day.day) && day.day > 0 && hasStringFields(day, ['title', 'action', 'reflection'])
    }) &&
    isStringArray(report.reflectionQuestions, 7) && isNonEmptyString(report.disclaimer)
  )
}

export function isProfessionalReport(value: unknown): value is ProfessionalReport {
  if (!isProfessionalReportContent(value)) return false
  const report = value as ProfessionalReport
  return isNonEmptyString(report.generatedAt) &&
    ['en', 'de', 'fr', 'es', 'ru'].includes(report.locale)
}

export const localeLanguageNames: Record<Locale, string> = {
  en: 'English',
  de: 'German',
  fr: 'French',
  es: 'Spanish',
  ru: 'Russian',
}

export function buildProfessionalReportPrompt(
  locale: Locale,
  results: LoveLanguageScore[],
  questionCount: number,
) {
  const targetLanguage = localeLanguageNames[locale]
  const percentages = results.map((result) => ({
    language: result.language,
    score: result.score,
    percentage: Math.round((result.score / questionCount) * 100),
  }))

  return `Create a detailed, practical love-language relationship report in ${targetLanguage}.

Quiz results: ${JSON.stringify(percentages)}

Requirements:
- Write every user-facing value in ${targetLanguage}. Keep only JSON property names in English.
- Use careful, non-diagnostic language such as "may", "often", or the natural equivalent in the target language.
- Do not invent demographic details, relationship status, trauma, diagnoses, or facts that are not supported by the scores.
- Explain the relationship between the top two results and whether the pattern is dominant, dual-preference, or balanced.
- Make recommendations concrete, emotionally safe, and useful in everyday relationships.
- Return valid JSON only. Do not use Markdown or code fences.
- Use exactly this JSON shape and include all fields:
{
  "primaryLanguage": "string",
  "secondaryLanguage": "string",
  "combinationName": "short descriptive name",
  "executiveSummary": {
    "overview": "string",
    "coreNeed": "string",
    "easiestConnection": "string",
    "likelyMisunderstanding": "string",
    "keyAdvice": "string"
  },
  "scorePattern": { "label": "string", "analysis": "string" },
  "receiveLove": { "summary": "string", "patterns": ["4 items"], "mayMiss": ["3 items"] },
  "expressLove": { "summary": "string", "patterns": ["4 items"], "growthAreas": ["3 items"] },
  "emotionalNeeds": {
    "summary": "string",
    "needs": ["4 items"],
    "triggers": [
      { "situation": "string", "possibleMeaning": "string", "helpfulResponse": "string" }
    ]
  },
  "strengths": [
    { "title": "string", "description": "string", "balanceTip": "string" }
  ],
  "blindSpots": [
    { "situation": "string", "yourInterpretation": "string", "partnerInterpretation": "string", "reframe": "string" }
  ],
  "conflictPattern": { "summary": "string", "cycle": ["5 ordered steps"], "interruptionSteps": ["4 items"] },
  "communicationScripts": [
    { "situation": "string", "insteadOf": "string", "tryThis": "string" }
  ],
  "partnerGuide": {
    "helpsMeFeelLoved": ["4 items"],
    "mayUnintentionallyHurt": ["3 items"],
    "duringConflict": ["3 items"],
    "simpleWaysToConnect": ["5 items"],
    "doNotAssume": ["3 items"]
  },
  "compatibilityGuides": [
    { "language": "one of the five result labels", "commonGround": "string", "likelyMisunderstanding": "string", "actions": ["3 items"] }
  ],
  "actionPlan": [
    { "day": 1, "title": "string", "action": "string", "reflection": "string" }
  ],
  "reflectionQuestions": ["7 items"],
  "disclaimer": "string"
}

Provide 3 emotional triggers, 3 strengths, 3 blind spots, 6 communication scripts, a compatibility guide for all five love languages, and a 7-day action plan.`
}
