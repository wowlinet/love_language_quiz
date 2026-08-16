import CrushQuizClient from '@/app/[lang]/crush-quiz/CrushQuizClient'
import { crushQuestions, crushQuizResults } from '@/lib/crushQuizData'

export default function CrushQuizPage() {
  return (
    <CrushQuizClient
      lang="en"
      questions={crushQuestions}
      results={crushQuizResults}
    />
  )
}
