'use client'

import { useEffect, useRef, useState } from 'react'

type QuizOption = {
  text: string
  language: string
}

type Props = {
  currentQuestion: number
  totalQuestions: number
  questionLabel: string
  backLabel: string
  hint: string
  question: string
  options: QuizOption[]
  onBack: () => void
  onSelect: (language: string) => void
  embedded?: boolean
}

export default function QuizQuestionView({
  currentQuestion,
  totalQuestions,
  questionLabel,
  backLabel,
  hint,
  question,
  options,
  onBack,
  onSelect,
  embedded = false,
}: Props) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const progress = ((currentQuestion + 1) / totalQuestions) * 100
  const QuestionHeading = embedded ? 'h2' : 'h1'

  useEffect(() => {
    setSelectedOption(null)
    window.scrollTo(0, 0)
  }, [currentQuestion])

  useEffect(() => {
    return () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current)
    }
  }, [])

  const selectOption = (index: number, language: string) => {
    if (selectedOption !== null) return

    setSelectedOption(index)
    advanceTimer.current = setTimeout(() => onSelect(language), 240)
  }

  return (
    <div className={`quiz-answer-screen${embedded ? ' quiz-answer-screen--embedded' : ''}`}>
      <div className="quiz-answer-shell max-w-4xl mx-auto px-4">
        <header className="quiz-answer-header">
          <div className="quiz-answer-nav">
            <button type="button" className="quiz-back-button" onClick={onBack}>
              <span className="quiz-back-arrow" aria-hidden="true">←</span>
              <span>{backLabel}</span>
            </button>

            <div className="quiz-question-count" aria-label={`${currentQuestion + 1} / ${totalQuestions}`}>
              <span className="quiz-count-heart" aria-hidden="true">♥</span>
              <span className="quiz-count-current">{currentQuestion + 1}</span>
              <span className="quiz-count-divider">/</span>
              <span className="quiz-count-total">{totalQuestions}</span>
            </div>
          </div>

          <div
            className="quiz-progress-track"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={totalQuestions}
            aria-valuenow={currentQuestion + 1}
          >
            <div className="quiz-progress-value" style={{ width: `${progress}%` }} />
          </div>
        </header>

        <main className="quiz-question-content">
          <p className="quiz-question-eyebrow">
            {questionLabel} {currentQuestion + 1}
          </p>
          <QuestionHeading className="quiz-question-title">{question}</QuestionHeading>

          <div className={`quiz-option-list${options.length > 3 ? ' quiz-option-list--compact' : ''}`}>
            {options.map((option, index) => {
              const isSelected = selectedOption === index

              return (
                <button
                  key={`${option.language}-${index}`}
                  type="button"
                  className={`quiz-option${isSelected ? ' quiz-option--selected' : ''}`}
                  onClick={() => selectOption(index, option.language)}
                  aria-pressed={isSelected}
                  disabled={selectedOption !== null}
                >
                  <span className="quiz-option-radio" aria-hidden="true">
                    <span className="quiz-option-radio-dot" />
                  </span>
                  <span className="quiz-option-text">{option.text}</span>
                </button>
              )
            })}
          </div>

          <p className="quiz-question-hint">{hint}</p>
        </main>
      </div>
    </div>
  )
}
