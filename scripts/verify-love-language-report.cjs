const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')

const sourcePath = path.join(process.cwd(), 'lib/loveLanguageReport.ts')
const source = fs.readFileSync(sourcePath, 'utf8')
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
    esModuleInterop: true,
  },
}).outputText

const moduleUnderTest = { exports: {} }
new Function('module', 'exports', 'require', compiled)(moduleUnderTest, moduleUnderTest.exports, require)

const {
  buildProfessionalReportPrompt,
  getNextReportProgress,
  isProfessionalReport,
  isProfessionalReportContent,
  isValidLoveLanguageAnswers,
  isValidLoveLanguageScoreDistribution,
  localeLanguageNames,
  REPORT_PROGRESS_LIMIT,
  REPORT_PROGRESS_START,
} = moduleUnderTest.exports

const items = (count, prefix) => Array.from({ length: count }, (_, index) => `${prefix} ${index + 1}`)

const reportContent = {
  primaryLanguage: 'Quality Time',
  secondaryLanguage: 'Words of Affirmation',
  combinationName: 'Intentional Presence',
  executiveSummary: {
    overview: 'Overview',
    coreNeed: 'Core need',
    easiestConnection: 'Connection',
    likelyMisunderstanding: 'Misunderstanding',
    keyAdvice: 'Advice',
  },
  scorePattern: { label: 'Dual preference', analysis: 'Analysis' },
  receiveLove: { summary: 'Summary', patterns: items(4, 'Pattern'), mayMiss: items(3, 'Signal') },
  expressLove: { summary: 'Summary', patterns: items(4, 'Pattern'), growthAreas: items(3, 'Growth') },
  emotionalNeeds: {
    summary: 'Summary',
    needs: items(4, 'Need'),
    triggers: Array.from({ length: 3 }, (_, index) => ({
      situation: `Situation ${index + 1}`,
      possibleMeaning: `Meaning ${index + 1}`,
      helpfulResponse: `Response ${index + 1}`,
    })),
  },
  strengths: Array.from({ length: 3 }, (_, index) => ({
    title: `Strength ${index + 1}`,
    description: `Description ${index + 1}`,
    balanceTip: `Balance ${index + 1}`,
  })),
  blindSpots: Array.from({ length: 3 }, (_, index) => ({
    situation: `Situation ${index + 1}`,
    yourInterpretation: `Your interpretation ${index + 1}`,
    partnerInterpretation: `Partner interpretation ${index + 1}`,
    reframe: `Reframe ${index + 1}`,
  })),
  conflictPattern: {
    summary: 'Summary',
    cycle: items(5, 'Cycle'),
    interruptionSteps: items(4, 'Interruption'),
  },
  communicationScripts: Array.from({ length: 6 }, (_, index) => ({
    situation: `Situation ${index + 1}`,
    insteadOf: `Instead ${index + 1}`,
    tryThis: `Try ${index + 1}`,
  })),
  partnerGuide: {
    helpsMeFeelLoved: items(4, 'Help'),
    mayUnintentionallyHurt: items(3, 'Hurt'),
    duringConflict: items(3, 'Conflict'),
    simpleWaysToConnect: items(5, 'Connect'),
    doNotAssume: items(3, 'Assumption'),
  },
  compatibilityGuides: Array.from({ length: 5 }, (_, index) => ({
    language: `Language ${index + 1}`,
    commonGround: `Common ground ${index + 1}`,
    likelyMisunderstanding: `Misunderstanding ${index + 1}`,
    actions: items(3, 'Action'),
  })),
  actionPlan: Array.from({ length: 7 }, (_, index) => ({
    day: index + 1,
    title: `Day ${index + 1}`,
    action: `Action ${index + 1}`,
    reflection: `Reflection ${index + 1}`,
  })),
  reflectionQuestions: items(7, 'Question'),
  disclaimer: 'Educational guidance only.',
}

assert.equal(isProfessionalReportContent(reportContent), true, 'accepts a complete AI report')
assert.equal(isProfessionalReport({ ...reportContent, locale: 'fr', generatedAt: new Date().toISOString() }), true, 'accepts report metadata')
assert.equal(isProfessionalReport(reportContent), false, 'requires report metadata for storage')

const missingNestedField = structuredClone(reportContent)
delete missingNestedField.strengths[0].balanceTip
assert.equal(isProfessionalReportContent(missingNestedField), false, 'rejects incomplete nested sections')

