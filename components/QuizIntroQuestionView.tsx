'use client'

import QuizQuestionView from '@/components/QuizQuestionView'

type QuizOption = {
  text: string
  language: string
}

type AssessmentItem = {
  label: string
}

type Props = {
  title: string
  description: string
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
      <div className="quiz-intro-overview max-w-4xl mx-auto px-4">
        <section className="quiz-intro-card" aria-labelledby="quiz-intro-title">
          <div className="quiz-intro-copy">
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
                    {item.label}
                  </div>
                ))}
              </div>
            </div>
          )}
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
