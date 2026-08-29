'use client'

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Locale } from '@/i18n/config'
import {
  calculateLoveSignalProfile,
  loveMeReportStorageKey,
  loveSignalDimensionKeys,
  type LoveMeAnswer,
  type LoveMeReport,
  type LoveSignalDimensionKey,
} from '@/lib/loveMeReport'
import {
  getNextReportProgress,
  REPORT_PROGRESS_START,
} from '@/lib/loveLanguageReport'

type Props = {
  locale: Locale
  answers: LoveMeAnswer[]
  completedAt: string
  onRetake: () => void
}

const resultLevelTitles: Record<Locale, Record<string, string>> = {
  en: { deeply_loves_you: 'Deep & Consistent Love Signals', truly_loves_you: 'Strong Signs of Love', loves_you_with_issues: 'Growing Feelings With Mixed Signals', uncertain_love: 'Mixed Signals', questionable_love: 'Very Few Signs of Love', not_healthy_love: 'Few Signs — Proceed Thoughtfully' },
  de: { deeply_loves_you: 'Tiefe und beständige Liebessignale', truly_loves_you: 'Starke Anzeichen von Liebe', loves_you_with_issues: 'Wachsende Gefühle mit gemischten Signalen', uncertain_love: 'Gemischte Signale', questionable_love: 'Wenige Anzeichen von Liebe', not_healthy_love: 'Wenige Signale – mit Bedacht vorgehen' },
  fr: { deeply_loves_you: 'Signaux d’amour profonds et constants', truly_loves_you: 'Forts signes d’amour', loves_you_with_issues: 'Sentiments naissants, signaux mitigés', uncertain_love: 'Signaux mitigés', questionable_love: 'Très peu de signes d’amour', not_healthy_love: 'Peu de signaux — avancez prudemment' },
  es: { deeply_loves_you: 'Señales de amor profundas y constantes', truly_loves_you: 'Señales claras de amor', loves_you_with_issues: 'Sentimientos crecientes con señales mixtas', uncertain_love: 'Señales mixtas', questionable_love: 'Muy pocas señales de amor', not_healthy_love: 'Pocas señales: avanza con cautela' },
  ru: { deeply_loves_you: 'Глубокие и устойчивые сигналы любви', truly_loves_you: 'Сильные признаки любви', loves_you_with_issues: 'Растущие чувства со смешанными сигналами', uncertain_love: 'Смешанные сигналы', questionable_love: 'Очень мало признаков любви', not_healthy_love: 'Мало сигналов — действуйте осторожно' },
}

