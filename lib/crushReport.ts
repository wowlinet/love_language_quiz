import type { Locale } from '@/i18n/config'

export const crushSignalDimensionKeys = [
  'attention',
  'communication',
  'initiative',
  'emotionalConnection',
  'flirting',
  'consistency',
] as const

export type CrushSignalDimensionKey = typeof crushSignalDimensionKeys[number]

export type CrushAnswer = {
  questionId: number
  optionIndex: number
  score: number
  answer: string
}

export type CrushProfile = {
  interestScore: number
  resultLevel: string
  dimensions: Record<CrushSignalDimensionKey, number>
  strongestDimension: CrushSignalDimensionKey
  weakestDimension: CrushSignalDimensionKey
}

export type CrushReportContent = {
  reportTitle: string
  executiveSummary: {
    overview: string
    centralPattern: string
    keyAdvice: string
  }
  signalAnalysis: Array<{
    key: CrushSignalDimensionKey
    level: string
    whatItMeasures: string
    whatYourAnswersSuggest: string
    howItShowsUp: string
    whatToWatch: string
  }>
  attractionVsFriendship: {
    summary: string
    behaviors: Array<{ behavior: string; moreLikely: string; analysis: string }>
    overallPattern: string
  }
  strongestSignals: Array<{ title: string; whyItMatters: string }>
  mixedSignals: {
    summary: string
    items: Array<{ title: string; analysis: string }>
  }
  howTheyMaySeeYou: {
    label: string
    analysis: string
    readings: Array<{ aspect: string; level: string }>
  }
  holdingBack: {
    summary: string
    items: Array<{ title: string; analysis: string }>
  }
  nextSteps: {
    title: string
    summary: string
    steps: Array<{ title: string; action: string; why: string }>
  }
  watchFor: {
    items: string[]
    ifSignalsRecur: string
    ifEffortIsOneSided: string
  }
  finalVerdict: {
    mostLikelyDynamic: string
    strongestSignal: string
    biggestQuestionMark: string
    bestNextMove: string
  }
  reflectionQuestions: string[]
  disclaimer: string
}

export type CrushReport = CrushReportContent & {
  locale: Locale
  generatedAt: string
}

export const crushReportStorageKey = (locale: Locale) => `crushFullReport_${locale}`
export const crushAnswersStorageKey = (locale: Locale) => `crushAnswers_${locale}`

const dimensionQuestionMap: Record<CrushSignalDimensionKey, number[]> = {
  attention: [4, 6, 15],
  communication: [1, 2, 9],
  initiative: [3, 11, 16],
  emotionalConnection: [7, 13, 17],
  flirting: [5, 12, 14],
  consistency: [8, 10, 18],
}

function clampScore(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)))
}

function scoreForQuestions(answers: Map<number, number>, questionIds: number[]) {
  const total = questionIds.reduce((sum, questionId) => sum + (answers.get(questionId) ?? 0), 0)
  return clampScore((total / (questionIds.length * 4)) * 100)
}

export function getResultLevel(interestScore: number) {
  if (interestScore >= 75) return 'definitely_interested'
  if (interestScore >= 60) return 'very_likely'
  if (interestScore >= 45) return 'possibly_interested'
  if (interestScore >= 30) return 'unclear_signals'
  if (interestScore >= 15) return 'probably_not'
  return 'not_interested'
}

export function calculateCrushProfile(answers: CrushAnswer[], questionCount = 18): CrushProfile {
  const answersById = new Map(answers.map((answer) => [answer.questionId, answer.score]))
  const dimensions = {
    attention: scoreForQuestions(answersById, dimensionQuestionMap.attention),
    communication: scoreForQuestions(answersById, dimensionQuestionMap.communication),
    initiative: scoreForQuestions(answersById, dimensionQuestionMap.initiative),
    emotionalConnection: scoreForQuestions(answersById, dimensionQuestionMap.emotionalConnection),
    flirting: scoreForQuestions(answersById, dimensionQuestionMap.flirting),
    consistency: scoreForQuestions(answersById, dimensionQuestionMap.consistency),
  }

  const interestScore = clampScore(
    answers.reduce((sum, answer) => sum + answer.score, 0) / (Math.max(questionCount, 1) * 4) * 100,
  )
  const ranked = crushSignalDimensionKeys
    .map((key) => ({ key, score: dimensions[key] }))
    .sort((a, b) => b.score - a.score)

  return {
    interestScore,
    resultLevel: getResultLevel(interestScore),
    dimensions,
    strongestDimension: ranked[0].key,
    weakestDimension: ranked.at(-1)?.key ?? ranked[0].key,
  }
}

