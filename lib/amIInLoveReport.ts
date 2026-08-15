import type { Locale } from '@/i18n/config'

export const loveProfileDimensionKeys = [
  'emotionalConnection',
  'attachmentLonging',
  'acceptanceCare',
  'futureOrientation',
  'emotionalSecurity',
] as const

export type LoveProfileDimensionKey = typeof loveProfileDimensionKeys[number]

export type AmIInLoveAnswer = {
  questionId: number
  optionIndex: number
  score: number
  answer: string
}

export type LoveProfile = {
  overallScore: number
  resultLevel: string
  dimensions: Record<LoveProfileDimensionKey, number>
  emotionalMix: {
    love: number
    attachment: number
    infatuation: number
  }
  strongestDimension: LoveProfileDimensionKey
  lowestDimension: LoveProfileDimensionKey
}

export type AmIInLoveReportContent = {
  reportTitle: string
  executiveSummary: {
    overview: string
    centralTension: string
    keyAdvice: string
  }
  dimensions: Array<{
    key: LoveProfileDimensionKey
    whatMeasures: string
    whatScoreSuggests: string
    howItShowsUp: string
    whatToWatch: string
  }>
  emotionalMix: {
    interpretation: string
    drivers: Array<{ label: string; level: string; analysis: string }>
  }
  experienceLove: {
    summary: string
    howYouConnect: string[]
    howYouShowCare: string[]
    whatCreatesCloseness: string[]
    whatCreatesUncertainty: string[]
    whatYouNeed: string[]
  }
  complications: {
    summary: string
    items: Array<{ title: string; analysis: string; question: string }>
  }
  emotionalSecurity: {
    pattern: string
    reassuringSignals: string[]
    destabilizingSignals: string[]
    guidance: string[]
  }
  greenFlags: string[]
  questionsWorthConsidering: string[]
  nextStep: {
    title: string
    summary: string
    actions: Array<{ title: string; action: string; why: string }>
  }
  reflectionQuestions: string[]
  profileSummary: {
    headline: string
    description: string
    reminders: string[]
  }
  disclaimer: string
}

export type AmIInLoveReport = AmIInLoveReportContent & {
  locale: Locale
  generatedAt: string
}

export const amIInLoveReportStorageKey = (locale: Locale) => `amIInLoveFullReport_${locale}`
export const amIInLoveAnswersStorageKey = (locale: Locale) => `amIInLoveAnswers_${locale}`

const dimensionQuestionMap: Record<LoveProfileDimensionKey, number[]> = {
  emotionalConnection: [1, 6, 9, 14],
  attachmentLonging: [1, 4, 10, 15],
  acceptanceCare: [2, 5, 6, 7, 11],
  futureOrientation: [3, 5, 11, 15],
  emotionalSecurity: [7, 9, 10, 13, 14],
}

function clampScore(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)))
}

function scoreForQuestions(answers: Map<number, number>, questionIds: number[], invertQuestionIds: number[] = []) {
  const total = questionIds.reduce((sum, questionId) => {
    const answer = answers.get(questionId) ?? 0
    return sum + (invertQuestionIds.includes(questionId) ? 4 - answer : answer)
  }, 0)

  return clampScore((total / (questionIds.length * 4)) * 100)
}

function getResultLevel(overallScore: number) {
  if (overallScore >= 83) return 'deeply_in_love'
  if (overallScore >= 66) return 'falling_in_love'
  if (overallScore >= 46) return 'strong_attraction'
  if (overallScore >= 26) return 'emotionally_interested'
  return 'probably_not_love_yet'
}