const dimensionCopy: Record<Locale, Record<LoveSignalDimensionKey, { label: string; blurb: string }>> = {
  en: {
    emotionalConnection: { label: 'Emotional Connection', blurb: 'They appear emotionally engaged and responsive to your feelings.' },
    consistency: { label: 'Consistency', blurb: 'Their care seems stable rather than hot and cold.' },
    effortInvestment: { label: 'Effort & Investment', blurb: 'They appear willing to invest time and energy in the relationship.' },
    trustOpenness: { label: 'Trust & Openness', blurb: 'They seem willing to be open and honest with you.' },
    commitmentSignals: { label: 'Commitment Signals', blurb: 'Some signs of commitment may be present, but the pattern may not be fully consistent yet.' },
    careSupport: { label: 'Care & Support', blurb: 'They seem to show up when you need them.' },
  },
  de: {
    emotionalConnection: { label: 'Emotionale Verbindung', blurb: 'Sie wirken emotional präsent und reagieren auf deine Gefühle.' },
    consistency: { label: 'Beständigkeit', blurb: 'Ihre Zuwendung wirkt stabil statt heiß und kalt.' },
    effortInvestment: { label: 'Einsatz & Investition', blurb: 'Sie scheinen bereit, Zeit und Energie in die Beziehung zu investieren.' },
    trustOpenness: { label: 'Vertrauen & Offenheit', blurb: 'Sie wirken bereit, ehrlich und offen zu dir zu sein.' },
    commitmentSignals: { label: 'Bindungssignale', blurb: 'Es gibt vielleicht Bindungssignale, doch das Muster ist noch nicht ganz konsistent.' },
    careSupport: { label: 'Fürsorge & Unterstützung', blurb: 'Sie scheinen für dich da zu sein, wenn du sie brauchst.' },
  },
  fr: {
    emotionalConnection: { label: 'Connexion émotionnelle', blurb: 'Cette personne semble disponible émotionnellement et à l’écoute.' },
    consistency: { label: 'Régularité', blurb: 'Son attention semble stable plutôt que variable.' },
    effortInvestment: { label: 'Effort & investissement', blurb: 'Elle semble prête à investir temps et énergie dans la relation.' },
    trustOpenness: { label: 'Confiance & ouverture', blurb: 'Elle semble prête à être honnête et ouverte avec vous.' },
    commitmentSignals: { label: 'Signaux d’engagement', blurb: 'Des signaux d’engagement existent peut-être, sans être encore pleinement réguliers.' },
    careSupport: { label: 'Attention & soutien', blurb: 'Elle semble présente quand vous en avez besoin.' },
  },
  es: {
    emotionalConnection: { label: 'Conexión emocional', blurb: 'Parece implicarse emocionalmente y responder a tus sentimientos.' },
    consistency: { label: 'Constancia', blurb: 'Su afecto parece estable y no alterno.' },
    effortInvestment: { label: 'Esfuerzo e inversión', blurb: 'Parece dispuesto/a a invertir tiempo y energía en la relación.' },
    trustOpenness: { label: 'Confianza y apertura', blurb: 'Parece dispuesto/a a ser sincero/a y abierto/a contigo.' },
    commitmentSignals: { label: 'Señales de compromiso', blurb: 'Puede que haya señales de compromiso, aunque el patrón aún no es del todo consistente.' },
    careSupport: { label: 'Cuidado y apoyo', blurb: 'Parece estar ahí cuando lo necesitas.' },
  },
  ru: {
    emotionalConnection: { label: 'Эмоциональная связь', blurb: 'Партнёр кажется эмоционально вовлечённым и отзывчивым к вашим чувствам.' },
    consistency: { label: 'Постоянство', blurb: 'Его забота кажется стабильной, а не «то горячо, то холодно».' },
    effortInvestment: { label: 'Усилия и вклад', blurb: 'Партнёр, судя по ответам, готов вкладывать время и энергию в отношения.' },
    trustOpenness: { label: 'Доверие и открытость', blurb: 'Партнёр кажется готовым быть откровенным с вами.' },
    commitmentSignals: { label: 'Сигналы обязательств', blurb: 'Сигналы обязательств, возможно, есть, но картина ещё не вполне устойчива.' },
    careSupport: { label: 'Забота и поддержка', blurb: 'Партнёр, кажется, рядом, когда он вам нужен.' },
  },
}

const levelLabels: Record<Locale, Record<string, string>> = {
  en: { strong: 'Strong', positive: 'Positive', developing: 'Developing', mixed: 'Mixed', unclear: 'Unclear' },
  de: { strong: 'Stark', positive: 'Positiv', developing: 'Entwickelnd', mixed: 'Gemischt', unclear: 'Unklar' },
  fr: { strong: 'Fort', positive: 'Positif', developing: 'En développement', mixed: 'Mitigé', unclear: 'Incertain' },
  es: { strong: 'Fuerte', positive: 'Positivo', developing: 'En desarrollo', mixed: 'Mixto', unclear: 'Poco claro' },
  ru: { strong: 'Сильный', positive: 'Позитивный', developing: 'Развивается', mixed: 'Смешанный', unclear: 'Неясный' },
}

function getLevelKey(score: number) {
  if (score >= 80) return 'strong'
  if (score >= 65) return 'positive'
  if (score >= 50) return 'developing'
  if (score >= 35) return 'mixed'
  return 'unclear'
}

