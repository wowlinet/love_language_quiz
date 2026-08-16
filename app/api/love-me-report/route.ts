import { NextResponse } from 'next/server'
import { i18n, type Locale } from '@/i18n/config'
import {
  buildLoveMeReportPrompt,
  calculateLoveSignalProfile,
  isLoveMeReportContent,
  isValidLoveMeAnswers,
  type LoveMeReport,
} from '@/lib/loveMeReport'
import {
  createQuizSubmissionReceipt,
  isValidCompletedAt,
  isValidQuizSubmissionReceipt,
  submitQuizLead,
  type QuizSnapshot,
} from '@/lib/quizSubmission'

export const maxDuration = 60

type RequestBody = {
  email?: unknown
  locale?: unknown
  answers?: unknown
  completedAt?: unknown
  submissionReceipt?: unknown
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function extractJson(content: string) {
  return JSON.parse(
    content.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''),
  ) as unknown
}

export async function POST(request: Request) {
  let body: RequestBody

  try {
    body = await request.json() as RequestBody
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  if (typeof body.email !== 'string' || !emailPattern.test(body.email) || body.email.length > 254 || /^[=+\-]/.test(body.email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
  }

  if (typeof body.locale !== 'string' || !i18n.locales.includes(body.locale as Locale)) {
    return NextResponse.json({ error: 'Unsupported language.' }, { status: 400 })
  }

  if (!isValidLoveMeAnswers(body.answers)) {
    return NextResponse.json({ error: 'Quiz answers are invalid.' }, { status: 400 })
  }

  if (!isValidCompletedAt(body.completedAt)) {
    return NextResponse.json({ error: 'Quiz completion time is invalid.' }, { status: 400 })
  }

  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) return NextResponse.json({ error: 'Professional report generation is not configured yet.' }, { status: 503 })

  const profile = calculateLoveSignalProfile(body.answers)
  const snapshot: QuizSnapshot = {
    quizeType: 'does_he_love_me',
    version: 'v1',
    completedAt: body.completedAt,
    locale: body.locale as Locale,
    questionCount: body.answers.length,
    engagement_result: {
      loveSignalScore: profile.loveSignalScore,
      resultLevel: profile.resultLevel,
      dimensions: profile.dimensions,
      strongestDimension: profile.strongestDimension,
      weakestDimension: profile.weakestDimension,
    },
    answers: Object.fromEntries(body.answers.map((answer) => [String(answer.questionId), {
      optionIndex: answer.optionIndex,
      score: answer.score,
      answer: answer.answer,
    }])),
  }
  const receiptSecret = process.env.QUIZ_SUBMISSION_SECRET || apiKey
  let submissionReceipt = isValidQuizSubmissionReceipt(
    body.submissionReceipt,
    body.email,
    snapshot,
    receiptSecret,
  ) ? body.submissionReceipt : null

  if (!submissionReceipt) {
    try {
      await submitQuizLead(body.email, snapshot)
      submissionReceipt = createQuizSubmissionReceipt(body.email, snapshot, receiptSecret)
    } catch (error) {
      console.error('Does He Love Me lead submission failed:', error)
      return NextResponse.json({ error: 'Your details could not be saved. Please try again.' }, { status: 502 })
    }
  }

  try {
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.DEEPSEEK_MODEL || 'deepseek-v4-flash',
        messages: [
          {
            role: 'system',
            content: 'You are a careful relationship education writer. Interpret behavioral signals of love from quiz answers without claiming certainty about another person\'s feelings or giving clinical diagnoses. Return valid JSON only.',
          },
          {
            role: 'user',
            content: buildLoveMeReportPrompt(body.locale as Locale, body.answers),
          },
        ],
        thinking: { type: 'disabled' },
        response_format: { type: 'json_object' },
        temperature: 0.45,
        max_tokens: 8000,
        stream: false,
      }),
      signal: AbortSignal.timeout(48_000),
    })

    if (!response.ok) {
      const detail = await response.text()
      console.error('DeepSeek Does He Love Me report generation failed:', response.status, detail.slice(0, 500))
      return NextResponse.json({ error: 'The report service is temporarily unavailable. Please try again.', submissionReceipt }, { status: 502 })
    }

    const completion = await response.json() as {
      choices?: Array<{ message?: { content?: string | null } }>
    }
    const content = completion.choices?.[0]?.message?.content

    if (!content) {
      return NextResponse.json({ error: 'The report service returned an empty response.', submissionReceipt }, { status: 502 })
    }

    const parsed = extractJson(content)
    if (!isLoveMeReportContent(parsed)) {
      console.error('DeepSeek Does He Love Me report did not match the expected structure.')
      return NextResponse.json({ error: 'The report could not be finalized. Please try again.', submissionReceipt }, { status: 502 })
    }

    const report: LoveMeReport = {
      ...parsed,
      locale: body.locale as Locale,
      generatedAt: new Date().toISOString(),
    }

    return NextResponse.json({ report, submissionReceipt })
  } catch (error) {
    console.error('Does He Love Me report generation error:', error)
    return NextResponse.json({ error: 'The report took too long to generate. Please try again.', submissionReceipt }, { status: 504 })
  }
}
