'use client'

import { useEffect, useState } from 'react'
import type { Locale } from '@/i18n/config'
import type { CrushQuestion, CrushQuizResult } from '@/lib/crushQuizData'
import {
  crushAnswersStorageKey,
  isValidCrushAnswers,
  type CrushAnswer,
} from '@/lib/crushReport'
import QuizIntroQuestionView from '@/components/QuizIntroQuestionView'
import QuizQuestionView from '@/components/QuizQuestionView'
import CrushResultsView from '@/components/CrushResultsView'

interface CrushQuizClientProps {
  lang: Locale
  questions: CrushQuestion[]
  results: Record<string, CrushQuizResult>
}

const ui = {
  en: { back: 'Back', hint: 'Choose the answer that matches what you have actually observed.', title: 'Does My Crush Like Me?', badge: 'Decode the Signals They May Be Sending', description: 'Wondering if your crush feels the same way? Answer honestly based on what you have actually observed — communication, attention, effort and body language.', assessment: 'This assessment evaluates', attention: 'Attention & memory', communication: 'Communication patterns', initiative: 'Effort and initiative', emotional: 'Emotional engagement', flirting: 'Flirting signals', consistency: 'Consistency over time' },
  de: { back: 'Zurück', hint: 'Wähle die Antwort, die dem entspricht, was du tatsächlich beobachtet hast.', title: 'Mag mein Schwarm mich?', badge: 'Entschlüssele die möglichen Signale', description: 'Fragst du dich, ob dein Schwarm genauso fühlt? Antworte ehrlich basierend auf dem, was du beobachtet hast – Kommunikation, Aufmerksamkeit, Einsatz und Körpersprache.', assessment: 'Diese Bewertung untersucht', attention: 'Aufmerksamkeit & Gedächtnis', communication: 'Kommunikationsmuster', initiative: 'Einsatz und Initiative', emotional: 'Emotionales Engagement', flirting: 'Flirtsignale', consistency: 'Beständigkeit über Zeit' },
  fr: { back: 'Retour', hint: 'Choisissez la réponse qui correspond à ce que vous avez réellement observé.', title: 'Mon crush m’aime-t-il/elle ?', badge: 'Décodez les signaux possibles', description: 'Vous demandez si votre crush ressent la même chose ? Répondez honnêtement selon vos observations réelles — communication, attention, efforts et langage corporel.', assessment: 'Cette évaluation examine', attention: 'Attention et mémoire', communication: 'Modes de communication', initiative: 'Efforts et initiative', emotional: 'Engagement émotionnel', flirting: 'Signaux de flirt', consistency: 'Régularité dans le temps' },
  es: { back: 'Volver', hint: 'Elige la respuesta que coincida con lo que realmente has observado.', title: '¿Le gusto a mi crush?', badge: 'Descifra las señales que puede estar enviando', description: '¿Te preguntas si tu crush siente lo mismo? Responde con honestidad según lo que has observado: comunicación, atención, esfuerzo y lenguaje corporal.', assessment: 'Esta evaluación examina', attention: 'Atención y memoria', communication: 'Patrones de comunicación', initiative: 'Esfuerzo e iniciativa', emotional: 'Compromiso emocional', flirting: 'Señales de coqueteo', consistency: 'Constancia en el tiempo' },
  ru: { back: 'Назад', hint: 'Выберите ответ, соответствующий тому, что вы действительно наблюдали.', title: 'Нравлюсь ли я своему объекту симпатии?', badge: 'Расшифруйте возможные сигналы', description: 'Интересно, испытывает ли ваш объект симпатии то же самое? Отвечайте честно, опираясь на наблюдения: общение, внимание, усилия и язык тела.', assessment: 'Тест исследует', attention: 'Внимание и память', communication: 'Модели общения', initiative: 'Усилия и инициатива', emotional: 'Эмоциональная вовлечённость', flirting: 'Сигналы флирта', consistency: 'Постоянство со временем' },
} satisfies Record<Locale, Record<string, string>>

export default function CrushQuizClient({
  lang,
  questions,
  results
}: CrushQuizClientProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<CrushAnswer[]>([])
  const [completedAnswers, setCompletedAnswers] = useState<CrushAnswer[] | null>(null)
  const [completedAt, setCompletedAt] = useState<string | null>(null)
  const t = ui[lang]
  const buildPath = (path: string) => lang === 'en' ? path : `/${lang}${path}`

  useEffect(() => {
    try {
      const saved = localStorage.getItem(crushAnswersStorageKey(lang))
      const savedCompletedAt = localStorage.getItem(`crushQuizTestDate_${lang}`)
      if (!saved || !savedCompletedAt) return
      const parsed = JSON.parse(saved) as unknown
      if (isValidCrushAnswers(parsed, questions.length)) {
        setCompletedAnswers(parsed)
        setCompletedAt(savedCompletedAt)
      }
    } catch {
      localStorage.removeItem(crushAnswersStorageKey(lang))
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
    localStorage.setItem(crushAnswersStorageKey(lang), JSON.stringify(nextAnswers))
    localStorage.setItem(`crushQuizTestDate_${lang}`, completionTime)
    window.scrollTo(0, 0)
  }

  const resetQuiz = () => {
    setCurrentQuestion(0)
    setAnswers([])
    setCompletedAnswers(null)
    setCompletedAt(null)
    localStorage.removeItem(crushAnswersStorageKey(lang))
    localStorage.removeItem(`crushQuizTestDate_${lang}`)
    window.scrollTo(0, 0)
  }

  if (completedAnswers && completedAt) {
    return <CrushResultsView locale={lang} answers={completedAnswers} completedAt={completedAt} results={results} onRetake={resetQuiz} />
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
          { icon: 'heart', label: t.attention },
          { icon: 'message', label: t.communication },
          { icon: 'service', label: t.initiative },
          { icon: 'profile', label: t.emotional },
          { icon: 'gift', label: t.flirting },
          { icon: 'clock', label: t.consistency },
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
