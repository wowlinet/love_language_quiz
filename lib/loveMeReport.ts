import type { Locale } from '@/i18n/config'

export const loveSignalDimensionKeys = [
  'emotionalConnection',
  'consistency',
  'effortInvestment',
  'trustOpenness',
  'commitmentSignals',
  'careSupport',
] as const

export type LoveSignalDimensionKey = typeof loveSignalDimensionKeys[number]

export type LoveMeAnswer = {
  questionId: number
  optionIndex: number
  score: number
  answer: string
}

export type LoveSignalProfile = {
  loveSignalScore: number
  resultLevel: string
  dimensions: Record<LoveSignalDimensionKey, number>
  strongestDimension: LoveSignalDimensionKey
  weakestDimension: LoveSignalDimensionKey
}

export type LoveMeReportContent = {
  reportTitle: string
  executiveSummary: {
    overview: string
    overallPattern: string
    keyAdvice: string
  }
  signalAnalysis: Array<{
    key: LoveSignalDimensionKey
    level: string
    whatWeNoticed: string
    whatItMayMean: string
    whyThisMatters: string
    whatToWatch: string
  }>
  evidenceFromAnswers: Array<{ title: string; analysis: string }>
  greenFlags: Array<{ title: string; whyItMatters: string; whatItMeans: string }>
  mixedSignals: {
    summary: string
    items: Array<{ title: string; analysis: string }>
  }
  relationshipPattern: {
    label: string
    summary: string
  }
  howTheyShowLove: {
    patternLabel: string
    summary: string
    behaviors: string[]
  }
  whatYouMayBeMissing: {
    summary: string
    insights: Array<{ insight: string; analysis: string }>
  }
  nextBestMove: {
    headline: string
    summary: string
    steps: Array<{ title: string; action: string; why: string }>
  }
  watchFor: {
    items: string[]
  }
  reflectionQuestions: string[]
  disclaimer: string
}

export type LoveMeReport = LoveMeReportContent & {
  locale: Locale
  generatedAt: string
}

export const loveMeReportStorageKey = (locale: Locale) => `loveMeFullReport_${locale}`
export const loveMeAnswersStorageKey = (locale: Locale) => `loveMeAnswers_${locale}`

const dimensionQuestionMap: Record<LoveSignalDimensionKey, number[]> = {
  emotionalConnection: [4, 16, 19],
  consistency: [5, 12, 18],
  effortInvestment: [2, 10, 17],
  trustOpenness: [3, 8, 13, 14],
  commitmentSignals: [6, 9, 20],
  careSupport: [1, 7, 11, 15],
}

function clampScore(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)))
}

function scoreForQuestions(answers: Map<number, number>, questionIds: number[]) {
  const total = questionIds.reduce((sum, questionId) => sum + (answers.get(questionId) ?? 0), 0)
  return clampScore((total / (questionIds.length * 4)) * 100)
}

export function getLoveMeResultLevel(loveSignalScore: number) {
  if (loveSignalScore >= 80) return 'deeply_loves_you'
  if (loveSignalScore >= 65) return 'truly_loves_you'
  if (loveSignalScore >= 50) return 'loves_you_with_issues'
  if (loveSignalScore >= 35) return 'uncertain_love'
  if (loveSignalScore >= 20) return 'questionable_love'
  return 'not_healthy_love'
}

export function calculateLoveSignalProfile(answers: LoveMeAnswer[], questionCount = 20): LoveSignalProfile {
  const answersById = new Map(answers.map((answer) => [answer.questionId, answer.score]))
  const dimensions = {
    emotionalConnection: scoreForQuestions(answersById, dimensionQuestionMap.emotionalConnection),
    consistency: scoreForQuestions(answersById, dimensionQuestionMap.consistency),
    effortInvestment: scoreForQuestions(answersById, dimensionQuestionMap.effortInvestment),
    trustOpenness: scoreForQuestions(answersById, dimensionQuestionMap.trustOpenness),
    commitmentSignals: scoreForQuestions(answersById, dimensionQuestionMap.commitmentSignals),
    careSupport: scoreForQuestions(answersById, dimensionQuestionMap.careSupport),
  }

  const loveSignalScore = clampScore(
    answers.reduce((sum, answer) => sum + answer.score, 0) / (Math.max(questionCount, 1) * 4) * 100,
  )
  const ranked = loveSignalDimensionKeys
    .map((key) => ({ key, score: dimensions[key] }))
    .sort((a, b) => b.score - a.score)

  return {
    loveSignalScore,
    resultLevel: getLoveMeResultLevel(loveSignalScore),
    dimensions,
    strongestDimension: ranked[0].key,
    weakestDimension: ranked.at(-1)?.key ?? ranked[0].key,
  }
}

