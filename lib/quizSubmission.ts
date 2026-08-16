import { createHmac, timingSafeEqual } from 'node:crypto'
import type { Locale } from '@/i18n/config'

export const GOOGLE_SHEETS_WEB_APP_URL = process.env.GOOGLE_SHEETS_WEB_APP_URL
  || 'https://script.google.com/macros/s/AKfycbwWyD0FJw1AU4_SISeUGKxeXrDRRRIpkfXLhC7K8dCTwFu20IEy2J6w7OQjFx37Wzqf5Q/exec'

export type QuizType = 'love_language' | 'am_i_in_love' | 'crush' | 'does_he_love_me'

export type QuizSnapshot = {
  quizeType: QuizType
  version: 'v1'
  completedAt: string
  locale: Locale
  questionCount: number
  engagement_result: Record<string, unknown>
  answers: Record<string, unknown>
}

export type QuizLeadSubmission = {
  created_at: string
  email: string
  snapshot: QuizSnapshot
  status: 'pending'
}

export function isValidCompletedAt(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const timestamp = Date.parse(value)
  if (!Number.isFinite(timestamp)) return false

  const now = Date.now()
  return timestamp <= now + 5 * 60 * 1000 && timestamp >= now - 365 * 24 * 60 * 60 * 1000
}

export function createQuizLeadSubmission(email: string, snapshot: QuizSnapshot): QuizLeadSubmission {
  return {
    created_at: new Date().toISOString(),
    email,
    snapshot,
    status: 'pending',
  }
}

function createReceiptDigest(email: string, snapshot: QuizSnapshot, secret: string) {
  return createHmac('sha256', secret)
    .update(JSON.stringify({ email: email.trim().toLowerCase(), snapshot }))
    .digest()
}

export function createQuizSubmissionReceipt(email: string, snapshot: QuizSnapshot, secret: string) {
  return createReceiptDigest(email, snapshot, secret).toString('base64url')
}

export function isValidQuizSubmissionReceipt(
  value: unknown,
  email: string,
  snapshot: QuizSnapshot,
  secret: string,
): value is string {
  if (typeof value !== 'string' || value.length < 32 || value.length > 128) return false

  try {
    const received = Buffer.from(value, 'base64url')
    const expected = createReceiptDigest(email, snapshot, secret)
    return received.length === expected.length && timingSafeEqual(received, expected)
  } catch {
    return false
  }
}

function responseSignalsFailure(responseText: string) {
  const normalized = responseText.trim()
  if (!normalized) return false
  if (normalized.startsWith('<')) return true

  try {
    const parsed = JSON.parse(normalized) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false
    const result = parsed as Record<string, unknown>
    return result.success === false || result.ok === false || result.status === 'error'
  } catch {
    return /\b(error|failed|failure)\b/i.test(normalized)
  }
}

export async function submitQuizLead(email: string, snapshot: QuizSnapshot) {
  const response = await fetch(GOOGLE_SHEETS_WEB_APP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(createQuizLeadSubmission(email, snapshot)),
    redirect: 'follow',
    cache: 'no-store',
    signal: AbortSignal.timeout(8_000),
  })

  const responseText = await response.text()
  if (!response.ok || responseSignalsFailure(responseText)) {
    throw new Error(`Google Sheets submission failed with status ${response.status}`)
  }
}
