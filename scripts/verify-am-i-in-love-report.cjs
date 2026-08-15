const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')

const source = fs.readFileSync(path.join(process.cwd(), 'lib/amIInLoveReport.ts'), 'utf8')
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
  buildAmIInLoveReportPrompt,
  calculateLoveProfile,
  isAmIInLoveReport,
  isAmIInLoveReportContent,
  isValidAmIInLoveAnswers,
  loveProfileDimensionKeys,
} = moduleUnderTest.exports

const answers = Array.from({ length: 15 }, (_, index) => ({ questionId: index + 1, optionIndex: index % 5, score: index % 5, answer: `Answer ${index + 1}` }))
assert.equal(isValidAmIInLoveAnswers(answers), true, 'accepts 15 complete scored answers')
assert.equal(isValidAmIInLoveAnswers(answers.slice(0, 14)), false, 'requires all 15 answers')
assert.equal(isValidAmIInLoveAnswers([...answers.slice(0, 14), answers[0]]), false, 'rejects duplicate question ids')
assert.equal(isValidAmIInLoveAnswers([...answers.slice(0, 14), { questionId: 15, optionIndex: 4, score: 5, answer: 'Invalid' }]), false, 'rejects scores outside 0-4')

const profile = calculateLoveProfile(answers)
assert.equal(profile.overallScore, 50, 'calculates normalized overall score')
assert.deepEqual(Object.keys(profile.dimensions), loveProfileDimensionKeys, 'calculates every profile dimension')
assert.equal(Object.values(profile.dimensions).every((score) => score >= 0 && score <= 100), true, 'keeps dimension scores in range')
assert.equal(Object.values(profile.emotionalMix).reduce((sum, score) => sum + score, 0), 100, 'normalizes emotional mix to 100%')

const list = (count, prefix) => Array.from({ length: count }, (_, index) => `${prefix} ${index + 1}`)
const reportContent = {
  reportTitle: 'The Thoughtful Connection',
  executiveSummary: { overview: 'Overview', centralTension: 'Tension', keyAdvice: 'Advice' },
  dimensions: loveProfileDimensionKeys.map((key) => ({ key, whatMeasures: 'Measures', whatScoreSuggests: 'Suggests', howItShowsUp: 'Shows', whatToWatch: 'Watch' })),
  emotionalMix: { interpretation: 'Interpretation', drivers: Array.from({ length: 5 }, (_, index) => ({ label: `Driver ${index + 1}`, level: 'Moderate', analysis: 'Analysis' })) },
  experienceLove: { summary: 'Summary', howYouConnect: list(3, 'Connect'), howYouShowCare: list(3, 'Care'), whatCreatesCloseness: list(3, 'Close'), whatCreatesUncertainty: list(3, 'Uncertain'), whatYouNeed: list(3, 'Need') },
  complications: { summary: 'Summary', items: Array.from({ length: 3 }, (_, index) => ({ title: `Complication ${index + 1}`, analysis: 'Analysis', question: 'Question?' })) },
  emotionalSecurity: { pattern: 'Pattern', reassuringSignals: list(3, 'Reassuring'), destabilizingSignals: list(3, 'Destabilizing'), guidance: list(3, 'Guidance') },
  greenFlags: list(4, 'Flag'),
  questionsWorthConsidering: list(4, 'Question'),
  nextStep: { title: 'Next', summary: 'Summary', actions: Array.from({ length: 3 }, (_, index) => ({ title: `Action ${index + 1}`, action: 'Do this', why: 'Reason' })) },
  reflectionQuestions: list(7, 'Reflection'),
  profileSummary: { headline: 'Headline', description: 'Description', reminders: list(3, 'Reminder') },
  disclaimer: 'Educational guidance only.',
}

assert.equal(isAmIInLoveReportContent(reportContent), true, 'accepts a complete AI report')
assert.equal(isAmIInLoveReport({ ...reportContent, locale: 'en', generatedAt: new Date().toISOString() }), true, 'accepts stored report metadata')
const incomplete = structuredClone(reportContent)
incomplete.reflectionQuestions.pop()
assert.equal(isAmIInLoveReportContent(incomplete), false, 'rejects incomplete report sections')

for (const locale of ['en', 'de', 'fr', 'es', 'ru']) {
  const prompt = buildAmIInLoveReportPrompt(locale, answers)
  assert.equal(prompt.includes('valid JSON only'), true, `requires JSON output for ${locale}`)
  assert.equal(prompt.includes('"emotionalSecurity"'), true, `includes emotional security for ${locale}`)
  assert.equal(prompt.includes('not a clinical or scientific diagnosis'), true, `includes safety framing for ${locale}`)
}

console.log('Am-I-in-love report validation checks passed.')
