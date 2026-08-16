const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')

const source = fs.readFileSync(path.join(process.cwd(), 'lib/crushReport.ts'), 'utf8')
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    esModuleInterop: true,
  },
}).outputText
const moduleUnderTest = { exports: {} }
new Function('module', 'exports', 'require', compiled)(moduleUnderTest, moduleUnderTest.exports, require)

const {
  buildCrushReportPrompt,
  calculateCrushProfile,
  isCrushReport,
  isCrushReportContent,
  isValidCrushAnswers,
  crushSignalDimensionKeys,
  getResultLevel,
} = moduleUnderTest.exports

const answers = Array.from({ length: 18 }, (_, index) => ({ questionId: index + 1, optionIndex: index % 5, score: index % 5, answer: `Answer ${index + 1}` })
)
assert.equal(isValidCrushAnswers(answers), true, 'accepts 18 complete scored answers')
assert.equal(isValidCrushAnswers(answers.slice(0, 17)), false, 'requires all 18 answers')
assert.equal(isValidCrushAnswers([...answers.slice(0, 17), answers[0]]), false, 'rejects duplicate question ids')
assert.equal(isValidCrushAnswers([...answers.slice(0, 17), { questionId: 18, optionIndex: 4, score: 5, answer: 'Invalid' }]), false, 'rejects scores outside 0-4')

const profile = calculateCrushProfile(answers)
assert.equal(profile.interestScore, 46, 'calculates normalized interest score (33 of 72 points)')
assert.deepEqual(Object.keys(profile.dimensions), crushSignalDimensionKeys, 'calculates every signal dimension')
assert.equal(Object.values(profile.dimensions).every((score) => score >= 0 && score <= 100), true, 'keeps dimension scores in range')
assert.equal(crushSignalDimensionKeys.includes(profile.strongestDimension), true, 'identifies strongest dimension')
assert.equal(crushSignalDimensionKeys.includes(profile.weakestDimension), true, 'identifies weakest dimension')
assert.equal(profile.resultLevel, getResultLevel(profile.interestScore), 'derives the matching result level')
assert.equal(getResultLevel(80), 'definitely_interested', 'maps top band correctly')
assert.equal(getResultLevel(10), 'not_interested', 'maps bottom band correctly')

const list = (count, prefix) => Array.from({ length: count }, (_, index) => `${prefix} ${index + 1}`)
const reportContent = {
  reportTitle: 'The Quiet Build-Up',
  executiveSummary: { overview: 'Overview', centralPattern: 'Pattern', keyAdvice: 'Advice' },
  signalAnalysis: crushSignalDimensionKeys.map((key) => ({ key, level: 'Strong', whatItMeasures: 'Measures', whatYourAnswersSuggest: 'Suggests', howItShowsUp: 'Shows', whatToWatch: 'Watch' })),
  attractionVsFriendship: { summary: 'Summary', behaviors: Array.from({ length: 5 }, (_, index) => ({ behavior: `Behavior ${index + 1}`, moreLikely: 'Attraction', analysis: 'Analysis' })), overallPattern: 'Pattern' },
  strongestSignals: Array.from({ length: 3 }, (_, index) => ({ title: `Signal ${index + 1}`, whyItMatters: 'Why' })),
  mixedSignals: { summary: 'Summary', items: Array.from({ length: 3 }, (_, index) => ({ title: `Mixed ${index + 1}`, analysis: 'Analysis' })) },
  howTheyMaySeeYou: { label: 'Someone They\'re Curious About', analysis: 'Analysis', readings: Array.from({ length: 5 }, (_, index) => ({ aspect: `Aspect ${index + 1}`, level: 'High' })) },
  holdingBack: { summary: 'Summary', items: Array.from({ length: 3 }, (_, index) => ({ title: `Reason ${index + 1}`, analysis: 'Analysis' })) },
  nextSteps: { title: 'Next', summary: 'Summary', steps: Array.from({ length: 4 }, (_, index) => ({ title: `Step ${index + 1}`, action: 'Do this', why: 'Reason' })) },
  watchFor: { items: list(5, 'Watch'), ifSignalsRecur: 'Recurring', ifEffortIsOneSided: 'One-sided' },
  finalVerdict: { mostLikelyDynamic: 'Dynamic', strongestSignal: 'Strongest', biggestQuestionMark: 'Question', bestNextMove: 'Move' },
  reflectionQuestions: list(7, 'Reflection'),
  disclaimer: 'Educational guidance only.',
}

assert.equal(isCrushReportContent(reportContent), true, 'accepts a complete AI report')
assert.equal(isCrushReport({ ...reportContent, locale: 'en', generatedAt: new Date().toISOString() }), true, 'accepts stored report metadata')
const incomplete = structuredClone(reportContent)
incomplete.attractionVsFriendship.behaviors.pop()
assert.equal(isCrushReportContent(incomplete), false, 'rejects incomplete attraction analysis')

for (const locale of ['en', 'de', 'fr', 'es', 'ru']) {
  const prompt = buildCrushReportPrompt(locale, answers)
  assert.equal(prompt.includes('valid JSON only'), true, `requires JSON output for ${locale}`)
  assert.equal(prompt.includes('"attractionVsFriendship"'), true, `includes attraction vs friendship module for ${locale}`)
  assert.equal(prompt.includes('"nextSteps"'), true, `includes personalized next steps for ${locale}`)
  assert.equal(prompt.includes('never claim certainty'), true, `includes safety framing for ${locale}`)
}

console.log('Crush report validation checks passed.')
