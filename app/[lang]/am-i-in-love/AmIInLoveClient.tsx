'use client'

import { useEffect, useState } from 'react'
import type { Locale } from '@/i18n/config'
import type { LoveQuestion } from '@/lib/loveQuizData'
import {
  amIInLoveAnswersStorageKey,
  isValidAmIInLoveAnswers,
  type AmIInLoveAnswer,
} from '@/lib/amIInLoveReport'
import QuizIntroQuestionView from '@/components/QuizIntroQuestionView'
import QuizQuestionView from '@/components/QuizQuestionView'
import AmIInLoveResultsView from '@/components/AmIInLoveResultsView'

type Props = {
  lang: Locale
  questions: LoveQuestion[]
}

const ui = {
  en: { back: 'Back', hint: 'Choose the answer that feels most true for you right now.', title: 'Am I in Love?', badge: 'Understand What Your Feelings May Be Telling You', description: 'Explore the emotional patterns behind attraction, care, longing and security. Answer honestly based on how you feel today.', assessment: 'This assessment explores', emotional: 'Emotional Connection', longing: 'Attachment & Longing', care: 'Acceptance & Care', future: 'Future Orientation', security: 'Emotional Security' },
  de: { back: 'Zurück', hint: 'Wähle die Antwort, die sich für dich gerade am ehesten richtig anfühlt.', title: 'Bin ich verliebt?', badge: 'Verstehe, was dir deine Gefühle sagen könnten', description: 'Erkunde die emotionalen Muster hinter Anziehung, Fürsorge, Sehnsucht und Sicherheit. Antworte so ehrlich, wie du dich heute fühlst.', assessment: 'Diese Auswertung untersucht', emotional: 'Emotionale Verbindung', longing: 'Bindung & Sehnsucht', care: 'Akzeptanz & Fürsorge', future: 'Zukunftsorientierung', security: 'Emotionale Sicherheit' },
  fr: { back: 'Retour', hint: 'Choisissez la réponse qui correspond le mieux à ce que vous ressentez aujourd’hui.', title: 'Suis-je amoureux·se ?', badge: 'Comprenez ce que vos sentiments peuvent vous révéler', description: 'Explorez les schémas derrière l’attirance, l’attention, le manque et la sécurité. Répondez selon ce que vous ressentez aujourd’hui.', assessment: 'Cette évaluation explore', emotional: 'Connexion émotionnelle', longing: 'Attachement & manque', care: 'Acceptation & attention', future: 'Projection dans l’avenir', security: 'Sécurité émotionnelle' },
  es: { back: 'Volver', hint: 'Elige la respuesta que mejor refleje cómo te sientes ahora.', title: '¿Estoy enamorado/a?', badge: 'Comprende lo que pueden estar diciéndote tus sentimientos', description: 'Explora los patrones emocionales detrás de la atracción, el cuidado, la añoranza y la seguridad. Responde según cómo te sientes hoy.', assessment: 'Esta evaluación explora', emotional: 'Conexión emocional', longing: 'Apego y añoranza', care: 'Aceptación y cuidado', future: 'Orientación al futuro', security: 'Seguridad emocional' },
  ru: { back: 'Назад', hint: 'Выберите ответ, который точнее всего отражает ваши чувства сейчас.', title: 'Я влюблён/влюблена?', badge: 'Разберитесь, о чём могут говорить ваши чувства', description: 'Исследуйте эмоциональные паттерны влечения, заботы, тоски и безопасности. Отвечайте честно, исходя из сегодняшних чувств.', assessment: 'Тест исследует', emotional: 'Эмоциональная связь', longing: 'Привязанность и тоска', care: 'Принятие и забота', future: 'Ориентация на будущее', security: 'Эмоциональная безопасность' },
} satisfies Record<Locale, Record<string, string>>

export default function AmIInLoveClient({ lang, questions }: Props) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<AmIInLoveAnswer[]>([])
  const [completedAnswers, setCompletedAnswers] = useState<AmIInLoveAnswer[] | null>(null)
  const [completedAt, setCompletedAt] = useState<string | null>(null)
  const t = ui[lang]
  const buildPath = (path: string) => lang === 'en' ? path : `/${lang}${path}`

  useEffect(() => {
    try {
      const saved = localStorage.getItem(amIInLoveAnswersStorageKey(lang))
      const savedCompletedAt = localStorage.getItem(`amIInLoveTestDate_${lang}`)
      if (!saved || !savedCompletedAt) return
      const parsed = JSON.parse(saved) as unknown
      if (isValidAmIInLoveAnswers(parsed, questions.length)) {
        setCompletedAnswers(parsed)
        setCompletedAt(savedCompletedAt)
      }
    } catch {
      localStorage.removeItem(amIInLoveAnswersStorageKey(lang))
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
    localStorage.setItem(amIInLoveAnswersStorageKey(lang), JSON.stringify(nextAnswers))
    localStorage.setItem(`amIInLoveTestDate_${lang}`, completionTime)
    window.scrollTo(0, 0)
  }

  const resetQuiz = () => {
    setCurrentQuestion(0)
    setAnswers([])
    setCompletedAnswers(null)
    setCompletedAt(null)
    localStorage.removeItem(amIInLoveAnswersStorageKey(lang))
    localStorage.removeItem(`amIInLoveTestDate_${lang}`)
    window.scrollTo(0, 0)
  }

  if (completedAnswers && completedAt) {
    return <AmIInLoveResultsView locale={lang} answers={completedAnswers} completedAt={completedAt} onRetake={resetQuiz} />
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
        assessmentItems={[
          { icon: 'heart', label: t.emotional },
          { icon: 'clock', label: t.longing },
          { icon: 'service', label: t.care },
          { icon: 'profile', label: t.future },
          { icon: 'message', label: t.security },
        ]}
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
