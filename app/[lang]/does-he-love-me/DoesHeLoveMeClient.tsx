'use client'

import { useEffect, useState } from 'react'
import type { Locale } from '@/i18n/config'
import type { LoveMeQuestion } from '@/lib/loveMeQuizData'
import {
  isValidLoveMeAnswers,
  loveMeAnswersStorageKey,
  type LoveMeAnswer,
} from '@/lib/loveMeReport'
import QuizIntroQuestionView from '@/components/QuizIntroQuestionView'
import QuizQuestionView from '@/components/QuizQuestionView'
import LoveMeResultsView from '@/components/LoveMeResultsView'

type Props = {
  lang: Locale
  questions: LoveMeQuestion[]
}

const ui = {
  en: { back: 'Back', hint: 'Answer based on consistent patterns you have observed — not isolated moments.', title: 'Does He/She Love Me?', badge: 'Understand the Signals of Love in Your Relationship', description: 'Evaluate the depth and health of love in your relationship. This assessment analyzes key behaviors that indicate genuine, consistent love.', assessment: 'This assessment evaluates', items: ['Emotional support & empathy', 'Respect & trust', 'Affection & prioritization', 'Communication & conflict resolution', 'Commitment & future planning'] },
  de: { back: 'Zurück', hint: 'Antworte nach durchgehenden Mustern, nicht nach einzelnen Momenten.', title: 'Liebt er/sie mich?', badge: 'Verstehe die Liebessignale in deiner Beziehung', description: 'Bewerte die Tiefe und Gesundheit der Liebe in deiner Beziehung. Diese Auswertung analysiert Schlüsselverhaltensweisen echter, beständiger Liebe.', assessment: 'Diese Auswertung untersucht', items: ['Emotionale Unterstützung & Empathie', 'Respekt & Vertrauen', 'Zuneigung & Priorität', 'Kommunikation & Konfliktlösung', 'Bindung & Zukunftsplanung'] },
  fr: { back: 'Retour', hint: 'Répondez selon des schémas réguliers, pas des moments isolés.', title: 'M’aime-t-il / elle ?', badge: 'Comprenez les signaux d’amour dans votre relation', description: 'Évaluez la profondeur et la santé de l’amour dans votre relation. Cette évaluation analyse les comportements clés d’un amour sincère et constant.', assessment: 'Cette évaluation analyse', items: ['Soutien émotionnel et empathie', 'Respect et confiance', 'Affection et priorité', 'Communication et gestion des conflits', 'Engagement et projets d’avenir'] },
  es: { back: 'Volver', hint: 'Responde según patrones constantes, no momentos aislados.', title: '¿Me ama?', badge: 'Entiende las señales de amor en tu relación', description: 'Evalúa la profundidad y salud del amor en tu relación. Esta evaluación analiza conductas clave de un amor genuino y constante.', assessment: 'Esta evaluación analiza', items: ['Apoyo emocional y empatía', 'Respeto y confianza', 'Afecto y prioridad', 'Comunicación y resolución de conflictos', 'Compromiso y planes de futuro'] },
  ru: { back: 'Назад', hint: 'Отвечайте, опираясь на устойчивые паттерны, а не отдельные моменты.', title: 'Любит ли он/она меня?', badge: 'Поймите сигналы любви в ваших отношениях', description: 'Оцените глубину и здоровье любви в ваших отношениях. Тест анализирует ключевые модели поведения, указывающие на искреннюю, постоянную любовь.', assessment: 'Тест оценивает', items: ['Эмоциональная поддержка и эмпатия', 'Уважение и доверие', 'Нежность и приоритет', 'Общение и разрешение конфликтов', 'Обязательства и планы на будущее'] },
} satisfies Record<Locale, { back: string; hint: string; title: string; badge: string; description: string; assessment: string; items: string[] }>

const assessmentIcons = ['heart', 'message', 'profile', 'clock', 'gift'] as const

export default function DoesHeLoveMeClient({ lang, questions }: Props) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<LoveMeAnswer[]>([])
  const [completedAnswers, setCompletedAnswers] = useState<LoveMeAnswer[] | null>(null)
  const [completedAt, setCompletedAt] = useState<string | null>(null)
  const t = ui[lang]
  const buildPath = (path: string) => lang === 'en' ? path : `/${lang}${path}`

  useEffect(() => {
    try {
      const saved = localStorage.getItem(loveMeAnswersStorageKey(lang))
      const savedCompletedAt = localStorage.getItem(`loveMeQuizTestDate_${lang}`)
      if (!saved || !savedCompletedAt) return
      const parsed = JSON.parse(saved) as unknown
      if (isValidLoveMeAnswers(parsed, questions.length)) {
        setCompletedAnswers(parsed)
        setCompletedAt(savedCompletedAt)
      }
    } catch {
      localStorage.removeItem(loveMeAnswersStorageKey(lang))
    }
  }, [lang, questions.length])

  const handleAnswer = (scoreValue: string, optionIndex: number) => {
    const question = questions[currentQuestion]
    const nextAnswers = [...answers, {
      questionId: question.id,
      optionIndex,
      score: Number(scoreValue),
      answer: question.options[optionIndex].text,
    }]
    setAnswers(nextAnswers)

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((question) => question + 1)
      return
    }

    const completionTime = new Date().toISOString()
    setCompletedAnswers(nextAnswers)
    setCompletedAt(completionTime)
    localStorage.setItem(loveMeAnswersStorageKey(lang), JSON.stringify(nextAnswers))
    localStorage.setItem(`loveMeQuizTestDate_${lang}`, completionTime)
    window.scrollTo(0, 0)
  }

  const resetQuiz = () => {
    setCurrentQuestion(0)
    setAnswers([])
    setCompletedAnswers(null)
    setCompletedAt(null)
    localStorage.removeItem(loveMeAnswersStorageKey(lang))
    localStorage.removeItem(`loveMeQuizTestDate_${lang}`)
    window.scrollTo(0, 0)
  }

  if (completedAnswers && completedAt) {
    return <LoveMeResultsView locale={lang} answers={completedAnswers} completedAt={completedAt} onRetake={resetQuiz} />
  }

  const questionOptions = questions[currentQuestion].options.map((option) => ({
    text: option.text,
    language: String(option.score),
  }))

  if (currentQuestion === 0) {
    return (
      <QuizIntroQuestionView
        title={t.title}
        badgeText={t.badge}
        description={t.description}
        assessmentTitle={t.assessment}
        assessmentItems={t.items.map((label, index) => ({ icon: assessmentIcons[index], label }))}
        backLabel={t.back}
        hint={t.hint}
        questionNumber={1}
        totalQuestions={questions.length}
        question={questions[0].text}
        options={questionOptions}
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
      options={questionOptions}
      onSelect={handleAnswer}
      onBack={() => {
        setCurrentQuestion((question) => question - 1)
        setAnswers((currentAnswers) => currentAnswers.slice(0, -1))
      }}
    />
  )
}