export function isValidLoveMeAnswers(value: unknown, questionCount = 20): value is LoveMeAnswer[] {
  if (!Array.isArray(value) || value.length !== questionCount) return false

  const answers = value as Array<Partial<LoveMeAnswer>>
  const ids = new Set<number>()
  for (const answer of answers) {
    if (!Number.isInteger(answer.questionId) || typeof answer.questionId !== 'number' || answer.questionId < 1 || answer.questionId > questionCount) return false
    if (!Number.isInteger(answer.optionIndex) || typeof answer.optionIndex !== 'number' || answer.optionIndex < 0 || answer.optionIndex > 20) return false
    if (!Number.isInteger(answer.score) || typeof answer.score !== 'number' || answer.score < 0 || answer.score > 4) return false
    if (typeof answer.answer !== 'string' || !answer.answer.trim() || answer.answer.length > 500) return false
    ids.add(answer.questionId)
  }

  return ids.size === questionCount
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isStringArray(value: unknown, minimum = 1): value is string[] {
  return Array.isArray(value) && value.length >= minimum && value.every(isString)
}

function isObjectArray<T>(
  value: unknown,
  minimum: number,
  predicate: (item: unknown) => item is T,
): value is T[] {
  return Array.isArray(value) && value.length >= minimum && value.every(predicate)
}

export function isLoveMeReportContent(value: unknown): value is LoveMeReportContent {
  if (!isRecord(value) || !isString(value.reportTitle) || !isString(value.disclaimer)) return false

  const executive = value.executiveSummary
  const mixed = value.mixedSignals
  const pattern = value.relationshipPattern
  const showLove = value.howTheyShowLove
  const missing = value.whatYouMayBeMissing
  const steps = value.nextBestMove
  const watch = value.watchFor

  return isRecord(executive) && isString(executive.overview) && isString(executive.overallPattern) && isString(executive.keyAdvice)
    && Array.isArray(value.signalAnalysis) && value.signalAnalysis.length === loveSignalDimensionKeys.length
    && value.signalAnalysis.every((item) => isRecord(item) && loveSignalDimensionKeys.includes(item.key as LoveSignalDimensionKey)
      && isString(item.level) && isString(item.whatWeNoticed) && isString(item.whatItMayMean)
      && isString(item.whyThisMatters) && isString(item.whatToWatch))
    && new Set(value.signalAnalysis.map((item) => (item as { key: string }).key)).size === loveSignalDimensionKeys.length
    && isObjectArray(value.evidenceFromAnswers, 3, (item): item is LoveMeReportContent['evidenceFromAnswers'][number] =>
      isRecord(item) && isString(item.title) && isString(item.analysis))
    && isObjectArray(value.greenFlags, 4, (item): item is LoveMeReportContent['greenFlags'][number] =>
      isRecord(item) && isString(item.title) && isString(item.whyItMatters) && isString(item.whatItMeans))
    && isRecord(mixed) && isString(mixed.summary)
    && isObjectArray(mixed.items, 3, (item): item is LoveMeReportContent['mixedSignals']['items'][number] =>
      isRecord(item) && isString(item.title) && isString(item.analysis))
    && isRecord(pattern) && isString(pattern.label) && isString(pattern.summary)
    && isRecord(showLove) && isString(showLove.patternLabel) && isString(showLove.summary) && isStringArray(showLove.behaviors, 4)
    && isRecord(missing) && isString(missing.summary)
    && isObjectArray(missing.insights, 2, (item): item is LoveMeReportContent['whatYouMayBeMissing']['insights'][number] =>
      isRecord(item) && isString(item.insight) && isString(item.analysis))
    && isRecord(steps) && isString(steps.headline) && isString(steps.summary)
    && isObjectArray(steps.steps, 3, (item): item is LoveMeReportContent['nextBestMove']['steps'][number] =>
      isRecord(item) && isString(item.title) && isString(item.action) && isString(item.why))
    && isRecord(watch) && isStringArray(watch.items, 4)
    && isStringArray(value.reflectionQuestions, 5)
}

export function isLoveMeReport(value: unknown): value is LoveMeReport {
  if (!isRecord(value) || !isLoveMeReportContent(value)) return false
  const record = value as unknown as Record<string, unknown>
  return isString(record.locale)
    && isString(record.generatedAt)
    && ['en', 'de', 'fr', 'es', 'ru'].includes(record.locale)
}

export const loveMeLocaleLanguageNames: Record<Locale, string> = {
  en: 'English',
  de: 'German',
  fr: 'French',
  es: 'Spanish',
  ru: 'Russian',
}

export function buildLoveMeReportPrompt(locale: Locale, answers: LoveMeAnswer[]) {
  const profile = calculateLoveSignalProfile(answers)
  const language = loveMeLocaleLanguageNames[locale]

  return `Create a nuanced Personalized Love Signal Report in ${language} from a "Does He/She Love Me?" quiz about the user's partner (the report may address either a male or female partner; keep wording neutral as "they").

This is educational, entertainment-oriented relationship guidance, not a scientific diagnosis. The report interprets how strongly the partner's observed behavior shows signs of love and investment. Use careful language such as "may", "might" or "your answers suggest" — never claim certainty about the other person's inner feelings. Ground every interpretation in the supplied answers. Write every user-facing value in ${language}; keep JSON property names and dimension keys in English.

Computed assessment data:
${JSON.stringify({ profile, answers })}

The six love signal dimensions are Emotional Connection, Consistency, Effort & Investment, Trust & Openness, Commitment Signals, and Care & Support, each scored 0-100 from the quiz responses. The loveSignalScore is an interpretive "Love Signal Score", not a probability.

Return valid JSON only, with exactly this shape:
{
  "reportTitle": "short personalized title",
  "executiveSummary": { "overview": "...", "overallPattern": "e.g. Emotionally Close, Commitment Still Developing", "keyAdvice": "..." },
  "signalAnalysis": [
    { "key": "emotionalConnection", "level": "Strong/Positive/Developing/Mixed/Unclear translated", "whatWeNoticed": "...", "whatItMayMean": "...", "whyThisMatters": "...", "whatToWatch": "..." },
    { "key": "consistency", "level": "...", "whatWeNoticed": "...", "whatItMayMean": "...", "whyThisMatters": "...", "whatToWatch": "..." },
    { "key": "effortInvestment", "level": "...", "whatWeNoticed": "...", "whatItMayMean": "...", "whyThisMatters": "...", "whatToWatch": "..." },
    { "key": "trustOpenness", "level": "...", "whatWeNoticed": "...", "whatItMayMean": "...", "whyThisMatters": "...", "whatToWatch": "..." },
    { "key": "commitmentSignals", "level": "...", "whatWeNoticed": "...", "whatItMayMean": "...", "whyThisMatters": "...", "whatToWatch": "..." },
    { "key": "careSupport", "level": "...", "whatWeNoticed": "...", "whatItMayMean": "...", "whyThisMatters": "...", "whatToWatch": "..." }
  ],
  "evidenceFromAnswers": [
    { "title": "one behavior evidenced by the answers", "analysis": "..." },
    { "title": "...", "analysis": "..." },
    { "title": "...", "analysis": "..." }
  ],
  "greenFlags": [
    { "title": "...", "whyItMatters": "...", "whatItMeans": "what it means for the relationship" },
    { "title": "...", "whyItMatters": "...", "whatItMeans": "..." },
    { "title": "...", "whyItMatters": "...", "whatItMeans": "..." },
    { "title": "...", "whyItMatters": "...", "whatItMeans": "..." }
  ],
  "mixedSignals": { "summary": "...", "items": [
    { "title": "...", "analysis": "..." },
    { "title": "...", "analysis": "..." },
    { "title": "...", "analysis": "..." }
  ] },
  "relationshipPattern": { "label": "e.g. Strong Feelings, Developing Commitment", "summary": "..." },
  "howTheyShowLove": { "patternLabel": "e.g. The Consistent Supporter", "summary": "...", "behaviors": ["...", "...", "...", "..."] },
  "whatYouMayBeMissing": { "summary": "...", "insights": [
    { "insight": "...", "analysis": "..." },
    { "insight": "...", "analysis": "..." }
  ] },
  "nextBestMove": { "headline": "one clear recommendation", "summary": "...", "steps": [
    { "title": "...", "action": "...", "why": "..." },
    { "title": "...", "action": "...", "why": "..." },
    { "title": "...", "action": "...", "why": "..." }
  ] },
  "watchFor": { "items": ["...", "...", "...", "..."] },
  "reflectionQuestions": ["...", "...", "...", "...", "..."],
  "disclaimer": "..."
}`
}