export function calculateLoveProfile(rawAnswers: AmIInLoveAnswer[]): LoveProfile {
  const answers = new Map(rawAnswers.map((answer) => [answer.questionId, answer.score]))
  const dimensions = {
    emotionalConnection: scoreForQuestions(answers, dimensionQuestionMap.emotionalConnection),
    attachmentLonging: scoreForQuestions(answers, dimensionQuestionMap.attachmentLonging),
    acceptanceCare: scoreForQuestions(answers, dimensionQuestionMap.acceptanceCare),
    futureOrientation: scoreForQuestions(answers, dimensionQuestionMap.futureOrientation),
    emotionalSecurity: scoreForQuestions(answers, dimensionQuestionMap.emotionalSecurity, [10]),
  }

  const overallScore = clampScore(
    rawAnswers.reduce((sum, answer) => sum + answer.score, 0) / (Math.max(rawAnswers.length, 1) * 4) * 100,
  )
  const romanticAttraction = scoreForQuestions(answers, [1, 8, 12])
  const rawMix = {
    love: ((dimensions.emotionalConnection + dimensions.acceptanceCare + dimensions.futureOrientation) / 3) * 1.2,
    attachment: dimensions.attachmentLonging * 0.75 + (100 - dimensions.emotionalSecurity) * 0.35,
    infatuation: romanticAttraction * 0.6 + (100 - dimensions.acceptanceCare) * 0.25,
  }
  const mixTotal = rawMix.love + rawMix.attachment + rawMix.infatuation || 1
  const love = Math.round((rawMix.love / mixTotal) * 100)
  const attachment = Math.round((rawMix.attachment / mixTotal) * 100)
  const emotionalMix = { love, attachment, infatuation: 100 - love - attachment }
  const rankedDimensions = loveProfileDimensionKeys
    .map((key) => ({ key, score: dimensions[key] }))
    .sort((a, b) => b.score - a.score)

  return {
    overallScore,
    resultLevel: getResultLevel(overallScore),
    dimensions,
    emotionalMix,
    strongestDimension: rankedDimensions[0].key,
    lowestDimension: rankedDimensions.at(-1)?.key ?? rankedDimensions[0].key,
  }
}

