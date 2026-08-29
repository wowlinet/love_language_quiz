'use client'

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Locale } from '@/i18n/config'
import {
  getNextReportProgress,
  REPORT_PROGRESS_START,
  reportStorageKey,
  type LoveLanguageAnswer,
  type LoveLanguageScore,
  type ProfessionalReport,
} from '@/lib/loveLanguageReport'

type LanguageDescription = {
  title: string
  description: string
  tips: string[]
}

type Props = {
  locale: Locale
  results: LoveLanguageScore[]
  answers: LoveLanguageAnswer[]
  completedAt: string
  questionCount: number
  descriptions: Record<string, LanguageDescription>
  onRetake: () => void
}

const copy = {
  en: {
    completed: 'Assessment complete',
    title: 'Your Love Language Profile',
    primary: 'Your primary love language',
    secondary: 'Supporting love language',
    score: 'of your responses',
    distribution: 'Your five-language distribution',
    distributionNote: 'Scores show relative preferences. A lower score does not mean that form of love is unimportant to you.',
    whatMeans: 'What this result may mean',
    feelLoved: 'What may help you feel loved',
    disconnected: 'What may leave you feeling disconnected',
    secondaryTitle: 'How your top two preferences work together',
    combination: (primary: string, secondary: string) => `${primary} may be your clearest route to connection, while ${secondary} adds another important way for you to feel seen and valued.`,
    strengthsTitle: 'Potential relationship strengths',
    strengths: ['You may notice meaningful efforts that build connection.', 'You often value intentional care over automatic gestures.', 'You may bring a clear sense of what emotional presence looks like.'],
    blindTitle: 'Common blind spots to watch',
    blind: ['A partner may care deeply while expressing it in a different way.', 'Unspoken expectations can be difficult for another person to recognize.'],
    disconnectedItems: ['Repeated distraction during important moments', 'Care that feels automatic rather than intentional', 'Having to guess where you stand instead of discussing it openly'],
    actionsTitle: 'Three actions you can use now',
    unlockEyebrow: 'Go deeper than the score',
    unlockTitle: 'Turn your result into a practical relationship guide',
    unlockBody: 'Get a personalized profile covering how you receive and express love, emotional triggers, conflict patterns, communication scripts and a 7-day action plan.',
    preview: ['Executive Summary', 'How You Receive Love', 'How You Express Love', 'Emotional Needs & Triggers', 'Conflict & Repair Guide', 'Partner Communication Guide', '7-Day Action Plan'],
    included: 'Included',
    unlock: 'Unlock My Full Report',
    retake: 'Retake assessment',
    copy: 'Copy result link',
    copied: 'Link copied',
    methodology: 'About this result',
    methodologyBody: 'Your profile is based on the relative frequency of your answers. Preferences can shift with context and experience. This assessment supports self-reflection and is not a diagnosis or a substitute for professional relationship or mental-health care.',
    modalTitle: 'Unlock your personalized report',
    modalBody: 'Enter your email to start generating your report. We save it with your quiz snapshot so we can deliver and support your report. It is not sent to the AI provider.',
    email: 'Email address',
    emailPlaceholder: 'you@example.com',
    generate: 'Generate My Report',
    privacy: 'Your email and quiz snapshot are saved for report delivery; only your quiz answers are used by the AI.',
    generatingTitle: 'Creating your professional report',
    generatingBody: 'This usually takes less than a minute. Please keep this window open.',
    progressLabel: 'Generating your personalized report',
    readyTitle: 'Your report is ready',
    readyStatus: 'Generation complete',
    readyBody: 'Your personalized relationship guide has been generated and is ready to read.',
    view: 'View My Report',
    errorTitle: "Couldn't generate your report",
    errorStatus: 'Report unavailable',
    errorBody: 'Please check the report service configuration or try again in a moment.',
    tryAgain: 'Try again',
    close: 'Close',
  },
  de: {
    completed: 'Auswertung abgeschlossen', title: 'Dein Liebessprachen-Profil', primary: 'Deine primäre Liebessprache', secondary: 'Ergänzende Liebessprache', score: 'deiner Antworten', distribution: 'Verteilung deiner fünf Liebessprachen', distributionNote: 'Die Werte zeigen relative Vorlieben. Ein niedrigerer Wert bedeutet nicht, dass diese Form der Liebe unwichtig ist.', whatMeans: 'Was dieses Ergebnis bedeuten kann', feelLoved: 'Was dir helfen kann, dich geliebt zu fühlen', disconnected: 'Was Distanz auslösen kann', secondaryTitle: 'Wie deine beiden stärksten Vorlieben zusammenspielen', combination: (a: string, b: string) => `${a} ist möglicherweise dein klarster Weg zu Verbundenheit, während ${b} eine weitere wichtige Form von Aufmerksamkeit und Wertschätzung ergänzt.`, strengthsTitle: 'Mögliche Beziehungsstärken', strengths: ['Du bemerkst möglicherweise bedeutsame Bemühungen, die Nähe schaffen.', 'Du schätzt oft bewusste Zuwendung mehr als automatische Gesten.', 'Du kannst ein klares Gespür für emotionale Präsenz mitbringen.'], blindTitle: 'Mögliche blinde Flecken', blind: ['Ein Partner kann tief empfinden und Liebe dennoch anders ausdrücken.', 'Unausgesprochene Erwartungen sind für andere oft schwer zu erkennen.'], disconnectedItems: ['Wiederholte Ablenkung in wichtigen Momenten', 'Fürsorge, die automatisch statt bewusst wirkt', 'Unklarheit über die Beziehung statt eines offenen Gesprächs'], actionsTitle: 'Drei Schritte für jetzt', unlockEyebrow: 'Mehr als nur ein Ergebnis', unlockTitle: 'Mach aus deinem Ergebnis einen praktischen Beziehungsleitfaden', unlockBody: 'Erhalte ein persönliches Profil zu Liebesempfang und -ausdruck, emotionalen Auslösern, Konfliktmustern, Gesprächsvorlagen und einem 7-Tage-Plan.', preview: ['Kurzfassung', 'Wie du Liebe empfängst', 'Wie du Liebe ausdrückst', 'Emotionale Bedürfnisse & Auslöser', 'Konflikt- & Reparaturleitfaden', 'Partner-Kommunikation', '7-Tage-Aktionsplan'], included: 'Enthalten', unlock: 'Vollständigen Bericht freischalten', retake: 'Test wiederholen', copy: 'Ergebnislink kopieren', copied: 'Link kopiert', methodology: 'Über dieses Ergebnis', methodologyBody: 'Dein Profil basiert auf der relativen Häufigkeit deiner Antworten. Vorlieben können sich je nach Kontext und Erfahrung verändern. Der Test dient der Selbstreflexion und ersetzt keine professionelle Beratung.', modalTitle: 'Persönlichen Bericht freischalten', modalBody: 'Gib deine E-Mail-Adresse ein. Wir speichern sie zusammen mit deinen Antworten für die Bereitstellung und Betreuung des Berichts; sie wird nicht an den KI-Anbieter übermittelt.', email: 'E-Mail-Adresse', emailPlaceholder: 'du@beispiel.de', generate: 'Bericht erstellen', privacy: 'E-Mail und Antworten werden für die Berichtbereitstellung gespeichert; nur die Antworten werden von der KI verwendet.', generatingTitle: 'Dein Bericht wird erstellt', generatingBody: 'Das dauert normalerweise weniger als eine Minute. Bitte halte dieses Fenster geöffnet.', progressLabel: 'Personalisierter Bericht wird erstellt', readyTitle: 'Dein Bericht ist fertig', readyStatus: 'Erstellung abgeschlossen', readyBody: 'Dein persönlicher Beziehungsleitfaden kann jetzt gelesen werden.', view: 'Meinen Bericht ansehen', errorTitle: 'Der Bericht konnte nicht erstellt werden', errorStatus: 'Bericht nicht verfügbar', errorBody: 'Bitte versuche es gleich noch einmal oder prüfe die Konfiguration des Berichtsdienstes.', tryAgain: 'Erneut versuchen', close: 'Schließen',
  },
  fr: {
    completed: 'Évaluation terminée', title: 'Votre profil de langage de l’amour', primary: 'Votre langage de l’amour principal', secondary: 'Langage de soutien', score: 'de vos réponses', distribution: 'Répartition de vos cinq langages', distributionNote: 'Les scores indiquent des préférences relatives. Un score plus faible ne rend pas cette forme d’amour insignifiante.', whatMeans: 'Ce que ce résultat peut signifier', feelLoved: 'Ce qui peut vous aider à vous sentir aimé·e', disconnected: 'Ce qui peut créer de la distance', secondaryTitle: 'Comment vos deux préférences principales se complètent', combination: (a: string, b: string) => `${a} peut être votre voie la plus directe vers la connexion, tandis que ${b} ajoute une autre manière importante de vous sentir reconnu·e et apprécié·e.`, strengthsTitle: 'Forces relationnelles possibles', strengths: ['Vous remarquez peut-être les efforts qui nourrissent la connexion.', 'Vous valorisez souvent l’attention intentionnelle plutôt que les gestes automatiques.', 'Vous pouvez avoir une vision claire de la présence émotionnelle.'], blindTitle: 'Points de vigilance', blind: ['Un partenaire peut aimer profondément tout en l’exprimant autrement.', 'Les attentes non dites sont parfois difficiles à reconnaître.'], disconnectedItems: ['La distraction répétée pendant les moments importants', 'Une attention qui semble automatique plutôt qu’intentionnelle', 'Devoir deviner où en est la relation au lieu d’en parler'], actionsTitle: 'Trois actions à essayer maintenant', unlockEyebrow: 'Au-delà du score', unlockTitle: 'Transformez votre résultat en guide relationnel pratique', unlockBody: 'Recevez un profil personnalisé sur votre façon de recevoir et d’exprimer l’amour, vos déclencheurs, vos conflits, vos scripts de communication et un plan de 7 jours.', preview: ['Résumé exécutif', 'Comment vous recevez l’amour', 'Comment vous exprimez l’amour', 'Besoins émotionnels & déclencheurs', 'Guide conflit & réparation', 'Guide de communication', 'Plan d’action sur 7 jours'], included: 'Inclus', unlock: 'Débloquer mon rapport complet', retake: 'Refaire l’évaluation', copy: 'Copier le lien du résultat', copied: 'Lien copié', methodology: 'À propos de ce résultat', methodologyBody: 'Votre profil repose sur la fréquence relative de vos réponses. Les préférences peuvent évoluer selon le contexte et l’expérience. Cette évaluation favorise la réflexion personnelle et ne remplace pas un accompagnement professionnel.', modalTitle: 'Débloquer votre rapport personnalisé', modalBody: 'Saisissez votre e-mail. Nous l’enregistrons avec vos réponses pour fournir et accompagner le rapport ; il n’est pas transmis au fournisseur d’IA.', email: 'Adresse e-mail', emailPlaceholder: 'vous@exemple.fr', generate: 'Générer mon rapport', privacy: 'L’e-mail et les réponses sont enregistrés pour la remise du rapport ; seules les réponses sont utilisées par l’IA.', generatingTitle: 'Création de votre rapport professionnel', generatingBody: 'Cela prend généralement moins d’une minute. Gardez cette fenêtre ouverte.', progressLabel: 'Génération de votre rapport personnalisé', readyTitle: 'Votre rapport est prêt', readyStatus: 'Génération terminée', readyBody: 'Votre guide relationnel personnalisé est prêt à être consulté.', view: 'Voir mon rapport', errorTitle: 'Impossible de générer votre rapport', errorStatus: 'Rapport indisponible', errorBody: 'Réessayez dans un instant ou vérifiez la configuration du service.', tryAgain: 'Réessayer', close: 'Fermer',
  },
  es: {
    completed: 'Evaluación completada', title: 'Tu perfil de lenguajes del amor', primary: 'Tu lenguaje del amor principal', secondary: 'Lenguaje complementario', score: 'de tus respuestas', distribution: 'Distribución de tus cinco lenguajes', distributionNote: 'Las puntuaciones muestran preferencias relativas. Una puntuación menor no significa que esa forma de amor no sea importante.', whatMeans: 'Lo que puede significar este resultado', feelLoved: 'Lo que puede ayudarte a sentirte querido/a', disconnected: 'Lo que puede hacerte sentir desconexión', secondaryTitle: 'Cómo se complementan tus dos preferencias principales', combination: (a: string, b: string) => `${a} puede ser tu vía más clara hacia la conexión, mientras que ${b} añade otra forma importante de sentirte visto/a y valorado/a.`, strengthsTitle: 'Posibles fortalezas en la relación', strengths: ['Puede que notes los esfuerzos significativos que crean conexión.', 'Sueles valorar el cuidado intencional por encima de los gestos automáticos.', 'Puedes aportar una idea clara de lo que significa la presencia emocional.'], blindTitle: 'Puntos ciegos habituales', blind: ['Una pareja puede amar profundamente y expresarlo de otra manera.', 'Las expectativas no expresadas pueden ser difíciles de reconocer.'], disconnectedItems: ['La distracción repetida en momentos importantes', 'Un cuidado que parece automático en vez de intencional', 'Tener que adivinar el estado de la relación en lugar de hablarlo'], actionsTitle: 'Tres acciones para empezar hoy', unlockEyebrow: 'Más allá de la puntuación', unlockTitle: 'Convierte tu resultado en una guía práctica de relación', unlockBody: 'Obtén un perfil personalizado sobre cómo recibes y expresas amor, detonantes emocionales, conflictos, guiones de comunicación y un plan de 7 días.', preview: ['Resumen ejecutivo', 'Cómo recibes amor', 'Cómo expresas amor', 'Necesidades y detonantes', 'Guía de conflicto y reparación', 'Guía de comunicación', 'Plan de acción de 7 días'], included: 'Incluido', unlock: 'Desbloquear mi informe completo', retake: 'Repetir evaluación', copy: 'Copiar enlace del resultado', copied: 'Enlace copiado', methodology: 'Sobre este resultado', methodologyBody: 'Tu perfil se basa en la frecuencia relativa de tus respuestas. Las preferencias pueden cambiar con el contexto y la experiencia. Esta evaluación apoya la reflexión personal y no sustituye la atención profesional.', modalTitle: 'Desbloquea tu informe personalizado', modalBody: 'Introduce tu correo. Lo guardamos con tus respuestas para entregar y dar soporte al informe; no se envía al proveedor de IA.', email: 'Correo electrónico', emailPlaceholder: 'tu@ejemplo.com', generate: 'Generar mi informe', privacy: 'El correo y las respuestas se guardan para entregar el informe; solo las respuestas se usan con la IA.', generatingTitle: 'Creando tu informe profesional', generatingBody: 'Normalmente tarda menos de un minuto. Mantén esta ventana abierta.', progressLabel: 'Generando tu informe personalizado', readyTitle: 'Tu informe está listo', readyStatus: 'Generación completada', readyBody: 'Tu guía personalizada ya está preparada para leerla.', view: 'Ver mi informe', errorTitle: 'No se pudo generar tu informe', errorStatus: 'Informe no disponible', errorBody: 'Inténtalo de nuevo en un momento o revisa la configuración del servicio.', tryAgain: 'Intentar de nuevo', close: 'Cerrar',
  },
  ru: {
    completed: 'Оценка завершена', title: 'Ваш профиль языков любви', primary: 'Ваш основной язык любви', secondary: 'Дополняющий язык любви', score: 'ваших ответов', distribution: 'Распределение пяти языков любви', distributionNote: 'Баллы показывают относительные предпочтения. Низкий балл не означает, что эта форма любви для вас не важна.', whatMeans: 'Что может означать этот результат', feelLoved: 'Что помогает вам чувствовать любовь', disconnected: 'Что может создавать дистанцию', secondaryTitle: 'Как сочетаются два ведущих предпочтения', combination: (a: string, b: string) => `${a} может быть самым прямым путём к близости, а ${b} добавляет ещё один важный способ чувствовать внимание и ценность.`, strengthsTitle: 'Возможные сильные стороны', strengths: ['Вы можете замечать значимые усилия, укрепляющие близость.', 'Вы часто цените осознанную заботу больше автоматических жестов.', 'Вы можете ясно понимать, как выглядит эмоциональное присутствие.'], blindTitle: 'Возможные слепые зоны', blind: ['Партнёр может глубоко любить, но выражать это иначе.', 'Невысказанные ожидания бывает трудно распознать.'], disconnectedItems: ['Постоянное отвлечение в важные моменты', 'Забота, которая кажется автоматической, а не осознанной', 'Необходимость догадываться о состоянии отношений вместо разговора'], actionsTitle: 'Три действия, которые можно начать сейчас', unlockEyebrow: 'Глубже, чем просто баллы', unlockTitle: 'Превратите результат в практическое руководство', unlockBody: 'Получите персональный профиль о получении и выражении любви, эмоциональных триггерах, конфликтах, сценариях общения и плане на 7 дней.', preview: ['Краткое резюме', 'Как вы принимаете любовь', 'Как вы выражаете любовь', 'Эмоциональные потребности и триггеры', 'Конфликт и восстановление', 'Руководство по общению', 'План на 7 дней'], included: 'Включено', unlock: 'Открыть полный отчёт', retake: 'Пройти тест снова', copy: 'Скопировать ссылку', copied: 'Ссылка скопирована', methodology: 'Об этом результате', methodologyBody: 'Профиль основан на относительной частоте ваших ответов. Предпочтения могут меняться в зависимости от контекста и опыта. Тест предназначен для саморефлексии и не заменяет профессиональную помощь.', modalTitle: 'Открыть персональный отчёт', modalBody: 'Введите e-mail. Мы сохраним его вместе с ответами для доставки и сопровождения отчёта; поставщику ИИ адрес не передаётся.', email: 'E-mail', emailPlaceholder: 'you@example.com', generate: 'Создать отчёт', privacy: 'E-mail и ответы сохраняются для доставки отчёта; ИИ использует только ответы.', generatingTitle: 'Создаём профессиональный отчёт', generatingBody: 'Обычно это занимает меньше минуты. Не закрывайте окно.', progressLabel: 'Создаём персональный отчёт', readyTitle: 'Отчёт готов', readyStatus: 'Создание завершено', readyBody: 'Ваше персональное руководство готово к просмотру.', view: 'Посмотреть отчёт', errorTitle: 'Не удалось создать отчёт', errorStatus: 'Отчёт недоступен', errorBody: 'Попробуйте ещё раз или проверьте настройки сервиса.', tryAgain: 'Повторить', close: 'Закрыть',
  },
} satisfies Record<Locale, Record<string, unknown>>

