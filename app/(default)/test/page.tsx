import LoveLanguageQuizClient from '@/app/[lang]/test/QuizClient'
import { loveLanguageDescriptions, questions } from '@/lib/quizData'

export default function TestPage() {
  return (
    <LoveLanguageQuizClient
      lang="en"
      questions={questions}
      descriptions={loveLanguageDescriptions}
    />
  )
}
