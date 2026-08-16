import DoesHeLoveMeClient from '@/app/[lang]/does-he-love-me/DoesHeLoveMeClient'
import { loveMeQuestions } from '@/lib/loveMeQuizData'

export default function DoesHeLoveMePage() {
  return <DoesHeLoveMeClient lang="en" questions={loveMeQuestions} />
}