const copy = {
  en: {
    complete: 'Assessment complete', scoreLabel: 'Your Love Signal Score', note: 'Based on the behavioral signals in your answers — not a claim about their inner feelings.', meaning: 'What Does Your Result Mean?',
    meaningBody: (strong: string, weak: string) => `Your answers suggest several behaviors commonly associated with genuine emotional investment. ${strong} appears especially clear in your answers, while ${weak} leaves more open questions. Real relationships often mix strong signals with uncertain ones — this result reflects that nuance rather than a simple yes or no.`,
    breakdown: 'Your Love Signal Breakdown', breakdownNote: 'Six signals, each scored 0–100 from your answers.',
    strongest: 'Your Strongest Love Signal', strongestBody: (dim: string) => `One of the clearest patterns in your answers is ${dim}. This is where their behavior most consistently reflects care and investment.`,
    questionMark: 'Your Biggest Question Mark', questionMarkBody: (dim: string) => `Your answers show meaningful signals overall, but the patterns around ${dim} are less clear. Is this just a slower pace — or a real gap?`,
    standsOut: '3 Things Your Answers Reveal', deeper: 'You Know the Score. Now Understand the Relationship.', deeperBody: 'Your score tells you what. Your full report explains why — and what to do next.',
    preview: ['Why They Act the Way They Do', 'Your 6 Love Signals — Fully Explained', 'Evidence From Your Answers', 'Green Flags in Your Relationship', 'Mixed Signals Analysis', 'Commitment Readiness', 'What You May Be Missing', 'Your Next Best Move'], included: 'Premium',
    unlock: 'Unlock My Full Love Report', retake: 'Retake assessment', copyLink: 'Copy result link', copied: 'Link copied', method: 'About this result', methodBody: 'This assessment supports self-reflection. It interprets behavior signals from your answers and cannot read another person’s mind or replace professional relationship support.',
    modalTitle: 'Your Personalized Love Analysis', modalIntro: 'Go beyond the score with a full report covering:', emailPrompt: 'Enter your email to generate the in-depth analysis.', action: 'Get My Full Report', privacy: 'Personalized from your answers · Instant access. No spam, one report only.',
    generatingTitle: 'Creating your personal love report', generatingBody: 'This usually takes less than a minute. Please keep this window open.', progress: 'Generating your personalized analysis', readyTitle: 'Your report is ready', readyStatus: 'Generation complete', readyBody: 'Your in-depth love analysis report is ready to read.', view: 'View My Report', errorTitle: "Couldn't generate your report", errorStatus: 'Report unavailable', errorBody: 'Please try again in a moment.', retry: 'Try again', close: 'Close',
  },
  de: {
    complete: 'Auswertung abgeschlossen', scoreLabel: 'Dein Love-Signal-Score', note: 'Basierend auf Verhaltenssignalen deiner Antworten – keine Aussage über deren Innenleben.', meaning: 'Was bedeutet dein Ergebnis?',
    meaningBody: (strong: string, weak: string) => `Deine Antworten zeigen mehrere Verhaltensweisen, die typisch für echte emotionale Investition sind. ${strong} fällt besonders deutlich auf, während ${weak} mehr offene Fragen lässt. Echte Beziehungen vermischen oft starke und unsichere Signale – dieses Ergebnis bildet diese Nuance ab.`,
    breakdown: 'Deine Love-Signal-Analyse', breakdownNote: 'Sechs Signale, jeweils 0–100 aus deinen Antworten bewertet.',
    strongest: 'Dein stärkstes Liebessignal', strongestBody: (dim: string) => `Eines der deutlichsten Muster in deinen Antworten ist ${dim}. Hier spiegelt ihr Verhalten am konsistentesten Fürsorge und Investition wider.`,
    questionMark: 'Dein größtes Fragezeichen', questionMarkBody: (dim: string) => `Insgesamt zeigen deine Antworten bedeutsame Signale, doch die Muster rund um ${dim} sind weniger klar. Ist das nur ein langsameres Tempo – oder eine echte Lücke?`,
    standsOut: '3 Erkenntnisse aus deinen Antworten', deeper: 'Du kennst den Score. Verstehe jetzt die Beziehung.', deeperBody: 'Der Score sagt dir, was passiert. Der Bericht erklärt, warum – und was als Nächstes hilft.',
    preview: ['Warum sie/er so handelt', 'Deine 6 Liebessignale vollständig erklärt', 'Belege aus deinen Antworten', 'Green Flags in deiner Beziehung', 'Analyse gemischter Signale', 'Bindungsbereitschaft', 'Was du übersehen könntest', 'Dein bester nächster Schritt'], included: 'Premium',
    unlock: 'Vollständigen Liebesbericht freischalten', retake: 'Test wiederholen', copyLink: 'Ergebnislink kopieren', copied: 'Link kopiert', method: 'Über dieses Ergebnis', methodBody: 'Diese Auswertung dient der Selbstreflexion. Sie interpretiert Verhaltenssignale und kann weder Gedanken lesen noch professionelle Beratung ersetzen.',
    modalTitle: 'Deine persönliche Liebesanalyse', modalIntro: 'Mehr als der Score – der Bericht umfasst:', emailPrompt: 'Gib deine E-Mail-Adresse ein, um die Analyse zu erstellen.', action: 'Vollständigen Bericht erhalten', privacy: 'Personalisiert aus deinen Antworten · Sofortiger Zugriff. Kein Spam, nur ein Bericht.',
    generatingTitle: 'Dein Liebesbericht wird erstellt', generatingBody: 'Das dauert meist weniger als eine Minute. Bitte halte dieses Fenster geöffnet.', progress: 'Persönliche Analyse wird erstellt', readyTitle: 'Dein Bericht ist fertig', readyStatus: 'Erstellung abgeschlossen', readyBody: 'Dein ausführlicher Liebesanalyse-Bericht ist bereit.', view: 'Bericht ansehen', errorTitle: 'Der Bericht konnte nicht erstellt werden', errorStatus: 'Bericht nicht verfügbar', errorBody: 'Bitte versuche es gleich noch einmal.', retry: 'Erneut versuchen', close: 'Schließen',
  },
  fr: {
    complete: 'Évaluation terminée', scoreLabel: 'Votre score de signal amoureux', note: 'Basé sur les signaux comportementaux de vos réponses — pas une affirmation sur ses sentiments intimes.', meaning: 'Que signifie votre résultat ?',
    meaningBody: (strong: string, weak: string) => `Vos réponses montrent plusieurs comportements souvent associés à un investissement émotionnel réel. ${strong} ressort nettement, tandis que ${weak} laisse davantage de questions. Une vraie relation mélange souvent signaux forts et incertains — ce résultat reflète cette nuance.`,
    breakdown: 'Votre analyse des signaux', breakdownNote: 'Six signaux, notés de 0 à 100 à partir de vos réponses.',
    strongest: 'Votre signal le plus fort', strongestBody: (dim: string) => `L’un des schémas les plus nets de vos réponses est ${dim}. C’est là que son comportement reflète le plus constamment l’attention et l’investissement.`,
    questionMark: 'Votre plus grande zone d’ombre', questionMarkBody: (dim: string) => `Globalement, vos réponses montrent des signaux significatifs, mais les schémas autour de ${dim} restent flous. Simple rythme plus lent — ou véritable écart ?`,
    standsOut: '3 révélations de vos réponses', deeper: 'Vous connaissez le score. Comprenez maintenant la relation.', deeperBody: 'Le score dit ce qui se passe. Le rapport explique pourquoi — et quoi faire ensuite.',
    preview: ['Pourquoi elle/il agit ainsi', 'Vos 6 signaux expliqués en détail', 'Preuves tirées de vos réponses', 'Signaux positifs de votre relation', 'Analyse des signaux mitigés', 'Préparation à l’engagement', 'Ce que vous pourriez oublier', 'Votre meilleure prochaine action'], included: 'Premium',
    unlock: 'Débloquer mon rapport complet', retake: 'Refaire l’évaluation', copyLink: 'Copier le lien', copied: 'Lien copié', method: 'À propos du résultat', methodBody: 'Cette évaluation favorise l’introspection. Elle interprète des signaux comportementaux et ne peut ni lire dans les pensées ni remplacer un accompagnement professionnel.',
    modalTitle: 'Votre analyse amoureuse personnalisée', modalIntro: 'Au-delà du score, un rapport complet sur :', emailPrompt: 'Saisissez votre e-mail pour générer l’analyse approfondie.', action: 'Obtenir mon rapport complet', privacy: 'Personnalisé à partir de vos réponses · Accès immédiat. Aucun spam, un seul rapport.',
    generatingTitle: 'Création de votre rapport', generatingBody: 'Cela prend généralement moins d’une minute. Gardez cette fenêtre ouverte.', progress: 'Génération de votre analyse personnalisée', readyTitle: 'Votre rapport est prêt', readyStatus: 'Génération terminée', readyBody: 'Votre rapport d’analyse amoureuse détaillé est prêt.', view: 'Voir mon rapport', errorTitle: 'Impossible de générer le rapport', errorStatus: 'Rapport indisponible', errorBody: 'Veuillez réessayer dans un instant.', retry: 'Réessayer', close: 'Fermer',
  },
  es: {
    complete: 'Evaluación completada', scoreLabel: 'Tu puntuación de señal amorosa', note: 'Basada en señales de comportamiento de tus respuestas, no en una afirmación sobre su mundo interior.', meaning: '¿Qué significa tu resultado?',
    meaningBody: (strong: string, weak: string) => `Tus respuestas muestran varios comportamientos habitualmente ligados a una inversión emocional genuina. ${strong} destaca especialmente, mientras que ${weak} deja más preguntas abiertas. Las relaciones reales suelen mezclar señales fuertes e inciertas: este resultado refleja ese matiz.`,
    breakdown: 'Tu análisis de señales', breakdownNote: 'Seis señales, puntuadas de 0 a 100 según tus respuestas.',
    strongest: 'Tu señal amorosa más fuerte', strongestBody: (dim: string) => `Uno de los patrones más claros en tus respuestas es ${dim}. Ahí su comportamiento refleja de forma más constante el cuidado y la inversión.`,
    questionMark: 'Tu mayor incógnita', questionMarkBody: (dim: string) => `En conjunto, tus respuestas muestran señales significativas, pero los patrones en torno a ${dim} son menos claros. ¿Es solo un ritmo más lento o una brecha real?`,
    standsOut: '3 revelaciones de tus respuestas', deeper: 'Conoces la puntuación. Ahora entiende la relación.', deeperBody: 'La puntuación dice qué ocurre. El informe explica por qué y qué hacer después.',
    preview: ['Por qué actúa así', 'Tus 6 señales explicadas a fondo', 'Evidencia de tus respuestas', 'Señales positivas de tu relación', 'Análisis de señales mixtas', 'Preparación para el compromiso', 'Lo que podrías estar pasando por alto', 'Tu mejor próximo paso'], included: 'Premium',
    unlock: 'Desbloquear mi informe completo', retake: 'Repetir evaluación', copyLink: 'Copiar enlace', copied: 'Enlace copiado', method: 'Sobre este resultado', methodBody: 'Esta evaluación apoya la autorreflexión. Interpreta señales de comportamiento y no puede leer la mente de nadie ni sustituir el apoyo profesional.',
    modalTitle: 'Tu análisis amoroso personalizado', modalIntro: 'Más allá de la puntuación, un informe completo sobre:', emailPrompt: 'Introduce tu correo para generar el análisis detallado.', action: 'Obtener mi informe completo', privacy: 'Personalizado con tus respuestas · Acceso inmediato. Sin spam, solo un informe.',
    generatingTitle: 'Creando tu informe amoroso', generatingBody: 'Normalmente tarda menos de un minuto. Mantén esta ventana abierta.', progress: 'Generando tu análisis personalizado', readyTitle: 'Tu informe está listo', readyStatus: 'Generación completada', readyBody: 'Tu informe de análisis amoroso detallado está listo.', view: 'Ver mi informe', errorTitle: 'No se pudo generar el informe', errorStatus: 'Informe no disponible', errorBody: 'Inténtalo de nuevo en un momento.', retry: 'Intentar de nuevo', close: 'Cerrar',
  },
  ru: {
    complete: 'Тест завершён', scoreLabel: 'Ваш балл сигналов любви', note: 'Основан на поведенческих сигналах из ваших ответов, а не на утверждениях о чувствах партнёра.', meaning: 'Что означает ваш результат?',
    meaningBody: (strong: string, weak: string) => `Ваши ответы показывают несколько типов поведения, характерных для настоящей эмоциональной вовлечённости. ${strong} выражен особенно ясно, а ${weak} оставляет больше вопросов. Реальные отношения часто сочетают сильные и неопределённые сигналы — результат отражает эту нюансировку.`,
    breakdown: 'Разбор ваших сигналов', breakdownNote: 'Шесть сигналов, каждый оценён от 0 до 100 по вашим ответам.',
    strongest: 'Ваш самый сильный сигнал', strongestBody: (dim: string) => `Один из самых явных паттернов в ваших ответах — ${dim}. Именно здесь поведение партнёра наиболее последовательно отражает заботу и вклад.`,
    questionMark: 'Ваш главный знак вопроса', questionMarkBody: (dim: string) => `В целом ответы показывают значимые сигналы, но паттерны вокруг «${dim}» менее ясны. Это просто более медленный темп — или реальный пробел?`,
    standsOut: '3 вывода из ваших ответов', deeper: 'Вы знаете балл. Теперь поймите отношения.', deeperBody: 'Балл говорит, что происходит. Полный отчёт объясняет, почему — и что делать дальше.',
    preview: ['Почему он/она так себя ведёт', 'Все 6 сигналов с разбором', 'Свидетельства из ваших ответов', 'Позитивные признаки отношений', 'Анализ смешанных сигналов', 'Готовность к обязательствам', 'Что вы можете упускать', 'Ваш лучший следующий шаг'], included: 'Premium',
    unlock: 'Открыть полный отчёт о любви', retake: 'Пройти тест снова', copyLink: 'Скопировать ссылку', copied: 'Ссылка скопирована', method: 'Об этом результате', methodBody: 'Эта оценка помогает саморефлексии. Она интерпретирует поведенческие сигналы и не может читать мысли другого человека или заменить профессиональную поддержку.',
    modalTitle: 'Ваш персональный анализ любви', modalIntro: 'Больше, чем балл — отчёт включает:', emailPrompt: 'Введите e-mail, чтобы создать подробный анализ.', action: 'Получить полный отчёт', privacy: 'Персонально по вашим ответам · Мгновенный доступ. Без спама, только один отчёт.',
    generatingTitle: 'Создаём ваш отчёт о любви', generatingBody: 'Обычно это занимает меньше минуты. Не закрывайте окно.', progress: 'Создаём персональный анализ', readyTitle: 'Отчёт готов', readyStatus: 'Создание завершено', readyBody: 'Ваш подробный отчёт об анализе любви готов.', view: 'Посмотреть отчёт', errorTitle: 'Не удалось создать отчёт', errorStatus: 'Отчёт недоступен', errorBody: 'Попробуйте ещё раз через минуту.', retry: 'Повторить', close: 'Закрыть',
  },
} satisfies Record<Locale, Record<string, unknown>>

