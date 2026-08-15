const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')

function loadTypeScriptModule(filePath) {
  const source = fs.readFileSync(filePath, 'utf8')
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText
  const moduleUnderTest = { exports: {} }
  new Function('module', 'exports', 'require', compiled)(moduleUnderTest, moduleUnderTest.exports, require)
  return moduleUnderTest.exports
}

const {
  createQuizLeadSubmission,
  GOOGLE_SHEETS_WEB_APP_URL,
  isValidCompletedAt,
} = loadTypeScriptModule(path.join(process.cwd(), 'lib/quizSubmission.ts'))

const completedAt = new Date(Date.now() - 1_000).toISOString()
const snapshot = {
  quizeType: 'love_language',
  version: 'v1',
  completedAt,
  locale: 'en',
  questionCount: 10,
  engagement_result: { primaryLanguage: 'Quality Time' },
  answers: { 1: { optionIndex: 0, answer: 'Example', language: 'Quality Time' } },
}
const submission = createQuizLeadSubmission('tester@example.com', snapshot)

assert.doesNotThrow(() => new URL(GOOGLE_SHEETS_WEB_APP_URL), 'uses a valid Sheets web app URL')
assert.equal(submission.email, 'tester@example.com', 'includes the submitted email')
assert.equal(submission.status, 'pending', 'defaults status to pending')
assert.equal(submission.snapshot, snapshot, 'preserves the complete JSON snapshot')
assert.equal(Number.isFinite(Date.parse(submission.created_at)), true, 'creates the submission timestamp on the server')
assert.equal(isValidCompletedAt(completedAt), true, 'accepts a recent completion time')
assert.equal(isValidCompletedAt('invalid'), false, 'rejects invalid completion times')

for (const routePath of ['app/api/love-language-report/route.ts', 'app/api/am-i-in-love-report/route.ts']) {
  const source = fs.readFileSync(path.join(process.cwd(), routePath), 'utf8')
  const sheetsCall = source.indexOf('await submitQuizLead')
  const deepSeekCall = source.indexOf("fetch('https://api.deepseek.com/chat/completions'")
  assert.equal(sheetsCall >= 0, true, `${routePath} submits to Sheets`)
  assert.equal(deepSeekCall > sheetsCall, true, `${routePath} calls DeepSeek only after Sheets`)
  assert.equal(source.includes("status: 'pending'"), false, `${routePath} uses the centralized pending status`)
}

console.log('Quiz submission validation checks passed.')