const tooFewScripts = structuredClone(reportContent)
tooFewScripts.communicationScripts.pop()
assert.equal(isProfessionalReportContent(tooFewScripts), false, 'rejects incomplete communication guide')

const validScores = [
  { language: 'A', score: 3 },
  { language: 'B', score: 2 },
  { language: 'C', score: 2 },
  { language: 'D', score: 2 },
  { language: 'E', score: 1 },
]

assert.equal(isValidLoveLanguageScoreDistribution(validScores, 10), true, 'accepts a complete score distribution')
assert.equal(isValidLoveLanguageScoreDistribution(validScores, 9), false, 'rejects a mismatched score total')
assert.equal(isValidLoveLanguageScoreDistribution([...validScores.slice(0, 4), { language: 'A', score: 1 }], 10), false, 'rejects duplicate languages')
assert.equal(isValidLoveLanguageScoreDistribution(validScores.slice(0, 4), 9), false, 'requires all five languages')

const validAnswers = [
  ...Array.from({ length: 3 }, (_, index) => ({ questionId: index + 1, optionIndex: 0, language: 'A', answer: `A ${index + 1}` })),
  ...Array.from({ length: 2 }, (_, index) => ({ questionId: index + 4, optionIndex: 1, language: 'B', answer: `B ${index + 1}` })),
  ...Array.from({ length: 2 }, (_, index) => ({ questionId: index + 6, optionIndex: 2, language: 'C', answer: `C ${index + 1}` })),
  ...Array.from({ length: 2 }, (_, index) => ({ questionId: index + 8, optionIndex: 3, language: 'D', answer: `D ${index + 1}` })),
  { questionId: 10, optionIndex: 4, language: 'E', answer: 'E 1' },
]
assert.equal(isValidLoveLanguageAnswers(validAnswers, 10, validScores), true, 'accepts complete answer details matching the score distribution')
assert.equal(isValidLoveLanguageAnswers(validAnswers.slice(0, 9), 10, validScores), false, 'requires every love-language answer')
assert.equal(isValidLoveLanguageAnswers(validAnswers.map((answer) => ({ ...answer, language: 'A' })), 10, validScores), false, 'rejects answers that do not match the scores')

const zeroScoreResults = [
  { language: 'Words of Affirmation', score: 5 },
  { language: 'Quality Time', score: 5 },
  { language: 'Receiving Gifts', score: 0 },
  { language: 'Acts of Service', score: 0 },
  { language: 'Physical Touch', score: 0 },
]
const zeroScoreAnswers = Array.from({ length: 10 }, (_, index) => ({
  questionId: index + 1,
  optionIndex: index % 2,
  language: index % 2 === 0 ? 'Words of Affirmation' : 'Quality Time',
  answer: `Answer ${index + 1}`,
}))
assert.equal(
  isValidLoveLanguageAnswers(zeroScoreAnswers, 10, zeroScoreResults),
  true,
  'accepts score distributions containing unselected languages with zero points',
)

const progressValues = [REPORT_PROGRESS_START]
for (let index = 0; index < 40; index += 1) {
  progressValues.push(getNextReportProgress(progressValues.at(-1)))
}
assert.equal(progressValues[0], 6, 'starts report progress at 6%')
assert.equal(progressValues.every((value) => value <= REPORT_PROGRESS_LIMIT), true, 'never exceeds 90% before the API returns')
assert.equal(progressValues.at(-1), 90, 'gradually approaches the 90% waiting limit')
assert.equal(getNextReportProgress(89.7), 90, 'uses the minimum increment without exceeding 90%')
assert.equal(
  getNextReportProgress(progressValues[1]) - progressValues[1] < progressValues[1] - progressValues[0],
  true,
  'slows down as progress approaches 90%',
)

for (const [locale, languageName] of Object.entries(localeLanguageNames)) {
  const prompt = buildProfessionalReportPrompt(locale, validScores, 10)
  assert.equal(prompt.includes(`report in ${languageName}`), true, `sets ${locale} as the report language`)
  assert.equal(prompt.includes(`Write every user-facing value in ${languageName}`), true, `localizes all ${locale} report values`)
  assert.equal(prompt.includes('"percentage":30'), true, `includes computed scores for ${locale}`)
}

console.log('Love-language report validation checks passed.')
