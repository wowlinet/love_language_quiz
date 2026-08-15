import AmIInLoveClient from '@/app/[lang]/am-i-in-love/AmIInLoveClient'
import { loveQuestions } from '@/lib/loveQuizData'

export default function AmIInLovePage() {
  return <AmIInLoveClient lang="en" questions={loveQuestions} />
}
