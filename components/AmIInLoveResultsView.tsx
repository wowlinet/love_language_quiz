'use client'

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Locale } from '@/i18n/config'
import {
  amIInLoveReportStorageKey,
  calculateLoveProfile,
  loveProfileDimensionKeys,
  type AmIInLoveAnswer,
  type AmIInLoveReport,
  type LoveProfileDimensionKey,
} from '@/lib/amIInLoveReport'
import {
  getNextReportProgress,
  REPORT_PROGRESS_START,
} from '@/lib/loveLanguageReport'

type Props = {
  locale: Locale
  answers: AmIInLoveAnswer[]
  completedAt: string
  onRetake: () => void
}

const copy = {
  en: {
    complete: 'Assessment complete', result: 'Your result', resultLabels: { probably_not_love_yet: 'Probably Not Love Yet', emotionally_interested: 'Curious & Emotionally Interested', strong_attraction: 'Strong Attraction', falling_in_love: 'You May Be Falling in Love', deeply_in_love: 'Deep Emotional Bond' },
    scoreNote: 'Your responses most closely align with this stage of emotional connection.', qualifiers: ['More than a simple score', 'A pattern, not a diagnosis', 'Some uncertainty can remain'],
    why: 'Why This Result Fits You', whyIntro: 'These are the three strongest signals in your response pattern.', profile: 'Your Love Profile', profileNote: 'Five dimensions offer a clearer picture than one overall score.', strongest: 'Strongest signal', growth: 'Area to understand more deeply',
    dimensions: { emotionalConnection: 'Emotional Connection', attachmentLonging: 'Attachment & Longing', acceptanceCare: 'Acceptance & Care', futureOrientation: 'Future Orientation', emotionalSecurity: 'Emotional Security' },
    signals: { emotionalConnection: 'This person appears emotionally present in your everyday thoughts and feelings.', attachmentLonging: 'Distance and reunion seem to carry real emotional weight for you.', acceptanceCare: 'Your answers point toward care for who they are, not only how they make you feel.', futureOrientation: 'You naturally include this person when imagining what comes next.', emotionalSecurity: 'Your connection appears to leave room for authenticity, steadiness and trust.' },
    mix: 'What Your Feelings Look Like', mixNote: 'Interpretive indicators based on your quiz responses—not medical measurements.', love: 'Love', attachment: 'Attachment', infatuation: 'Infatuation',
    insight: 'Your Biggest Relationship Insight', insightText: (strong: string, low: string) => `${strong} is your clearest signal, while ${low} has developed less strongly. The gap matters: real feelings can coexist with uncertainty, idealization or an unmet need for reassurance.`,
    deeper: 'There’s More Behind Your Result', deeperBody: 'Your score answers what you may be feeling. The professional report explores why the pattern is happening and what may help next.', preview: ['Complete five-dimension interpretation', 'Love vs. infatuation vs. attachment', 'How you experience and express care', 'Emotional security pattern', 'Potential blind spots and green flags', 'Personalized next steps', 'Reflection questions'], included: 'Included',
    unlock: 'Unlock Your Personal Love Report', retake: 'Retake assessment', copy: 'Copy result link', copied: 'Link copied', method: 'About this result', methodBody: 'This assessment supports self-reflection. It cannot determine another person’s feelings, diagnose attachment patterns, or replace professional mental-health or relationship support.',
    modalTitle: 'Create your personal love report', modalBody: 'Enter your email to generate the in-depth analysis. We save it with your quiz snapshot so we can deliver and support your report. It is not sent to the AI provider.', email: 'Email address', placeholder: 'you@example.com', generate: 'Generate My Report', privacy: 'Your email and quiz snapshot are saved for report delivery; only your answers are used by the AI.', generatingTitle: 'Creating your personal love report', generatingBody: 'This usually takes less than a minute. Please keep this window open.', progress: 'Generating your personalized analysis', readyTitle: 'Your report is ready', readyStatus: 'Generation complete', readyBody: 'Your in-depth relationship insight report is ready to read.', view: 'View My Report', errorTitle: "Couldn't generate your report", errorStatus: 'Report unavailable', errorBody: 'Please try again in a moment.', retry: 'Try again', close: 'Close',
  },
  de: {
    complete: 'Auswertung abgeschlossen', result: 'Dein Ergebnis', resultLabels: { probably_not_love_yet: 'Wahrscheinlich noch keine Liebe', emotionally_interested: 'Neugierig & emotional interessiert', strong_attraction: 'Starke Anziehung', falling_in_love: 'Du könntest dich verlieben', deeply_in_love: 'Tiefe emotionale Bindung' },
    scoreNote: 'Deine Antworten passen am ehesten zu dieser Phase emotionaler Verbundenheit.', qualifiers: ['Mehr als eine Punktzahl', 'Ein Muster, keine Diagnose', 'Unsicherheit darf bleiben'], why: 'Warum dieses Ergebnis zu dir passt', whyIntro: 'Das sind die drei stärksten Signale in deinem Antwortmuster.', profile: 'Dein Liebesprofil', profileNote: 'Fünf Dimensionen zeigen mehr als ein einzelner Gesamtwert.', strongest: 'Stärkstes Signal', growth: 'Bereich zum tieferen Verstehen', dimensions: { emotionalConnection: 'Emotionale Verbindung', attachmentLonging: 'Bindung & Sehnsucht', acceptanceCare: 'Akzeptanz & Fürsorge', futureOrientation: 'Zukunftsorientierung', emotionalSecurity: 'Emotionale Sicherheit' }, signals: { emotionalConnection: 'Diese Person scheint in deinen alltäglichen Gedanken und Gefühlen präsent zu sein.', attachmentLonging: 'Distanz und Wiedersehen haben für dich deutliches emotionales Gewicht.', acceptanceCare: 'Deine Antworten zeigen Fürsorge für die Person selbst, nicht nur für das Gefühl, das sie auslöst.', futureOrientation: 'Du beziehst diese Person natürlich in deine Zukunftsvorstellungen ein.', emotionalSecurity: 'Die Verbindung lässt Raum für Echtheit, Beständigkeit und Vertrauen.' }, mix: 'So sehen deine Gefühle aus', mixNote: 'Interpretative Hinweise aus deinen Antworten – keine medizinischen Messwerte.', love: 'Liebe', attachment: 'Bindung', infatuation: 'Verliebtheit', insight: 'Deine wichtigste Beziehungs-Erkenntnis', insightText: (a: string, b: string) => `${a} ist dein deutlichstes Signal, während ${b} weniger stark entwickelt ist. Diese Lücke ist wichtig: Echte Gefühle können neben Unsicherheit oder dem Wunsch nach Bestätigung bestehen.`, deeper: 'Hinter deinem Ergebnis steckt mehr', deeperBody: 'Der Wert zeigt, was du fühlen könntest. Der Bericht erklärt, warum dieses Muster entsteht und was als Nächstes helfen kann.', preview: ['Vollständige Analyse der fünf Dimensionen', 'Liebe vs. Verliebtheit vs. Bindung', 'Wie du Nähe und Fürsorge erlebst', 'Muster emotionaler Sicherheit', 'Blinde Flecken und positive Signale', 'Persönliche nächste Schritte', 'Reflexionsfragen'], included: 'Enthalten', unlock: 'Persönlichen Liebesbericht freischalten', retake: 'Test wiederholen', copy: 'Ergebnislink kopieren', copied: 'Link kopiert', method: 'Über dieses Ergebnis', methodBody: 'Diese Auswertung dient der Selbstreflexion. Sie kann weder die Gefühle einer anderen Person bestimmen noch eine Diagnose oder professionelle Beratung ersetzen.', modalTitle: 'Persönlichen Liebesbericht erstellen', modalBody: 'Gib deine E-Mail-Adresse ein, um die vertiefte Analyse zu erstellen. Sie wird nicht an den KI-Anbieter übermittelt.', email: 'E-Mail-Adresse', placeholder: 'du@beispiel.de', generate: 'Bericht erstellen', privacy: 'Für die Analyse werden deine Antworten, nicht deine E-Mail-Adresse, verwendet.', generatingTitle: 'Dein Liebesbericht wird erstellt', generatingBody: 'Das dauert meist weniger als eine Minute. Bitte halte dieses Fenster geöffnet.', progress: 'Persönliche Analyse wird erstellt', readyTitle: 'Dein Bericht ist fertig', readyStatus: 'Erstellung abgeschlossen', readyBody: 'Dein vertiefter Beziehungsbericht ist bereit.', view: 'Bericht ansehen', errorTitle: 'Der Bericht konnte nicht erstellt werden', errorStatus: 'Bericht nicht verfügbar', errorBody: 'Bitte versuche es gleich noch einmal.', retry: 'Erneut versuchen', close: 'Schließen',
  },
  fr: {
    complete: 'Évaluation terminée', result: 'Votre résultat', resultLabels: { probably_not_love_yet: 'Probablement pas encore de l’amour', emotionally_interested: 'Curiosité & intérêt émotionnel', strong_attraction: 'Forte attirance', falling_in_love: 'Vous êtes peut-être en train de tomber amoureux·se', deeply_in_love: 'Lien émotionnel profond' }, scoreNote: 'Vos réponses correspondent le mieux à cette étape de connexion émotionnelle.', qualifiers: ['Plus qu’un simple score', 'Un schéma, pas un diagnostic', 'Une part d’incertitude peut rester'], why: 'Pourquoi ce résultat vous correspond', whyIntro: 'Voici les trois signaux les plus forts de vos réponses.', profile: 'Votre profil amoureux', profileNote: 'Cinq dimensions offrent une image plus claire qu’un score global.', strongest: 'Signal le plus fort', growth: 'Zone à approfondir', dimensions: { emotionalConnection: 'Connexion émotionnelle', attachmentLonging: 'Attachement & manque', acceptanceCare: 'Acceptation & attention', futureOrientation: 'Projection dans l’avenir', emotionalSecurity: 'Sécurité émotionnelle' }, signals: { emotionalConnection: 'Cette personne semble présente dans vos pensées et émotions quotidiennes.', attachmentLonging: 'La distance et les retrouvailles ont un réel poids émotionnel pour vous.', acceptanceCare: 'Vos réponses indiquent que vous vous souciez de la personne, pas seulement de ce qu’elle vous fait ressentir.', futureOrientation: 'Vous incluez naturellement cette personne lorsque vous imaginez la suite.', emotionalSecurity: 'Cette connexion semble laisser de la place à l’authenticité, la stabilité et la confiance.' }, mix: 'À quoi ressemblent vos sentiments', mixNote: 'Indicateurs interprétatifs issus de vos réponses, pas des mesures médicales.', love: 'Amour', attachment: 'Attachement', infatuation: 'Idéalisation', insight: 'Votre principal éclairage relationnel', insightText: (a: string, b: string) => `${a} est votre signal le plus net, tandis que ${b} est moins développé. Cet écart compte : des sentiments réels peuvent coexister avec l’incertitude ou un besoin d’être rassuré·e.`, deeper: 'Votre résultat cache d’autres clés', deeperBody: 'Le score indique ce que vous pourriez ressentir. Le rapport explique pourquoi ce schéma existe et ce qui pourrait aider ensuite.', preview: ['Interprétation complète des cinq dimensions', 'Amour, idéalisation et attachement', 'Votre façon de vivre et montrer l’affection', 'Schéma de sécurité émotionnelle', 'Points aveugles et signaux positifs', 'Prochaines étapes personnalisées', 'Questions de réflexion'], included: 'Inclus', unlock: 'Débloquer mon rapport amoureux', retake: 'Refaire l’évaluation', copy: 'Copier le lien', copied: 'Lien copié', method: 'À propos du résultat', methodBody: 'Cette évaluation favorise l’introspection. Elle ne peut déterminer les sentiments d’autrui, poser un diagnostic ou remplacer un accompagnement professionnel.', modalTitle: 'Créer votre rapport amoureux', modalBody: 'Saisissez votre e-mail pour générer l’analyse approfondie. Il n’est pas transmis au fournisseur d’IA.', email: 'Adresse e-mail', placeholder: 'vous@exemple.fr', generate: 'Générer mon rapport', privacy: 'Vos réponses, et non votre e-mail, servent à l’analyse.', generatingTitle: 'Création de votre rapport amoureux', generatingBody: 'Cela prend généralement moins d’une minute. Gardez cette fenêtre ouverte.', progress: 'Génération de votre analyse personnalisée', readyTitle: 'Votre rapport est prêt', readyStatus: 'Génération terminée', readyBody: 'Votre rapport relationnel approfondi est prêt.', view: 'Voir mon rapport', errorTitle: 'Impossible de générer votre rapport', errorStatus: 'Rapport indisponible', errorBody: 'Veuillez réessayer dans un instant.', retry: 'Réessayer', close: 'Fermer',
  },
  es: {
    complete: 'Evaluación completada', result: 'Tu resultado', resultLabels: { probably_not_love_yet: 'Probablemente aún no es amor', emotionally_interested: 'Curiosidad e interés emocional', strong_attraction: 'Atracción intensa', falling_in_love: 'Puede que te estés enamorando', deeply_in_love: 'Vínculo emocional profundo' }, scoreNote: 'Tus respuestas encajan mejor con esta etapa de conexión emocional.', qualifiers: ['Más que una puntuación', 'Un patrón, no un diagnóstico', 'Puede quedar cierta incertidumbre'], why: 'Por qué este resultado encaja contigo', whyIntro: 'Estas son las tres señales más fuertes de tus respuestas.', profile: 'Tu perfil amoroso', profileNote: 'Cinco dimensiones ofrecen una imagen más clara que una sola puntuación.', strongest: 'Señal más fuerte', growth: 'Área para comprender mejor', dimensions: { emotionalConnection: 'Conexión emocional', attachmentLonging: 'Apego y añoranza', acceptanceCare: 'Aceptación y cuidado', futureOrientation: 'Orientación al futuro', emotionalSecurity: 'Seguridad emocional' }, signals: { emotionalConnection: 'Esta persona parece estar presente en tus pensamientos y emociones cotidianos.', attachmentLonging: 'La distancia y el reencuentro tienen un peso emocional real para ti.', acceptanceCare: 'Tus respuestas muestran cuidado por quien es, no solo por cómo te hace sentir.', futureOrientation: 'Incluyes de forma natural a esta persona cuando imaginas el futuro.', emotionalSecurity: 'La conexión parece dejar espacio para la autenticidad, la estabilidad y la confianza.' }, mix: 'Cómo se ven tus sentimientos', mixNote: 'Indicadores interpretativos basados en tus respuestas, no mediciones médicas.', love: 'Amor', attachment: 'Apego', infatuation: 'Idealización', insight: 'Tu principal hallazgo', insightText: (a: string, b: string) => `${a} es tu señal más clara, mientras que ${b} está menos desarrollada. Esta diferencia importa: los sentimientos reales pueden coexistir con incertidumbre o necesidad de confirmación.`, deeper: 'Hay más detrás de tu resultado', deeperBody: 'La puntuación indica qué podrías sentir. El informe explica por qué aparece este patrón y qué puede ayudarte.', preview: ['Interpretación de las cinco dimensiones', 'Amor, idealización y apego', 'Cómo experimentas y expresas el afecto', 'Patrón de seguridad emocional', 'Puntos ciegos y señales positivas', 'Próximos pasos personalizados', 'Preguntas de reflexión'], included: 'Incluido', unlock: 'Desbloquear mi informe amoroso', retake: 'Repetir evaluación', copy: 'Copiar enlace', copied: 'Enlace copiado', method: 'Sobre este resultado', methodBody: 'Esta evaluación apoya la autorreflexión. No determina los sentimientos de otra persona, no diagnostica y no sustituye el apoyo profesional.', modalTitle: 'Crear tu informe amoroso', modalBody: 'Introduce tu correo para generar el análisis. No se envía al proveedor de IA.', email: 'Correo electrónico', placeholder: 'tu@ejemplo.com', generate: 'Generar mi informe', privacy: 'Para el análisis se usan tus respuestas, no tu correo.', generatingTitle: 'Creando tu informe amoroso', generatingBody: 'Normalmente tarda menos de un minuto. Mantén esta ventana abierta.', progress: 'Generando tu análisis personalizado', readyTitle: 'Tu informe está listo', readyStatus: 'Generación completada', readyBody: 'Tu informe relacional detallado está listo.', view: 'Ver mi informe', errorTitle: 'No se pudo generar tu informe', errorStatus: 'Informe no disponible', errorBody: 'Inténtalo de nuevo en un momento.', retry: 'Intentar de nuevo', close: 'Cerrar',
  },
  ru: {
    complete: 'Оценка завершена', result: 'Ваш результат', resultLabels: { probably_not_love_yet: 'Вероятно, это ещё не любовь', emotionally_interested: 'Интерес и эмоциональное любопытство', strong_attraction: 'Сильное влечение', falling_in_love: 'Возможно, вы влюбляетесь', deeply_in_love: 'Глубокая эмоциональная связь' }, scoreNote: 'Ваши ответы больше всего соответствуют этому этапу эмоциональной близости.', qualifiers: ['Больше, чем просто балл', 'Паттерн, а не диагноз', 'Неопределённость допустима'], why: 'Почему этот результат вам подходит', whyIntro: 'Три самых сильных сигнала в ваших ответах.', profile: 'Ваш профиль чувств', profileNote: 'Пять измерений дают более ясную картину, чем один общий балл.', strongest: 'Самый сильный сигнал', growth: 'Область для более глубокого понимания', dimensions: { emotionalConnection: 'Эмоциональная связь', attachmentLonging: 'Привязанность и тоска', acceptanceCare: 'Принятие и забота', futureOrientation: 'Ориентация на будущее', emotionalSecurity: 'Эмоциональная безопасность' }, signals: { emotionalConnection: 'Этот человек заметно присутствует в ваших повседневных мыслях и чувствах.', attachmentLonging: 'Расстояние и встречи имеют для вас настоящий эмоциональный вес.', acceptanceCare: 'Ответы говорят о заботе о самом человеке, а не только о собственных ощущениях.', futureOrientation: 'Вы естественно включаете этого человека в представления о будущем.', emotionalSecurity: 'Связь оставляет место для искренности, стабильности и доверия.' }, mix: 'Как выглядят ваши чувства', mixNote: 'Интерпретационные показатели по ответам, а не медицинские измерения.', love: 'Любовь', attachment: 'Привязанность', infatuation: 'Идеализация', insight: 'Главный вывод о ваших чувствах', insightText: (a: string, b: string) => `${a} — ваш самый ясный сигнал, а ${b} развита слабее. Этот разрыв важен: реальные чувства могут сочетаться с неопределённостью или потребностью в подтверждении.`, deeper: 'За результатом скрывается больше', deeperBody: 'Балл показывает, что вы можете чувствовать. Отчёт объясняет причины паттерна и возможные следующие шаги.', preview: ['Полный разбор пяти измерений', 'Любовь, идеализация и привязанность', 'Как вы переживаете и выражаете заботу', 'Паттерн эмоциональной безопасности', 'Слепые зоны и позитивные признаки', 'Персональные следующие шаги', 'Вопросы для размышления'], included: 'Включено', unlock: 'Открыть личный отчёт о чувствах', retake: 'Пройти тест снова', copy: 'Скопировать ссылку', copied: 'Ссылка скопирована', method: 'Об этом результате', methodBody: 'Тест предназначен для саморефлексии. Он не определяет чувства другого человека, не ставит диагнозов и не заменяет профессиональную помощь.', modalTitle: 'Создать личный отчёт о чувствах', modalBody: 'Введите e-mail для подробного анализа. Адрес не передаётся поставщику ИИ.', email: 'E-mail', placeholder: 'you@example.com', generate: 'Создать отчёт', privacy: 'Для анализа используются ответы, а не ваш e-mail.', generatingTitle: 'Создаём ваш отчёт', generatingBody: 'Обычно это занимает меньше минуты. Не закрывайте окно.', progress: 'Создаём персональный анализ', readyTitle: 'Отчёт готов', readyStatus: 'Создание завершено', readyBody: 'Ваш подробный отчёт готов к просмотру.', view: 'Посмотреть отчёт', errorTitle: 'Не удалось создать отчёт', errorStatus: 'Отчёт недоступен', errorBody: 'Попробуйте ещё раз через минуту.', retry: 'Повторить', close: 'Закрыть',
  },
}