export default function LoveMeResultsView({ locale, answers, completedAt, onRetake }: Props) {
  const router = useRouter()
  const t = copy[locale]
  const profile = useMemo(() => calculateLoveSignalProfile(answers), [answers])
  const dimensionLabel = (key: LoveSignalDimensionKey) => dimensionCopy[locale][key].label
  const [modalState, setModalState] = useState<'closed' | 'form' | 'generating' | 'ready' | 'error'>('closed')
  const [email, setEmail] = useState('')
  const [generationProgress, setGenerationProgress] = useState(REPORT_PROGRESS_START)
  const [copied, setCopied] = useState(false)
  const abortController = useRef<AbortController | null>(null)
  const progressTimer = useRef<number | null>(null)
  const readyTimer = useRef<number | null>(null)
  const submissionReceipt = useRef<string | null>(null)
  const buildPath = (path: string) => locale === 'en' ? path : `/${locale}${path}`

  const stopTimers = () => {
    if (progressTimer.current !== null) window.clearInterval(progressTimer.current)
    if (readyTimer.current !== null) window.clearTimeout(readyTimer.current)
    progressTimer.current = null
    readyTimer.current = null
  }

  useEffect(() => () => {
    abortController.current?.abort()
    if (progressTimer.current !== null) window.clearInterval(progressTimer.current)
    if (readyTimer.current !== null) window.clearTimeout(readyTimer.current)
  }, [])

  useEffect(() => {
    if (modalState === 'closed') return
    const previousOverflow = document.body.style.overflow
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      abortController.current?.abort()
      stopTimers()
      setModalState('closed')
    }
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [modalState])

  const closeModal = () => {
    abortController.current?.abort()
    abortController.current = null
    stopTimers()
    setModalState('closed')
  }

  const generateReport = async () => {
    stopTimers()
    setGenerationProgress(REPORT_PROGRESS_START)
    setModalState('generating')
    progressTimer.current = window.setInterval(() => {
      setGenerationProgress((current) => getNextReportProgress(current))
    }, 3000)
    const controller = new AbortController()
    abortController.current = controller

    try {
      const receiptStorageKey = `quiz-submission-receipt:does_he_love_me:${completedAt}`
      const savedReceipt = submissionReceipt.current || sessionStorage.getItem(receiptStorageKey)
      const response = await fetch('/api/love-me-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale, answers, completedAt, submissionReceipt: savedReceipt }),
        signal: controller.signal,
      })
      const payload = await response.json().catch(() => ({})) as {
        report?: LoveMeReport
        submissionReceipt?: string
      }
      if (typeof payload.submissionReceipt === 'string') {
        submissionReceipt.current = payload.submissionReceipt
        sessionStorage.setItem(receiptStorageKey, payload.submissionReceipt)
      }
      if (!response.ok) throw new Error('generation_failed')
      if (!payload.report) throw new Error('invalid_report')
      sessionStorage.setItem(loveMeReportStorageKey(locale), JSON.stringify({ report: payload.report, profile, answers, completedAt }))
      if (progressTimer.current !== null) window.clearInterval(progressTimer.current)
      progressTimer.current = null
      setGenerationProgress(100)
      readyTimer.current = window.setTimeout(() => {
        readyTimer.current = null
        setModalState('ready')
      }, 650)
    } catch (error) {
      if (progressTimer.current !== null) window.clearInterval(progressTimer.current)
      progressTimer.current = null
      if (error instanceof DOMException && error.name === 'AbortError') return
      setModalState('error')
    } finally {
      if (abortController.current === controller) abortController.current = null
    }
  }

  const submitReport = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void generateReport()
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const resultTitle = resultLevelTitles[locale][profile.resultLevel] ?? profile.resultLevel
  const ranked = loveSignalDimensionKeys
    .map((key) => ({ key, score: profile.dimensions[key] }))
    .sort((a, b) => b.score - a.score)
  const strongest = ranked[0]
  const weakest = ranked.at(-1)!
  const second = ranked[1]
  const insightItems = [
    { mark: '✓', title: dimensionCopy[locale][strongest.key].label, body: dimensionCopy[locale][strongest.key].blurb },
    { mark: '✓', title: dimensionCopy[locale][second.key].label, body: dimensionCopy[locale][second.key].blurb },
    { mark: '?', title: dimensionCopy[locale][weakest.key].label, body: levelLabels[locale][getLevelKey(weakest.score)] },
  ]
  const progressText = String(Number(generationProgress.toFixed(1)))

  return (
    <div className="am-love-result-page">
      <main className="am-love-result-shell max-w-5xl mx-auto px-4">
        <section className="am-love-result-hero">
          <div>
            <p className="result-eyebrow">{t.complete}</p>
            <p className="am-love-result-label">{t.scoreLabel}</p>
            <h1>{resultTitle}</h1>
            <p>{t.note}</p>
          </div>
          <div className="am-love-score" aria-label={`${profile.loveSignalScore} / 100`}>
            <strong>{profile.loveSignalScore}</strong><span>/ 100</span><small>{resultTitle}</small>
          </div>
        </section>

        <section className="am-love-section">
          <p className="result-section-number">01</p><h2>{t.meaning}</h2><p className="am-love-section-intro">{t.meaningBody(dimensionLabel(strongest.key), dimensionLabel(weakest.key))}</p>
        </section>

        <section className="am-love-section">
          <p className="result-section-number">02</p><h2>{t.breakdown}</h2><p className="am-love-section-intro">{t.breakdownNote}</p>
          <div className="am-love-profile-layout">
            <div className="am-love-profile-bars">{loveSignalDimensionKeys.map((key) => <div className="am-love-profile-row" key={key}><div><span>{dimensionLabel(key)}</span><strong>{profile.dimensions[key]}</strong></div><div><span style={{ width: `${profile.dimensions[key]}%` }} /></div></div>)}</div>
            <aside><div><span>{t.strongest}</span><strong>{dimensionLabel(strongest.key)}</strong></div><div><span>{t.questionMark}</span><strong>{dimensionLabel(weakest.key)}</strong></div></aside>
          </div>
          <div className="am-love-signal-grid">{loveSignalDimensionKeys.map((key, index) => <article key={key}><span>{String(index + 1).padStart(2, '0')}</span><h3>{dimensionLabel(key)} — {profile.dimensions[key]}/100</h3><strong>{levelLabels[locale][getLevelKey(profile.dimensions[key])]}</strong><p>{dimensionCopy[locale][key].blurb}</p></article>)}</div>
        </section>

        <section className="am-love-insight">
          <p className="result-section-number">03</p><h2>❤️ {t.strongest}</h2><p>{t.strongestBody(dimensionLabel(strongest.key))}</p>
        </section>

        <section className="am-love-section">
          <p className="result-section-number">04</p><h2>{t.questionMark}</h2><p className="am-love-section-intro">{t.questionMarkBody(dimensionLabel(weakest.key))}</p>
        </section>

        <section className="am-love-section">
          <p className="result-section-number">05</p><h2>{t.standsOut}</h2>
          <div className="am-love-signal-grid">{insightItems.map((item, index) => <article key={item.title}><span>{item.mark}{String(index + 1).padStart(2, '0')}</span><h3>{item.title}</h3><p>{item.body}</p></article>)}</div>
        </section>

        <section className="am-love-unlock">
          <svg className="result-unlock-sparkle" viewBox="0 0 48 48" aria-hidden="true">
            <path d="M24 2C25.8 15 33 22.2 46 24 33 25.8 25.8 33 24 46 22.2 33 15 25.8 2 24 15 22.2 22.2 15 24 2Z" />
          </svg>
          <svg className="result-unlock-branch" viewBox="0 0 130 170" aria-hidden="true">
            <path d="M8 166C44 146 84 106 110 30" />
            <ellipse cx="29" cy="151" rx="4.6" ry="12.5" transform="rotate(56 29 151)" />
            <ellipse cx="22" cy="146" rx="4.6" ry="12.5" transform="rotate(14 22 146)" />
            <ellipse cx="42" cy="143" rx="4.6" ry="12.5" transform="rotate(60 42 143)" />
            <ellipse cx="37" cy="138" rx="4.6" ry="12.5" transform="rotate(24 37 138)" />
            <ellipse cx="59" cy="130" rx="4.6" ry="12.5" transform="rotate(66 59 130)" />
            <ellipse cx="54" cy="125" rx="4.6" ry="12.5" transform="rotate(30 54 125)" />
            <ellipse cx="75" cy="114" rx="4.6" ry="12.5" transform="rotate(70 75 114)" />
            <ellipse cx="71" cy="108" rx="4.6" ry="12.5" transform="rotate(34 71 108)" />
            <ellipse cx="90" cy="94" rx="4.6" ry="12.5" transform="rotate(72 90 94)" />
            <ellipse cx="86" cy="88" rx="4.6" ry="12.5" transform="rotate(36 86 88)" />
            <ellipse cx="106" cy="72" rx="4.6" ry="12.5" transform="rotate(73 106 72)" />
            <ellipse cx="101" cy="65" rx="4.6" ry="12.5" transform="rotate(37 101 65)" />
            <ellipse cx="116" cy="46" rx="4.6" ry="12.5" transform="rotate(55 116 46)" />
          </svg>
          <div><p className="result-section-number">06</p><h2>{t.deeper}</h2><p>{t.deeperBody}</p><button type="button" className="result-primary-button" onClick={() => setModalState('form')}>{t.unlock}<span aria-hidden="true">→</span></button></div>
          <div className="am-love-preview">{t.preview.map((item: string, index: number) => <div key={item}><span>{String(index + 1).padStart(2, '0')}</span><strong>{item}</strong><small>{t.included}</small></div>)}</div>
        </section>

        <div className="result-actions"><button type="button" onClick={onRetake}>{t.retake}</button><button type="button" onClick={copyLink}>{copied ? t.copied : t.copyLink}</button></div>
        <section className="result-methodology"><h2>{t.method}</h2><p>{t.methodBody}</p></section>
      </main>

      {modalState !== 'closed' && <div className="report-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && closeModal()}>
        <section className="report-modal" role="dialog" aria-modal="true" aria-labelledby="love-me-report-modal-title">
          <button type="button" className="report-modal-close" onClick={closeModal} aria-label={t.close}>×</button>
          {modalState === 'form' && <form className="report-access-form" onSubmit={submitReport}><p className="result-eyebrow">{t.deeper}</p><h2 id="love-me-report-modal-title">{t.modalTitle}</h2><p>{t.modalIntro}</p><ul className="report-modal-benefits">{t.preview.slice(0, 5).map((item: string) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul><label htmlFor="love-me-report-email">{t.emailPrompt}</label><input id="love-me-report-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required maxLength={254} autoFocus /><button type="submit" className="result-primary-button">{t.action}<span aria-hidden="true">→</span></button><small>{t.privacy}</small></form>}
          {modalState === 'generating' && <div className="report-generating" aria-live="polite"><h2 id="love-me-report-modal-title">{t.generatingTitle}</h2><p>{t.generatingBody}</p><div className="report-progress"><div className="report-progress-heading"><span>{t.progress}</span><strong>{progressText}%</strong></div><div className="report-progress-track" role="progressbar" aria-label={t.progress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={generationProgress}><span className="report-progress-value" style={{ width: `${generationProgress}%` }} /></div></div></div>}
          {modalState === 'ready' && <div className="report-modal-message" aria-live="polite"><p className="result-eyebrow">{t.readyStatus}</p><h2 id="love-me-report-modal-title">{t.readyTitle}</h2><p>{t.readyBody}</p><button type="button" className="result-primary-button" onClick={() => router.push(buildPath('/love-me-report'))}>{t.view}</button></div>}
          {modalState === 'error' && <div className="report-modal-message" role="alert"><p className="result-eyebrow">{t.errorStatus}</p><h2 id="love-me-report-modal-title">{t.errorTitle}</h2><p>{t.errorBody}</p><button type="button" className="result-primary-button" onClick={() => void generateReport()}>{t.retry}</button></div>}
        </section>
      </div>}
    </div>
  )
}