export function isValidCrushAnswers(value: unknown, questionCount = 18): value is CrushAnswer[] {
  if (!Array.isArray(value) || value.length !== questionCount) return false

  const answers = value as Array<Partial<CrushAnswer>>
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

export function isCrushReportContent(value: unknown): value is CrushReportContent {
  if (!isRecord(value) || !isString(value.reportTitle) || !isString(value.disclaimer)) return false

  const executive = value.executiveSummary
  const attraction = value.attractionVsFriendship
  const mixed = value.mixedSignals
  const seeYou = value.howTheyMaySeeYou
  const holding = value.holdingBack
  const steps = value.nextSteps
  const watch = value.watchFor
  const verdict = value.finalVerdict

  return isRecord(executive) && isString(executive.overview) && isString(executive.centralPattern) && isString(executive.keyAdvice)
    && Array.isArray(value.signalAnalysis) && value.signalAnalysis.length === crushSignalDimensionKeys.length
    && value.signalAnalysis.every((item) => isRecord(item) && crushSignalDimensionKeys.includes(item.key as CrushSignalDimensionKey)
      && isString(item.level) && isString(item.whatItMeasures) && isString(item.whatYourAnswersSuggest)
      && isString(item.howItShowsUp) && isString(item.whatToWatch))
    && new Set(value.signalAnalysis.map((item) => (item as { key: string }).key)).size === crushSignalDimensionKeys.length
    && isRecord(attraction) && isString(attraction.summary) && isString(attraction.overallPattern)
    && isObjectArray(attraction.behaviors, 5, (item): item is CrushReportContent['attractionVsFriendship']['behaviors'][number] =>
      isRecord(item) && isString(item.behavior) && isString(item.moreLikely) && isString(item.analysis))
    && isObjectArray(value.strongestSignals, 3, (item): item is CrushReportContent['strongestSignals'][number] =>
      isRecord(item) && isString(item.title) && isString(item.whyItMatters))
    && isRecord(mixed) && isString(mixed.summary)
    && isObjectArray(mixed.items, 3, (item): item is CrushReportContent['mixedSignals']['items'][number] =>
      isRecord(item) && isString(item.title) && isString(item.analysis))
    && isRecord(seeYou) && isString(seeYou.label) && isString(seeYou.analysis)
    && isObjectArray(seeYou.readings, 5, (item): item is CrushReportContent['howTheyMaySeeYou']['readings'][number] =>
      isRecord(item) && isString(item.aspect) && isString(item.level))
    && isRecord(holding) && isString(holding.summary)
    && isObjectArray(holding.items, 3, (item): item is CrushReportContent['holdingBack']['items'][number] =>
      isRecord(item) && isString(item.title) && isString(item.analysis))
    && isRecord(steps) && isString(steps.title) && isString(steps.summary)
    && isObjectArray(steps.steps, 4, (item): item is CrushReportContent['nextSteps']['steps'][number] =>
      isRecord(item) && isString(item.title) && isString(item.action) && isString(item.why))
    && isRecord(watch) && isStringArray(watch.items, 5) && isString(watch.ifSignalsRecur) && isString(watch.ifEffortIsOneSided)
    && isRecord(verdict) && isString(verdict.mostLikelyDynamic) && isString(verdict.strongestSignal)
    && isString(verdict.biggestQuestionMark) && isString(verdict.bestNextMove)
    && isStringArray(value.reflectionQuestions, 7)
}

export function isCrushReport(value: unknown): value is CrushReport {
  if (!isRecord(value) || !isCrushReportContent(value)) return false
  const record = value as unknown as Record<string, unknown>
  return isString(record.locale)
    && isString(record.generatedAt)
    && ['en', 'de', 'fr', 'es', 'ru'].includes(record.locale)
}

export const localeLanguageNames: Record<Locale, string> = {
  en: 'English',
  de: 'German',
  fr: 'French',
  es: 'Spanish',
  ru: 'Russian',
}

export function buildCrushReportPrompt(locale: Locale, answers: CrushAnswer[]) {
  const profile = calculateCrushProfile(answers)
  const language = localeLanguageNames[locale]

  return `Create a nuanced Personalized Crush Signals Report in ${language} from a "Does My Crush Like Me?" quiz.

This is educational, entertainment-oriented relationship guidance, not a scientific probability model. The report decodes observed behavior signals: which point toward attraction, which may just be friendliness, and what the user's best next move may be. Use careful language such as "may", "might" or "your answers suggest" — never claim certainty about the other person's feelings. Ground every interpretation in the supplied answers. Write every user-facing value in ${language}; keep JSON property names and dimension keys in English.

Computed assessment data:
${JSON.stringify({ profile, answers })}

The six signal dimensions are Attention, Communication, Initiative, Emotional Connection, Flirting, and Consistency, each scored 0-100 from the quiz responses. The interestScore is an interpretive "Interest Signal Score", not a probability.

Return valid JSON only, with exactly this shape:
{
  "reportTitle": "short personalized title",
  "executiveSummary": { "overview": "...", "centralPattern": "...", "keyAdvice": "..." },
  "signalAnalysis": [
    { "key": "attention", "level": "Strong/Moderate/Mixed/Low translated", "whatItMeasures": "...", "whatYourAnswersSuggest": "...", "howItShowsUp": "...", "whatToWatch": "..." },
    { "key": "communication", "level": "...", "whatItMeasures": "...", "whatYourAnswersSuggest": "...", "howItShowsUp": "...", "whatToWatch": "..." },
    { "key": "initiative", "level": "...", "whatItMeasures": "...", "whatYourAnswersSuggest": "...", "howItShowsUp": "...", "whatToWatch": "..." },
    { "key": "emotionalConnection", "level": "...", "whatItMeasures": "...", "whatYourAnswersSuggest": "...", "howItShowsUp": "...", "whatToWatch": "..." },
    { "key": "flirting", "level": "...", "whatItMeasures": "...", "whatYourAnswersSuggest": "...", "howItShowsUp": "...", "whatToWatch": "..." },
    { "key": "consistency", "level": "...", "whatItMeasures": "...", "whatYourAnswersSuggest": "...", "howItShowsUp": "...", "whatToWatch": "..." }
  ],
  "attractionVsFriendship": { "summary": "...", "behaviors": [
    { "behavior": "describes one behavior from the answers", "moreLikely": "Attraction / Friendship / Mixed (translated)", "analysis": "..." },
    { "behavior": "...", "moreLikely": "...", "analysis": "..." },
    { "behavior": "...", "moreLikely": "...", "analysis": "..." },
    { "behavior": "...", "moreLikely": "...", "analysis": "..." },
    { "behavior": "...", "moreLikely": "...", "analysis": "..." }
  ], "overallPattern": "..." },
  "strongestSignals": [
    { "title": "...", "whyItMatters": "..." },
    { "title": "...", "whyItMatters": "..." },
    { "title": "...", "whyItMatters": "..." }
  ],
  "mixedSignals": { "summary": "...", "items": [
    { "title": "...", "analysis": "..." },
    { "title": "...", "analysis": "..." },
    { "title": "...", "analysis": "..." }
  ] },
  "howTheyMaySeeYou": { "label": "e.g. Someone They're Curious About", "analysis": "...", "readings": [
    { "aspect": "Comfort", "level": "High/Moderate/Low translated" },
    { "aspect": "Curiosity", "level": "..." },
    { "aspect": "Attraction", "level": "..." },
    { "aspect": "Trust", "level": "..." },
    { "aspect": "Intent", "level": "Still unclear / translated" }
  ] },
  "holdingBack": { "summary": "...", "items": [
    { "title": "...", "analysis": "..." },
    { "title": "...", "analysis": "..." },
    { "title": "...", "analysis": "..." }
  ] },
  "nextSteps": { "title": "...", "summary": "...", "steps": [
    { "title": "...", "action": "...", "why": "..." },
    { "title": "...", "action": "...", "why": "..." },
    { "title": "...", "action": "...", "why": "..." },
    { "title": "...", "action": "...", "why": "..." }
  ] },
  "watchFor": { "items": ["...", "...", "...", "...", "..."], "ifSignalsRecur": "...", "ifEffortIsOneSided": "..." },
  "finalVerdict": { "mostLikelyDynamic": "...", "strongestSignal": "...", "biggestQuestionMark": "...", "bestNextMove": "..." },
  "reflectionQuestions": ["...", "...", "...", "...", "...", "...", "..."],
  "disclaimer": "..."
}`
}