const reportModalCopy = {
  en: {
    title: 'Your complete relationship insight report',
    intro: 'Go beyond your score with a personalized report covering:',
    emailPrompt: 'Enter your email to receive the full report.',
    action: 'Get My Full Report',
    privacy: 'No spam. No newsletter. One report only.',
  },
  de: {
    title: 'Dein vollständiger persönlicher Liebesbericht',
    intro: 'Gehe über den Punktwert hinaus mit einem persönlichen Bericht über:',
    emailPrompt: 'Gib deine E-Mail-Adresse ein, um den vollständigen Bericht zu erhalten.',
    action: 'Vollständigen Bericht erhalten',
    privacy: 'Kein Spam. Kein Newsletter. Nur dieser Bericht.',
  },
  fr: {
    title: 'Votre rapport relationnel complet',
    intro: 'Allez au-delà du score avec un rapport personnalisé sur :',
    emailPrompt: 'Saisissez votre e-mail pour recevoir le rapport complet.',
    action: 'Obtenir mon rapport complet',
    privacy: 'Aucun spam. Aucune newsletter. Un seul rapport.',
  },
  es: {
    title: 'Tu informe completo sobre tus sentimientos',
    intro: 'Ve más allá de la puntuación con un informe personalizado sobre:',
    emailPrompt: 'Introduce tu correo para recibir el informe completo.',
    action: 'Obtener mi informe completo',
    privacy: 'Sin spam. Sin newsletter. Solo este informe.',
  },
  ru: {
    title: 'Ваш полный персональный отчёт о чувствах',
    intro: 'Больше, чем итоговый балл: персональный отчёт включает:',
    emailPrompt: 'Введите e-mail, чтобы получить полный отчёт.',
    action: 'Получить полный отчёт',
    privacy: 'Без спама. Без рассылок. Только один отчёт.',
  },
} satisfies Record<Locale, Record<string, string>>

