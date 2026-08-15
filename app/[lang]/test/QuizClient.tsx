'use client'

import { useState } from 'react'
import type { Locale } from '@/i18n/config'
import type { LoveLanguageAnswer, LoveLanguageScore } from '@/lib/loveLanguageReport'
import QuizQuestionView from '@/components/QuizQuestionView'
import QuizIntroQuestionView from '@/components/QuizIntroQuestionView'
import LoveLanguageResultsView from '@/components/LoveLanguageResultsView'

interface Question {
  id: number
  text: string
  options: Array<{ text: string; language: string }>
}

interface LoveLanguageDescription {
  title: string
  description: string
  tips: string[]
}

type Props = {
  lang: Locale
  questions: Question[]
  descriptions: Record<string, LoveLanguageDescription>
}

const ui = {
  en: {
    back: 'Back',
    hint: 'Choose the option that feels most true — even if more than one feels like you.',
    title: 'Love Language Quiz',
    badge: 'Discover What Makes Your Heart Feel Loved',
    description: 'Discover how you express and receive love. Understanding your love language can transform your relationships and help you connect more deeply with those you care about.',
    assessment: 'This assessment evaluates',
    unique: 'Your unique preferences',
  },
  de: {
    back: 'Zurück',
    hint: 'Wähle die Antwort, die sich am ehesten richtig anfühlt — auch wenn mehrere zu dir passen.',
    title: 'Liebessprachen-Quiz',
    badge: 'Entdecke, wodurch du dich geliebt fühlst',
    description: 'Entdecke, wie du Liebe ausdrückst und empfängst. Das Verständnis deiner Liebessprache kann deine Beziehungen transformieren.',
    assessment: 'Diese Auswertung untersucht',
    unique: 'Deine persönlichen Vorlieben',
  },
  fr: {
    back: 'Retour',
    hint: 'Choisissez la réponse qui vous ressemble le plus — même si plusieurs vous correspondent.',
    title: 'Quiz Langages d’Amour',
    badge: 'Découvrez ce qui vous fait sentir aimé·e',
    description: 'Découvrez comment vous exprimez et recevez l’amour. Comprendre votre langage d’amour peut transformer vos relations.',
    assessment: 'Cette évaluation explore',
    unique: 'Vos préférences personnelles',
  },
  es: {
    back: 'Volver',
    hint: 'Elige la opción que sientas más verdadera, aunque varias encajen contigo.',
    title: 'Test de Lenguajes del Amor',
    badge: 'Descubre qué te hace sentir querido/a',
    description: 'Descubre cómo expresas y recibes amor. Comprender tu lenguaje del amor puede transformar tus relaciones.',
    assessment: 'Esta evaluación analiza',
    unique: 'Tus preferencias personales',
  },
  ru: {
    back: 'Назад',
    hint: 'Выберите самый близкий вам вариант — даже если подходят сразу несколько.',
    title: 'Тест языков любви',
    badge: 'Узнайте, что помогает вам чувствовать любовь',
    description: 'Узнайте, как вы выражаете и получаете любовь. Понимание вашего языка любви может изменить ваши отношения.',
    assessment: 'Тест оценивает',
    unique: 'Ваши индивидуальные предпочтения',
  },
} satisfies Record<Locale, Record<string, string>>

const assessmentIcons = ['message', 'clock', 'gift', 'service', 'heart'] as const

export default function LoveLanguageQuizClient({ lang, questions, descriptions }: Props) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<LoveLanguageAnswer[]>([])
  const [results, setResults] = useState<LoveLanguageScore[] | null>(null)
  const [completedAt, setCompletedAt] = useState<string | null>(null)
  const t = ui[lang]
  const buildPath = (path: string) => lang === 'en' ? path : `/${lang}${path}`

  const calculateResults = (finalAnswers: LoveLanguageAnswer[]) => {
    const languageOrder = Array.from(new Set(questions.flatMap((question) => question.options.map((option) => option.language))))
    const scores = Object.fromEntries(languageOrder.map((language) => [language, 0])) as Record<string, number>

    finalAnswers.forEach((answer) => {
      scores[answer.language] = (scores[answer.language] || 0) + 1
    })

    const sortedResults = languageOrder
      .map((language) => ({ language, score: scores[language] }))
      .sort((a, b) => b.score - a.score)

    const completionTime = new Date().toISOString()
    setResults(sortedResults)
    setCompletedAt(completionTime)
    localStorage.setItem(`loveLanguageResults_${lang}`, JSON.stringify(sortedResults))
    localStorage.setItem(`loveLanguageTestDate_${lang}`, completionTime)
    window.scrollTo(0, 0)
  }

  const handleAnswer = (language: string, optionIndex: number) => {
    const question = questions[currentQuestion]
    const nextAnswers = [...answers, {
      questionId: question.id,
      optionIndex,
      language,
      answer: question.options[optionIndex].text,
    }]
    setAnswers(nextAnswers)

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((question) => question + 1)
    } else {
      calculateResults(nextAnswers)
    }
  }

  const resetQuiz = () => {
    setCurrentQuestion(0)
    setAnswers([])
    setResults(null)
    setCompletedAt(null)
    window.scrollTo(0, 0)
  }

  if (results && completedAt) {
    return (
      <LoveLanguageResultsView
        locale={lang}
        results={results}
        answers={answers}
        completedAt={completedAt}
        questionCount={questions.length}
        descriptions={descriptions}
        onRetake={resetQuiz}
      />
    )
  }

  if (currentQuestion === 0) {
    const descriptionItems = Object.values(descriptions).slice(0, 5)
    const assessmentItems = descriptionItems.map((description, index) => ({
      icon: assessmentIcons[index],
      label: description.title,
    }))

    return (
      <QuizIntroQuestionView
        title={t.title}
        badgeText={t.badge}
        description={t.description}
        assessmentTitle={t.assessment}
        assessmentItems={[...assessmentItems, { icon: 'profile', label: t.unique }]}
        backLabel={t.back}
        hint={t.hint}
        questionNumber={1}
        totalQuestions={questions.length}
        question={questions[0].text}
        options={questions[0].options}
        onSelect={handleAnswer}
        onBack={() => window.location.assign(buildPath('/'))}
      />
    )
  }

  return (
    <QuizQuestionView
      currentQuestion={currentQuestion}
      totalQuestions={questions.length}
      backLabel={t.back}
      hint={t.hint}
      question={questions[currentQuestion].text}
      options={questions[currentQuestion].options}
      onSelect={handleAnswer}
      onBack={() => {
        setCurrentQuestion((question) => question - 1)
        setAnswers((currentAnswers) => currentAnswers.slice(0, -1))
      }}
    />
  )
}