const reportModalCopy = {
  en: {
    title: 'Your complete love language report',
    intro: 'A practical, personalized guide built around your results, including:',
    emailPrompt: 'Enter your email to receive the full report.',
    action: 'Get My Full Report',
    privacy: 'No spam. No newsletter. One report only.',
  },
  de: {
    title: 'Dein vollständiger Liebessprachen-Bericht',
    intro: 'Ein praktischer, persönlicher Leitfaden auf Basis deiner Ergebnisse mit:',
    emailPrompt: 'Gib deine E-Mail-Adresse ein, um den vollständigen Bericht zu erhalten.',
    action: 'Vollständigen Bericht erhalten',
    privacy: 'Kein Spam. Kein Newsletter. Nur dieser Bericht.',
  },
  fr: {
    title: 'Votre rapport complet sur les langages de l’amour',
    intro: 'Un guide pratique et personnalisé basé sur vos résultats, comprenant :',
    emailPrompt: 'Saisissez votre e-mail pour recevoir le rapport complet.',
    action: 'Obtenir mon rapport complet',
    privacy: 'Aucun spam. Aucune newsletter. Un seul rapport.',
  },
  es: {
    title: 'Tu informe completo de lenguajes del amor',
    intro: 'Una guía práctica y personalizada basada en tus resultados que incluye:',
    emailPrompt: 'Introduce tu correo para recibir el informe completo.',
    action: 'Obtener mi informe completo',
    privacy: 'Sin spam. Sin newsletter. Solo este informe.',
  },
  ru: {
    title: 'Ваш полный отчёт о языках любви',
    intro: 'Практическое персональное руководство на основе ваших результатов, включающее:',
    emailPrompt: 'Введите e-mail, чтобы получить полный отчёт.',
    action: 'Получить полный отчёт',
    privacy: 'Без спама. Без рассылок. Только один отчёт.',
  },
} satisfies Record<Locale, Record<string, string>>