export default function AmIInLoveResultsView({ locale, answers, completedAt, onRetake }: Props) {
  const router = useRouter()
  const t = copy[locale]
  const modalCopy = reportModalCopy[locale]
  const profile = useMemo(() => calculateLoveProfile(answers), [answers])
  const rankedDimensions = useMemo(() => loveProfileDimensionKeys
    .map((key) => ({ key, score: profile.dimensions[key] }))
    .sort((a, b) => b.score - a.score), [profile])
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
      const receiptStorageKey = `quiz-submission-receipt:am_i_in_love:${completedAt}`
      const savedReceipt = submissionReceipt.current || sessionStorage.getItem(receiptStorageKey)
      const response = await fetch('/api/am-i-in-love-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale, answers, completedAt, submissionReceipt: savedReceipt }),
        signal: controller.signal,
      })
      const payload = await response.json().catch(() => ({})) as {
        report?: AmIInLoveReport
        submissionReceipt?: string
      }
      if (typeof payload.submissionReceipt === 'string') {
        submissionReceipt.current = payload.submissionReceipt
        sessionStorage.setItem(receiptStorageKey, payload.submissionReceipt)
      }
      if (!response.ok) throw new Error('generation_failed')
      if (!payload.report) throw new Error('invalid_report')
      sessionStorage.setItem(amIInLoveReportStorageKey(locale), JSON.stringify({ report: payload.report, profile, answers, completedAt }))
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

  const resultTitle = t.resultLabels[profile.resultLevel as keyof typeof t.resultLabels]
  const topSignals = rankedDimensions.slice(0, 3)
  const progressText = String(Number(generationProgress.toFixed(1)))
  const dimensionLabel = (key: LoveProfileDimensionKey) => t.dimensions[key]

  return (
    <div className="am-love-result-page">
      <main className="am-love-result-shell max-w-5xl mx-auto px-4">
        <section className="am-love-result-hero">
          <div>
            <p className="result-eyebrow">{t.complete}</p>
            <p className="am-love-result-label">{t.result}</p>
            <h1>{resultTitle}</h1>
            <p>{t.scoreNote}</p>
            <div className="am-love-qualifiers">{t.qualifiers.map((item) => <span key={item}>{item}</span>)}</div>
          </div>
          <div className="am-love-score" aria-label={`${profile.overallScore} / 100`}>
            <strong>{profile.overallScore}</strong><span>/ 100</span><small>{resultTitle}</small>
          </div>
        </section>

        <section className="am-love-section">
          <p className="result-section-number">01</p><h2>{t.why}</h2><p className="am-love-section-intro">{t.whyIntro}</p>
          <div className="am-love-signal-grid">{topSignals.map(({ key }, index) => <article key={key}><span>{String(index + 1).padStart(2, '0')}</span><h3>{dimensionLabel(key)}</h3><p>{t.signals[key]}</p></article>)}</div>
        </section>

        <section className="am-love-section">
          <p className="result-section-number">02</p><h2>{t.profile}</h2><p className="am-love-section-intro">{t.profileNote}</p>
          <div className="am-love-profile-layout">
            <div className="am-love-profile-bars">{loveProfileDimensionKeys.map((key) => <div className="am-love-profile-row" key={key}><div><span>{dimensionLabel(key)}</span><strong>{profile.dimensions[key]}</strong></div><div><span style={{ width: `${profile.dimensions[key]}%` }} /></div></div>)}</div>
            <aside><div><span>{t.strongest}</span><strong>{dimensionLabel(profile.strongestDimension)}</strong></div><div><span>{t.growth}</span><strong>{dimensionLabel(profile.lowestDimension)}</strong></div></aside>
          </div>
        </section>

        <section className="am-love-section am-love-mix-section">
          <p className="result-section-number">03</p><h2>{t.mix}</h2><p className="am-love-section-intro">{t.mixNote}</p>
          <div className="am-love-mix-grid"><article><span>{t.love}</span><strong>{profile.emotionalMix.love}%</strong></article><article><span>{t.attachment}</span><strong>{profile.emotionalMix.attachment}%</strong></article><article><span>{t.infatuation}</span><strong>{profile.emotionalMix.infatuation}%</strong></article></div>
        </section>

        <section className="am-love-insight">
          <p className="result-section-number">04</p><h2>{t.insight}</h2><p>{t.insightText(dimensionLabel(profile.strongestDimension), dimensionLabel(profile.lowestDimension))}</p>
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
          <div><p className="result-section-number">05</p><h2>{t.deeper}</h2><p>{t.deeperBody}</p><button type="button" className="result-primary-button" onClick={() => setModalState('form')}>{t.unlock}<span aria-hidden="true">→</span></button></div>
          <div className="am-love-preview">{t.preview.map((item, index) => <div key={item}><span>{String(index + 1).padStart(2, '0')}</span><strong>{item}</strong><small>{t.included}</small></div>)}</div>
        </section>

        <div className="result-actions"><button type="button" onClick={onRetake}>{t.retake}</button><button type="button" onClick={copyLink}>{copied ? t.copied : t.copy}</button></div>
        <section className="result-methodology"><h2>{t.method}</h2><p>{t.methodBody}</p></section>
      </main>

      {modalState !== 'closed' && <div className="report-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && closeModal()}>
        <section className="report-modal" role="dialog" aria-modal="true" aria-labelledby="am-love-report-modal-title">
          <button type="button" className="report-modal-close" onClick={closeModal} aria-label={t.close}>×</button>
          {modalState === 'form' && <form className="report-access-form" onSubmit={submitReport}><p className="result-eyebrow">{t.deeper}</p><h2 id="am-love-report-modal-title">{modalCopy.title}</h2><p>{modalCopy.intro}</p><ul className="report-modal-benefits">{t.preview.slice(0, 5).map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul><label htmlFor="am-love-report-email">{modalCopy.emailPrompt}</label><input id="am-love-report-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder={t.placeholder} autoComplete="email" required maxLength={254} autoFocus /><button type="submit" className="result-primary-button">{modalCopy.action}<span aria-hidden="true">→</span></button><small>{modalCopy.privacy}</small></form>}
          {modalState === 'generating' && <div className="report-generating" aria-live="polite"><h2 id="am-love-report-modal-title">{t.generatingTitle}</h2><p>{t.generatingBody}</p><div className="report-progress"><div className="report-progress-heading"><span>{t.progress}</span><strong>{progressText}%</strong></div><div className="report-progress-track" role="progressbar" aria-label={t.progress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={generationProgress}><span className="report-progress-value" style={{ width: `${generationProgress}%` }} /></div></div></div>}
          {modalState === 'ready' && <div className="report-modal-message" aria-live="polite"><p className="result-eyebrow">{t.readyStatus}</p><h2 id="am-love-report-modal-title">{t.readyTitle}</h2><p>{t.readyBody}</p><button type="button" className="result-primary-button" onClick={() => router.push(buildPath('/am-i-in-love-report'))}>{t.view}</button></div>}
          {modalState === 'error' && <div className="report-modal-message" role="alert"><p className="result-eyebrow">{t.errorStatus}</p><h2 id="am-love-report-modal-title">{t.errorTitle}</h2><p>{t.errorBody}</p><button type="button" className="result-primary-button" onClick={() => void generateReport()}>{t.retry}</button></div>}
        </section>
      </div>}
    </div>
  )
}
