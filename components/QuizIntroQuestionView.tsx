'use client'

import Image from 'next/image'
import QuizQuestionView from '@/components/QuizQuestionView'

type QuizOption = {
  text: string
  language: string
}

type AssessmentIconName = 'message' | 'clock' | 'gift' | 'service' | 'heart' | 'profile'

type AssessmentItem = {
  label: string
  icon?: AssessmentIconName
}

function AssessmentIcon({ name }: { name: AssessmentIconName }) {
  const commonProps = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  if (name === 'message') {
    return (
      <svg {...commonProps}>
        <path d="M5 5.5h10a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3H9l-4 3v-3a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3Z" />
        <path d="M8 9.5h5M8 12h3.5M18 9.5h1a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3h-1v2l-3-2" />
      </svg>
    )
  }

  if (name === 'clock') {
    return (
      <svg {...commonProps}>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7v5l3.5 2" />
      </svg>
    )
  }

  if (name === 'gift') {
    return (
      <svg {...commonProps}>
        <path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13" />
        <path d="M12 7H8.5A2.5 2.5 0 1 1 11 4.5L12 7Zm0 0h3.5A2.5 2.5 0 1 0 13 4.5L12 7Z" />
      </svg>
    )
  }

  if (name === 'service') {
    return (
      <svg {...commonProps}>
        <path d="M8.5 8.5 6.8 6.8a2.3 2.3 0 0 1 3.3-3.2L12 5.5l1.9-1.9a2.3 2.3 0 0 1 3.3 3.2L12 12 8.5 8.5Z" />
        <path d="M3 15.5h3l2.2-2.2a2 2 0 0 1 1.4-.6h4.2a1.7 1.7 0 0 1 0 3.4h-3" />
        <path d="m13.8 15.4 3.5-2.1a2 2 0 0 1 2.7.7L13.8 19a4 4 0 0 1-2.5.9H7L5 18H3" />
      </svg>
    )
  }

  if (name === 'heart') {
    return (
      <svg {...commonProps}>
        <path d="M20.8 5.8a5.1 5.1 0 0 0-7.2 0L12 7.4l-1.6-1.6a5.1 5.1 0 0 0-7.2 7.2l1.6 1.6L12 21l7.2-6.4 1.6-1.6a5.1 5.1 0 0 0 0-7.2Z" />
      </svg>
    )
  }

  return (
    <svg {...commonProps}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21a7.5 7.5 0 0 1 15 0H4.5Z" />
    </svg>
  )
}

type Props = {
  title: string
  description: string
  badgeText?: string
  questionLabel: string
  backLabel: string
  hint: string
  questionNumber: number
  totalQuestions: number
  question: string
  options: QuizOption[]
  onBack: () => void
  onSelect: (language: string) => void
  assessmentTitle?: string
  assessmentItems?: AssessmentItem[]
}

export default function QuizIntroQuestionView({
  title,
  description,
  badgeText,
  questionLabel,
  backLabel,
  hint,
  questionNumber,
  totalQuestions,
  question,
  options,
  onBack,
  onSelect,
  assessmentTitle,
  assessmentItems,
}: Props) {
  return (
    <div className="quiz-intro-screen">
      <div className="quiz-intro-overview max-w-5xl mx-auto px-4">
        <section className="quiz-intro-card" aria-labelledby="quiz-intro-title">
          <div className="quiz-intro-art" aria-hidden="true">
            <Image
              src="/love_quiz_hero_bg_r3.png"
              alt=""
              width={756}
              height={1024}
              className="quiz-intro-art-image"
              priority
            />
          </div>

          <div className="quiz-intro-content">
            <div className="quiz-intro-copy">
              {badgeText && (
                <p className="quiz-intro-badge">
                  <span aria-hidden="true">♥</span>
                  {badgeText}
                </p>
              )}
              <h1 id="quiz-intro-title" className="quiz-intro-title">{title}</h1>
              <p className="quiz-intro-description">{description}</p>
            </div>

            {assessmentTitle && assessmentItems && (
              <div className="quiz-assessment" aria-labelledby="quiz-assessment-title">
                <h2 id="quiz-assessment-title" className="quiz-assessment-title">
                  {assessmentTitle}
                </h2>
                <div className="quiz-assessment-grid">
                  {assessmentItems.map((item) => (
                    <div key={item.label} className="quiz-assessment-item">
                      {item.icon && (
                        <span className="quiz-assessment-mark">
                          <AssessmentIcon name={item.icon} />
                        </span>
                      )}
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      <QuizQuestionView
        currentQuestion={questionNumber - 1}
        totalQuestions={totalQuestions}
        questionLabel={questionLabel}
        backLabel={backLabel}
        hint={hint}
        question={question}
        options={options}
        onBack={onBack}
        onSelect={onSelect}
        embedded
      />
    </div>
  )
}