export function isValidAmIInLoveAnswers(value: unknown, questionCount = 15): value is AmIInLoveAnswer[] {
  if (!Array.isArray(value) || value.length !== questionCount) return false

  const answers = value as Array<Partial<AmIInLoveAnswer>>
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

export function isAmIInLoveReportContent(value: unknown): value is AmIInLoveReportContent {
  if (!isRecord(value) || !isString(value.reportTitle) || !isString(value.disclaimer)) return false

  const executive = value.executiveSummary
  const dimensions = value.dimensions
  const mix = value.emotionalMix
  const experience = value.experienceLove
  const complications = value.complications
  const security = value.emotionalSecurity
  const nextStep = value.nextStep
  const summary = value.profileSummary

  return isRecord(executive) && isString(executive.overview) && isString(executive.centralTension) && isString(executive.keyAdvice)
    && Array.isArray(dimensions) && dimensions.length === loveProfileDimensionKeys.length
    && dimensions.every((item) => isRecord(item) && loveProfileDimensionKeys.includes(item.key as LoveProfileDimensionKey)
      && isString(item.whatMeasures) && isString(item.whatScoreSuggests) && isString(item.howItShowsUp) && isString(item.whatToWatch))
    && new Set(dimensions.map((item) => item.key)).size === loveProfileDimensionKeys.length
    && isRecord(mix) && isString(mix.interpretation) && Array.isArray(mix.drivers) && mix.drivers.length >= 4
    && mix.drivers.every((item) => isRecord(item) && isString(item.label) && isString(item.level) && isString(item.analysis))
    && isRecord(experience) && isString(experience.summary) && isStringArray(experience.howYouConnect, 3)
    && isStringArray(experience.howYouShowCare, 3) && isStringArray(experience.whatCreatesCloseness, 3)
    && isStringArray(experience.whatCreatesUncertainty, 3) && isStringArray(experience.whatYouNeed, 3)
    && isRecord(complications) && isString(complications.summary) && Array.isArray(complications.items) && complications.items.length >= 3
    && complications.items.every((item) => isRecord(item) && isString(item.title) && isString(item.analysis) && isString(item.question))
    && isRecord(security) && isString(security.pattern) && isStringArray(security.reassuringSignals, 3)
    && isStringArray(security.destabilizingSignals, 3) && isStringArray(security.guidance, 3)
    && isStringArray(value.greenFlags, 4) && isStringArray(value.questionsWorthConsidering, 4)
    && isRecord(nextStep) && isString(nextStep.title) && isString(nextStep.summary) && Array.isArray(nextStep.actions) && nextStep.actions.length >= 3
    && nextStep.actions.every((item) => isRecord(item) && isString(item.title) && isString(item.action) && isString(item.why))
    && isStringArray(value.reflectionQuestions, 7)
    && isRecord(summary) && isString(summary.headline) && isString(summary.description) && isStringArray(summary.reminders, 3)
}

export function isAmIInLoveReport(value: unknown): value is AmIInLoveReport {
  return isAmIInLoveReportContent(value)
    && 'locale' in value
    && 'generatedAt' in value
    && isString(value.locale)
    && isString(value.generatedAt)
}

export const localeLanguageNames: Record<Locale, string> = {
  en: 'English',
  de: 'German',
  fr: 'French',
  es: 'Spanish',
  ru: 'Russian',
}

export function buildAmIInLoveReportPrompt(locale: Locale, answers: AmIInLoveAnswer[]) {
  const profile = calculateLoveProfile(answers)
  const language = localeLanguageNames[locale]

  return `Create a nuanced Personal Love Report in ${language} from an “Am I in Love?” self-reflection quiz.

This is educational relationship guidance, not a clinical or scientific diagnosis. Use warm, precise language. Avoid certainty about the other person's feelings and avoid pathologizing labels. Ground every interpretation in the supplied response pattern. Write every user-facing value in ${language}.

Computed assessment data:
${JSON.stringify({ profile, answers })}

The five dimensions are Emotional Connection, Attachment & Longing, Acceptance & Care, Future Orientation, and Emotional Security. The emotional mix percentages are interpretive indicators based on quiz responses, not medical measurements.

Return valid JSON only, with exactly this shape:
{
  "reportTitle": "short personalized title",
  "executiveSummary": { "overview": "...", "centralTension": "...", "keyAdvice": "..." },
  "dimensions": [
    { "key": "emotionalConnection", "whatMeasures": "...", "whatScoreSuggests": "...", "howItShowsUp": "...", "whatToWatch": "..." },
    { "key": "attachmentLonging", "whatMeasures": "...", "whatScoreSuggests": "...", "howItShowsUp": "...", "whatToWatch": "..." },
    { "key": "acceptanceCare", "whatMeasures": "...", "whatScoreSuggests": "...", "howItShowsUp": "...", "whatToWatch": "..." },
    { "key": "futureOrientation", "whatMeasures": "...", "whatScoreSuggests": "...", "howItShowsUp": "...", "whatToWatch": "..." },
    { "key": "emotionalSecurity", "whatMeasures": "...", "whatScoreSuggests": "...", "howItShowsUp": "...", "whatToWatch": "..." }
  ],
  "emotionalMix": { "interpretation": "...", "drivers": [
    { "label": "Genuine Care", "level": "High/Moderate/Low translated", "analysis": "..." },
    { "label": "Idealization", "level": "...", "analysis": "..." },
    { "label": "Emotional Dependence", "level": "...", "analysis": "..." },
    { "label": "Romantic Attraction", "level": "...", "analysis": "..." },
    { "label": "Long-Term Orientation", "level": "...", "analysis": "..." }
  ] },
  "experienceLove": { "summary": "...", "howYouConnect": ["...", "...", "..."], "howYouShowCare": ["...", "...", "..."], "whatCreatesCloseness": ["...", "...", "..."], "whatCreatesUncertainty": ["...", "...", "..."], "whatYouNeed": ["...", "...", "..."] },
  "complications": { "summary": "...", "items": [
    { "title": "...", "analysis": "...", "question": "..." },
    { "title": "...", "analysis": "...", "question": "..." },
    { "title": "...", "analysis": "...", "question": "..." }
  ] },
  "emotionalSecurity": { "pattern": "...", "reassuringSignals": ["...", "...", "..."], "destabilizingSignals": ["...", "...", "..."], "guidance": ["...", "...", "..."] },
  "greenFlags": ["...", "...", "...", "..."],
  "questionsWorthConsidering": ["...", "...", "...", "..."],
  "nextStep": { "title": "...", "summary": "...", "actions": [
    { "title": "...", "action": "...", "why": "..." },
    { "title": "...", "action": "...", "why": "..." },
    { "title": "...", "action": "...", "why": "..." }
  ] },
  "reflectionQuestions": ["...", "...", "...", "...", "...", "...", "..."],
  "profileSummary": { "headline": "...", "description": "...", "reminders": ["...", "...", "..."] },
  "disclaimer": "..."
}`
}