export default function LoveLanguageResultsView({ locale, results, answers, completedAt, questionCount, descriptions, onRetake }: Props) {
  const router = useRouter()
  const t = copy[locale]
  const modalCopy = reportModalCopy[locale]
  const [modalState, setModalState] = useState<'closed' | 'form' | 'generating' | 'ready' | 'error'>('closed')
  const [email, setEmail] = useState('')
  const [generationProgress, setGenerationProgress] = useState(REPORT_PROGRESS_START)
  const [copied, setCopied] = useState(false)
  const abortController = useRef<AbortController | null>(null)
  const progressTimer = useRef<number | null>(null)
  const readyTimer = useRef<number | null>(null)
  const submissionReceipt = useRef<string | null>(null)

  const sortedResults = useMemo(() => [...results].sort((a, b) => b.score - a.score), [results])
  const primary = sortedResults[0]
  const secondary = sortedResults[1]
  const primaryInfo = descriptions[primary.language]
  const secondaryInfo = descriptions[secondary.language]
  const buildPath = (path: string) => locale === 'en' ? path : `/${locale}${path}`

  const stopProgressTimer = () => {
    if (progressTimer.current === null) return
    window.clearInterval(progressTimer.current)
    progressTimer.current = null
  }

  const stopReadyTimer = () => {
    if (readyTimer.current === null) return
    window.clearTimeout(readyTimer.current)
    readyTimer.current = null
  }

  const startProgressTimer = () => {
    stopProgressTimer()
    setGenerationProgress(REPORT_PROGRESS_START)
    progressTimer.current = window.setInterval(() => {
      setGenerationProgress((progress) => getNextReportProgress(progress))
    }, 3000)
  }

  useEffect(() => () => {
    abortController.current?.abort()
    if (progressTimer.current !== null) window.clearInterval(progressTimer.current)
    if (readyTimer.current !== null) window.clearTimeout(readyTimer.current)
  }, [])

  useEffect(() => {
    if (modalState === 'closed') return

    const previousOverflow = document.body.style.overflow
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      abortController.current?.abort()
      abortController.current = null
      if (progressTimer.current !== null) window.clearInterval(progressTimer.current)
      if (readyTimer.current !== null) window.clearTimeout(readyTimer.current)
      progressTimer.current = null
      readyTimer.current = null
      setModalState('closed')
    }

    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [modalState])

  const closeModal = () => {
    abortController.current?.abort()
    abortController.current = null
    stopProgressTimer()
    stopReadyTimer()
    setModalState('closed')
  }

  const generateReport = async () => {
    stopReadyTimer()
    setModalState('generating')
    startProgressTimer()
    abortController.current = new AbortController()

    try {
      const receiptStorageKey = `quiz-submission-receipt:love_language:${completedAt}`
      const savedReceipt = submissionReceipt.current || sessionStorage.getItem(receiptStorageKey)
      const response = await fetch('/api/love-language-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale, results: sortedResults, answers, completedAt, questionCount, submissionReceipt: savedReceipt }),
        signal: abortController.current.signal,
      })

      const payload = await response.json().catch(() => ({})) as {
        report?: ProfessionalReport
        submissionReceipt?: string
      }
      if (typeof payload.submissionReceipt === 'string') {
        submissionReceipt.current = payload.submissionReceipt
        sessionStorage.setItem(receiptStorageKey, payload.submissionReceipt)
      }

      if (!response.ok) throw new Error('generation_failed')
      if (!payload.report) throw new Error('invalid_report')

      sessionStorage.setItem(reportStorageKey(locale), JSON.stringify({
        report: payload.report,
        results: sortedResults,
        answers,
        completedAt,
        questionCount,
      }))
      stopProgressTimer()
      setGenerationProgress(100)
      readyTimer.current = window.setTimeout(() => {
        readyTimer.current = null
        setModalState('ready')
      }, 650)
    } catch (error) {
      stopProgressTimer()
      if (error instanceof DOMException && error.name === 'AbortError') return
      setModalState('error')
    } finally {
      abortController.current = null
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

  const progressText = String(Number(generationProgress.toFixed(1)))

  return (
    <div className="result-page">
      <main className="result-shell max-w-5xl mx-auto px-4">
        <section className="result-hero">
          <div className="result-hero-copy">
            <p className="result-eyebrow">{t.completed}</p>
            <h1>{t.title}</h1>
            <p className="result-primary-label">{t.primary}</p>
            <h2>{primaryInfo.title}</h2>
            <p className="result-summary">{primaryInfo.description}</p>
            <div className="result-meta-row">
              <div><strong>{Math.round((primary.score / questionCount) * 100)}%</strong><span>{t.score}</span></div>
              <div><span>{t.secondary}</span><strong>{secondaryInfo.title}</strong></div>
            </div>
          </div>
          <div className="result-score-panel">
            <h3>{t.distribution}</h3>
            <div className="result-score-list">
              {sortedResults.map((result) => {
                const percentage = Math.round((result.score / questionCount) * 100)
                return (
                  <div className="result-score-row" key={result.language}>
                    <div><span>{descriptions[result.language]?.title || result.language}</span><strong>{percentage}%</strong></div>
                    <div className="result-score-track"><span style={{ width: `${percentage}%` }} /></div>
                  </div>
                )
              })}
            </div>
            <p>{t.distributionNote}</p>
          </div>
        </section>

        <section className="result-section result-core-grid">
          <article>
            <p className="result-section-number">01</p>
            <h2>{t.whatMeans}</h2>
            <p>{primaryInfo.description}</p>
          </article>
          <article>
            <p className="result-section-number">02</p>
            <h2>{t.feelLoved}</h2>
            <ul>{primaryInfo.tips.slice(0, 4).map((tip) => <li key={tip}>{tip}</li>)}</ul>
          </article>
          <article>
            <p className="result-section-number">03</p>
            <h2>{t.disconnected}</h2>
            <ul>{t.disconnectedItems.map((item) => <li key={item}>{item}</li>)}</ul>
          </article>
        </section>

        <section className="result-section result-secondary-card">
          <p className="result-section-number">04</p>
          <h2>{t.secondaryTitle}</h2>
          <div className="result-combination"><strong>{primaryInfo.title}</strong><span>+</span><strong>{secondaryInfo.title}</strong></div>
          <p>{t.combination(primaryInfo.title, secondaryInfo.title)}</p>
        </section>

        <section className="result-section result-two-column">
          <article>
            <p className="result-section-number">05</p>
            <h2>{t.strengthsTitle}</h2>
            <ol>{t.strengths.map((item, index) => <li key={item}><span>{index + 1}</span><p>{item}</p></li>)}</ol>
          </article>
          <article>
            <p className="result-section-number">06</p>
            <h2>{t.blindTitle}</h2>
            <ol>{t.blind.map((item, index) => <li key={item}><span>{index + 1}</span><p>{item}</p></li>)}</ol>
          </article>
        </section>

        <section className="result-section result-action-card">
          <p className="result-section-number">07</p>
          <h2>{t.actionsTitle}</h2>
          <div>{primaryInfo.tips.slice(0, 3).map((tip, index) => <article key={tip}><span>{String(index + 1).padStart(2, '0')}</span><p>{tip}</p></article>)}</div>
        </section>

        <section className="result-unlock">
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
          <div className="result-unlock-copy">
            <p className="result-eyebrow">{t.unlockEyebrow}</p>
            <h2>{t.unlockTitle}</h2>
            <p>{t.unlockBody}</p>
            <button type="button" className="result-primary-button" onClick={() => setModalState('form')}>{t.unlock}<span aria-hidden="true">→</span></button>
          </div>
          <div className="result-preview-list">
            {t.preview.map((item, index) => <div key={item}><span>{String(index + 1).padStart(2, '0')}</span><strong>{item}</strong><span className="result-preview-status">{t.included}</span></div>)}
          </div>
        </section>

        <div className="result-actions">
          <button type="button" onClick={onRetake}>{t.retake}</button>
          <button type="button" onClick={copyLink}>{copied ? t.copied : t.copy}</button>
        </div>

        <section className="result-methodology">
          <h2>{t.methodology}</h2>
          <p>{t.methodologyBody}</p>
        </section>
      </main>

      {modalState !== 'closed' && (
        <div className="report-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && closeModal()}>
          <section className="report-modal" role="dialog" aria-modal="true" aria-labelledby="report-modal-title">
            <button type="button" className="report-modal-close" onClick={closeModal} aria-label={t.close}>×</button>

            {modalState === 'form' && (
              <form className="report-access-form" onSubmit={submitReport}>
                <p className="result-eyebrow">{t.unlockEyebrow}</p>
                <h2 id="report-modal-title">{modalCopy.title}</h2>
                <p>{modalCopy.intro}</p>
                <ul className="report-modal-benefits">
                  {t.preview.slice(0, 5).map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}
                </ul>
                <label htmlFor="report-email">{modalCopy.emailPrompt}</label>
                <input id="report-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder={t.emailPlaceholder} autoComplete="email" required maxLength={254} autoFocus />
                <button type="submit" className="result-primary-button">{modalCopy.action}<span aria-hidden="true">→</span></button>
                <small>{modalCopy.privacy}</small>
              </form>
            )}

            {modalState === 'generating' && (
              <div className="report-generating" aria-live="polite">
                <h2 id="report-modal-title">{t.generatingTitle}</h2>
                <p>{t.generatingBody}</p>
                <div className="report-progress">
                  <div className="report-progress-heading">
                    <span>{t.progressLabel}</span>
                    <strong>{progressText}%</strong>
                  </div>
                  <div
                    className="report-progress-track"
                    role="progressbar"
                    aria-label={t.progressLabel}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={generationProgress}
                  >
                    <span className="report-progress-value" style={{ width: `${generationProgress}%` }} />
                  </div>
                </div>
              </div>
            )}

            {modalState === 'ready' && (
              <div className="report-modal-message" aria-live="polite">
                <p className="result-eyebrow">{t.readyStatus}</p>
                <h2 id="report-modal-title">{t.readyTitle}</h2>
                <p>{t.readyBody}</p>
                <button type="button" className="result-primary-button" onClick={() => router.push(buildPath('/love-language-report'))}>{t.view}</button>
              </div>
            )}

            {modalState === 'error' && (
              <div className="report-modal-message" role="alert">
                <p className="result-eyebrow">{t.errorStatus}</p>
                <h2 id="report-modal-title">{t.errorTitle}</h2>
                <p>{t.errorBody}</p>
                <button type="button" className="result-primary-button" onClick={() => void generateReport()}>{t.tryAgain}</button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
