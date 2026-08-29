'use client'

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Locale } from '@/i18n/config'
import type { CrushQuizResult } from '@/lib/crushQuizData'
import {
  crushReportStorageKey,
  crushSignalDimensionKeys,
  calculateCrushProfile,
  type CrushAnswer,
  type CrushProfile,
  type CrushReport,
  type CrushSignalDimensionKey,
} from '@/lib/crushReport'
import {
  getNextReportProgress,
  REPORT_PROGRESS_START,
} from '@/lib/loveLanguageReport'

type Props = {
  locale: Locale
  answers: CrushAnswer[]
  completedAt: string
  results: Record<string, CrushQuizResult>
  onRetake: () => void
}

const copy = {
  en: {
    complete: 'Assessment complete', result: 'Your result', scoreLabel: 'Interest Signal Score', scoreNote: 'Your answers show a relative pattern of possible interest — not a probability.', scaleNote: '0 Unlikely · 25 Mixed · 50 Possible · 75 Strong · 100',
    signals: 'Their Signals', signalsNote: 'Six dimensions of their behavior, based on what you observed.', strongest: 'Strongest signal', questionMark: 'Biggest question',
    suggest: 'What Your Answers Suggest', why: 'Why They Might Like You', whyIntro: 'The three clearest signals in your answers.',
    stillUnclear: 'But Are They Actually Attracted to You — or Just Friendly?', unclearNote: 'Some of their behaviors could mean either. The full report decodes which ones lean toward attraction.',
    lockedAttraction: 'Attraction vs. Friendship Analysis', lockedAttractionBody: 'See which of their behaviors point toward attraction — and which are probably just friendliness.',
    lockedSeeYou: 'How They May See You', lockedSeeYouBody: 'Comfort, curiosity, attraction, trust and intent — how they may read you.',
    lockedHolding: 'What’s Holding Things Back', lockedHoldingBody: 'Why their interest isn’t obvious yet, based on your interaction pattern.',
    lockedNextStep: 'Your Personalized Next Step', lockedNextStepBody: 'The best next move for your specific situation, plus what to watch for next.',
    unlockEyebrow: 'Decode their signals', unlockTitle: 'Know what their signals actually mean', unlockBody: 'Your score says there are signs. The full report explains which behaviors point to attraction, which are just friendly, and your best next move.', preview: ['Full six-dimension signal analysis', 'Attraction vs. friendship breakdown', 'Your 3 strongest positive signals', 'Mixed & confusing signals explained', 'How they may see you', 'What’s holding things back', 'Your best next move + what to watch for'], included: 'Included',
    unlock: 'Unlock My Full Crush Report', retake: 'Retake assessment', copyLink: 'Copy result link', copied: 'Link copied', method: 'About this result', methodBody: 'This assessment supports self-reflection based on observed behavior. It cannot read another person’s mind or guarantee their feelings. The only way to know for sure is honest communication.',
    dimensions: { attention: 'Attention', communication: 'Communication', initiative: 'Initiative', emotionalConnection: 'Emotional Connection', flirting: 'Flirting', consistency: 'Consistency' },
    levels: { strong: 'Strong', positive: 'Positive', moderate: 'Moderate', mixed: 'Mixed', low: 'Low' },
    signalsCopy: { attention: 'They give you more personal attention than ordinary politeness would suggest.', communication: 'They keep conversations going and respond in ways that feel engaged.', initiative: 'They make some effort to stay connected — it may not always be obvious.', emotionalConnection: 'There is an emotional openness between you that goes beyond small talk.', flirting: 'Some of their behavior may carry flirtatious intent — or may not.', consistency: 'Their signals appear repeatedly rather than in isolated moments.' },
    modalTitle: 'Your complete crush signals report', modalIntro: 'A personalized decode of their behavior, including:', emailPrompt: 'Enter your email to receive the full report.', action: 'Get My Full Report', privacy: 'No spam. No newsletter. One report only.',
    email: 'Email address', placeholder: 'you@example.com', generate: 'Generate My Report', privacyNote: 'Your email and quiz snapshot are saved for report delivery; only your answers are used by the AI.', generatingTitle: 'Creating your crush signals report', generatingBody: 'This usually takes less than a minute. Please keep this window open.', progress: 'Generating your personalized report', readyTitle: 'Your report is ready', readyStatus: 'Generation complete', readyBody: 'Your personalized crush signals report is ready to read.', view: 'View My Report', errorTitle: "Couldn't generate your report", errorStatus: 'Report unavailable', errorBody: 'Please try again in a moment.', retry: 'Try again', close: 'Close',
  },
  de: {
    complete: 'Auswertung abgeschlossen', result: 'Dein Ergebnis', scoreLabel: 'Interesse-Signalwert', scoreNote: 'Deine Antworten zeigen ein relatives Muster möglichen Interesses – keine Wahrscheinlichkeit.', scaleNote: '0 Unwahrscheinlich · 25 Gemischt · 50 Möglich · 75 Stark · 100',
    signals: 'Ihre Signale', signalsNote: 'Sechs Dimensionen ihres Verhaltens, basierend auf deinen Beobachtungen.', strongest: 'Stärkstes Signal', questionMark: 'Größte Frage',
    suggest: 'Was deine Antworten nahelegen', why: 'Warum er/sie dich mögen könnte', whyIntro: 'Die drei klarsten Signale in deinen Antworten.',
    stillUnclear: 'Ist er/sie wirklich an dir interessiert – oder nur freundlich?', unclearNote: 'Manche Verhaltensweisen können beides bedeuten. Der Bericht entschlüsselt, welche Richtung sie zeigen.',
    lockedAttraction: 'Anziehung-vs.-Freundschaft-Analyse', lockedAttractionBody: 'Sieh, welche Verhaltensweisen auf Anziehung deuten – und welche einfach Freundlichkeit sind.',
    lockedSeeYou: 'Wie er/sie dich vielleicht sieht', lockedSeeYouBody: 'Geborgenheit, Neugier, Anziehung, Vertrauen und Absicht – so könnte er/sie dich lesen.',
    lockedHolding: 'Was die Sache unklar macht', lockedHoldingBody: 'Warum ihr Interesse noch nicht offensichtlich ist, basierend auf eurem Interaktionsmuster.',
    lockedNextStep: 'Dein persönlicher nächster Schritt', lockedNextStepBody: 'Der beste nächste Zug für deine Situation – plus worauf du achten solltest.',
    unlockEyebrow: 'Entschlüssele die Signale', unlockTitle: 'Verstehe, was die Signale wirklich bedeuten', unlockBody: 'Der Wert zeigt: Es gibt Zeichen. Der Bericht erklärt, welche Verhaltensweisen auf Anziehung deuten, welche nur freundlich sind – und was du als Nächstes tun kannst.', preview: ['Vollständige Analyse der sechs Dimensionen', 'Anziehung vs. Freundschaft', 'Deine 3 stärksten positiven Signale', 'Gemischte Signale erklärt', 'Wie er/sie dich sehen könnte', 'Was die Sache unklar macht', 'Dein bester nächster Schritt + Ausblick'], included: 'Enthalten',
    unlock: 'Vollständigen Bericht freischalten', retake: 'Test wiederholen', copyLink: 'Ergebnislink kopieren', copied: 'Link kopiert', method: 'Über dieses Ergebnis', methodBody: 'Diese Auswertung dient der Selbstreflexion anhand beobachteten Verhaltens. Sie kann keine Gedanken lesen oder Gefühle garantieren. Sicherheit gibt nur ein ehrliches Gespräch.',
    dimensions: { attention: 'Aufmerksamkeit', communication: 'Kommunikation', initiative: 'Initiative', emotionalConnection: 'Emotionale Verbindung', flirting: 'Flirten', consistency: 'Beständigkeit' },
    levels: { strong: 'Stark', positive: 'Positiv', moderate: 'Mäßig', mixed: 'Gemischt', low: 'Niedrig' },
    signalsCopy: { attention: 'Er/sie schenkt dir mehr persönliche Aufmerksamkeit, als gewöhnliche Höflichkeit vermuten ließe.', communication: 'Er/sie hält Gespräche am Laufen und antwortet engagiert.', initiative: 'Er/sie zeigt etwas Einsatz, in Kontakt zu bleiben – nicht immer offensichtlich.', emotionalConnection: 'Zwischen euch gibt es eine emotionale Offenheit über Smalltalk hinaus.', flirting: 'Manches Verhalten könnte flirtende Absicht tragen – oder auch nicht.', consistency: 'Die Signale zeigen sich wiederholt statt nur in einzelnen Momenten.' },
    modalTitle: 'Dein vollständiger Schwarm-Signale-Bericht', modalIntro: 'Eine persönliche Entschlüsselung des Verhaltens, inklusive:', emailPrompt: 'Gib deine E-Mail-Adresse ein, um den vollständigen Bericht zu erhalten.', action: 'Vollständigen Bericht erhalten', privacy: 'Kein Spam. Kein Newsletter. Nur dieser Bericht.',
    email: 'E-Mail-Adresse', placeholder: 'du@beispiel.de', generate: 'Bericht erstellen', privacyNote: 'E-Mail und Antworten werden für die Bereitstellung gespeichert; die KI verwendet nur die Antworten.', generatingTitle: 'Dein Bericht wird erstellt', generatingBody: 'Das dauert meist weniger als eine Minute. Bitte halte das Fenster geöffnet.', progress: 'Persönlicher Bericht wird erstellt', readyTitle: 'Dein Bericht ist fertig', readyStatus: 'Erstellung abgeschlossen', readyBody: 'Dein persönlicher Schwarm-Bericht ist bereit.', view: 'Bericht ansehen', errorTitle: 'Der Bericht konnte nicht erstellt werden', errorStatus: 'Bericht nicht verfügbar', errorBody: 'Bitte versuche es gleich noch einmal.', retry: 'Erneut versuchen', close: 'Schließen',
  },
  fr: {
    complete: 'Évaluation terminée', result: 'Votre résultat', scoreLabel: 'Score de signal d’intérêt', scoreNote: 'Vos réponses montrent un schéma relatif d’intérêt possible — pas une probabilité.', scaleNote: '0 Peu probable · 25 Mitigé · 50 Possible · 75 Marqué · 100',
    signals: 'Ses signaux', signalsNote: 'Six dimensions de son comportement, d’après vos observations.', strongest: 'Signal le plus fort', questionMark: 'Plus grande question',
    suggest: 'Ce que vos réponses suggèrent', why: 'Pourquoi cette personne pourrait vous apprécier', whyIntro: 'Les trois signaux les plus nets de vos réponses.',
    stillUnclear: 'Est-elle vraiment attirée par vous — ou simplement amicale ?', unclearNote: 'Certains comportements peuvent signifier les deux. Le rapport décode vers quoi ils penchent.',
    lockedAttraction: 'Analyse attraction vs. amitié', lockedAttractionBody: 'Découvrez quels comportements pointent vers l’attraction — et lesquels relèvent de l’amitié.',
    lockedSeeYou: 'Comment cette personne peut vous percevoir', lockedSeeYouBody: 'Confort, curiosité, attirance, confiance et intention — sa lecture possible de vous.',
    lockedHolding: 'Ce qui rend la situation peu claire', lockedHoldingBody: 'Pourquoi son intérêt n’est pas encore évident, selon votre schéma d’interaction.',
    lockedNextStep: 'Votre prochaine étape personnalisée', lockedNextStepBody: 'Le meilleur prochain pas pour votre situation, et ce qu’il faut observer ensuite.',
    unlockEyebrow: 'Décodez les signaux', unlockTitle: 'Sachez ce que ses signaux signifient vraiment', unlockBody: 'Le score montre des signes. Le rapport explique quels comportements évoquent une attirance, lesquels sont simplement amicaux, et votre meilleur prochain pas.', preview: ['Analyse complète des six dimensions', 'Attraction vs. amitié', 'Vos 3 signaux positifs les plus forts', 'Signaux mitigés expliqués', 'Comment cette personne peut vous voir', 'Ce qui freine la situation', 'Votre meilleur prochain pas + à surveiller'], included: 'Inclus',
    unlock: 'Débloquer mon rapport complet', retake: 'Refaire l’évaluation', copyLink: 'Copier le lien', copied: 'Lien copié', method: 'À propos de ce résultat', methodBody: 'Cette évaluation favorise la réflexion personnelle à partir de comportements observés. Elle ne lit pas dans les pensées d’autrui et ne garantit aucun sentiment. Seule une communication honnête apporte la certitude.',
    dimensions: { attention: 'Attention', communication: 'Communication', initiative: 'Initiative', emotionalConnection: 'Connexion émotionnelle', flirting: 'Flirt', consistency: 'Régularité' },
    levels: { strong: 'Marqué', positive: 'Positif', moderate: 'Modéré', mixed: 'Mitigé', low: 'Faible' },
    signalsCopy: { attention: 'Cette personne vous accorde plus d’attention personnelle que la simple politesse ne le suggère.', communication: 'Elle fait durer les conversations et répond avec engagement.', initiative: 'Elle fait quelques efforts pour rester en contact — pas toujours de façon évidente.', emotionalConnection: 'Une ouverture émotionnelle existe entre vous, au-delà de la conversation légère.', flirting: 'Certains comportements peuvent être flirteux — ou pas.', consistency: 'Ses signaux se répètent plutôt qu’apparaître de façon isolée.' },
    modalTitle: 'Votre rapport complet sur les signaux', modalIntro: 'Un décryptage personnalisé de son comportement, incluant :', emailPrompt: 'Saisissez votre e-mail pour recevoir le rapport complet.', action: 'Obtenir mon rapport complet', privacy: 'Aucun spam. Aucune newsletter. Un seul rapport.',
    email: 'Adresse e-mail', placeholder: 'vous@exemple.fr', generate: 'Générer mon rapport', privacyNote: 'L’e-mail et les réponses sont enregistrés pour la remise du rapport ; l’IA utilise uniquement les réponses.', generatingTitle: 'Création de votre rapport', generatingBody: 'Cela prend généralement moins d’une minute. Gardez cette fenêtre ouverte.', progress: 'Génération de votre rapport personnalisé', readyTitle: 'Votre rapport est prêt', readyStatus: 'Génération terminée', readyBody: 'Votre rapport personnalisé est prêt à lire.', view: 'Voir mon rapport', errorTitle: 'Impossible de générer le rapport', errorStatus: 'Rapport indisponible', errorBody: 'Veuillez réessayer dans un instant.', retry: 'Réessayer', close: 'Fermer',
  },
  es: {
    complete: 'Evaluación completada', result: 'Tu resultado', scoreLabel: 'Puntuación de señal de interés', scoreNote: 'Tus respuestas muestran un patrón relativo de posible interés — no una probabilidad.', scaleNote: '0 Poco probable · 25 Mixto · 50 Posible · 75 Fuerte · 100',
    signals: 'Sus señales', signalsNote: 'Seis dimensiones de su comportamiento, según lo que observaste.', strongest: 'Señal más fuerte', questionMark: 'Mayor interrogante',
    suggest: 'Lo que sugieren tus respuestas', why: 'Por qué podría gustarte a esta persona', whyIntro: 'Las tres señales más claras de tus respuestas.',
    stillUnclear: '¿Siente atracción por ti — o solo es amistad?', unclearNote: 'Algunos comportamientos pueden significar ambas cosas. El informe descifra hacia cuál se inclinan.',
    lockedAttraction: 'Análisis de atracción vs. amistad', lockedAttractionBody: 'Descubre qué comportamientos apuntan a la atracción — y cuáles son solo amistad.',
    lockedSeeYou: 'Cómo puede verte', lockedSeeYouBody: 'Comodidad, curiosidad, atracción, confianza e intención — su posible lectura de ti.',
    lockedHolding: 'Qué mantiene la duda', lockedHoldingBody: 'Por qué su interés aún no es obvio, según tu patrón de interacción.',
    lockedNextStep: 'Tu próximo paso personalizado', lockedNextStepBody: 'El mejor movimiento para tu situación, además de qué observar después.',
    unlockEyebrow: 'Descifra sus señales', unlockTitle: 'Sabe lo que sus señales significan', unlockBody: 'La puntuación indica que hay señales. El informe explica qué comportamientos apuntan a la atracción, cuáles son solo amistad y cuál es tu mejor próximo paso.', preview: ['Análisis completo de las seis dimensiones', 'Atracción vs. amistad', 'Tus 3 señales positivas más fuertes', 'Señales mixtas explicadas', 'Cómo puede verte', 'Qué mantiene la duda', 'Tu mejor próximo paso + qué observar'], included: 'Incluido',
    unlock: 'Desbloquear mi informe completo', retake: 'Repetir evaluación', copyLink: 'Copiar enlace', copied: 'Enlace copiado', method: 'Sobre este resultado', methodBody: 'Esta evaluación apoya la autorreflexión a partir de conductas observadas. No puede leer la mente de otra persona ni garantizar sus sentimientos. La única certeza viene de la comunicación honesta.',
    dimensions: { attention: 'Atención', communication: 'Comunicación', initiative: 'Iniciativa', emotionalConnection: 'Conexión emocional', flirting: 'Coqueteo', consistency: 'Constancia' },
    levels: { strong: 'Fuerte', positive: 'Positivo', moderate: 'Moderado', mixed: 'Mixto', low: 'Bajo' },
    signalsCopy: { attention: 'Te dedica más atención personal de lo que sugeriría la simple cortesía.', communication: 'Mantiene las conversaciones activas y responde con implicación.', initiative: 'Hace cierto esfuerzo por mantener el contacto — no siempre de forma evidente.', emotionalConnection: 'Hay una apertura emocional entre ustedes que va más allá de la charla superficial.', flirting: 'Algunos comportamientos podrían ser coquetos — o no.', consistency: 'Sus señales se repiten en lugar de aparecer de forma aislada.' },
    modalTitle: 'Tu informe completo de señales', modalIntro: 'Un descifrado personalizado de su comportamiento, que incluye:', emailPrompt: 'Introduce tu correo para recibir el informe completo.', action: 'Obtener mi informe completo', privacy: 'Sin spam. Sin newsletter. Solo este informe.',
    email: 'Correo electrónico', placeholder: 'tu@ejemplo.com', generate: 'Generar mi informe', privacyNote: 'El correo y las respuestas se guardan para entregar el informe; la IA usa solo las respuestas.', generatingTitle: 'Creando tu informe de señales', generatingBody: 'Normalmente tarda menos de un minuto. Mantén esta ventana abierta.', progress: 'Generando tu informe personalizado', readyTitle: 'Tu informe está listo', readyStatus: 'Generación completada', readyBody: 'Tu informe personalizado está listo para leer.', view: 'Ver mi informe', errorTitle: 'No se pudo generar el informe', errorStatus: 'Informe no disponible', errorBody: 'Inténtalo de nuevo en un momento.', retry: 'Intentar de nuevo', close: 'Cerrar',
  },
  ru: {
    complete: 'Оценка завершена', result: 'Ваш результат', scoreLabel: 'Индекс сигналов интереса', scoreNote: 'Ваши ответы показывают относительную картину возможного интереса — это не вероятность.', scaleNote: '0 Маловероятно · 25 Неоднозначно · 50 Возможно · 75 Ярко · 100',
    signals: 'Его/её сигналы', signalsNote: 'Шесть измерений поведения по вашим наблюдениям.', strongest: 'Самый сильный сигнал', questionMark: 'Главный вопрос',
    suggest: 'О чём говорят ваши ответы', why: 'Почему этот человек может к вам симпатизировать', whyIntro: 'Три самых ясных сигнала в ваших ответах.',
    stillUnclear: 'Испытывает ли этот человек влечение — или это просто дружба?', unclearNote: 'Некоторые поведенческие сигналы могут означать и то, и другое. Отчёт расшифрует, куда они склоняются.',
    lockedAttraction: 'Анализ: влечение или дружба', lockedAttractionBody: 'Узнайте, какие поведенческие сигналы указывают на влечение, а какие — просто на дружелюбие.',
    lockedSeeYou: 'Как этот человек может вас воспринимать', lockedSeeYouBody: 'Комфорт, любопытство, влечение, доверие и намерение — каким вы можете ему казаться.',
    lockedHolding: 'Что мешает ясности', lockedHoldingBody: 'Почему его/её интерес пока неочевиден, исходя из вашей модели взаимодействия.',
    lockedNextStep: 'Ваш персональный следующий шаг', lockedNextStepBody: 'Лучший следующий шаг для вашей ситуации и на что обратить внимание дальше.',
    unlockEyebrow: 'Расшифруйте сигналы', unlockTitle: 'Поймите, что значат его/её сигналы', unlockBody: 'Балл показывает: признаки есть. Отчёт объяснит, какие поведенческие сигналы говорят о влечении, какие — лишь о дружбе, и каков ваш лучший следующий шаг.', preview: ['Полный разбор шести измерений', 'Влечение против дружбы', 'Ваши 3 самых сильных сигнала', 'Разбор неоднозначных сигналов', 'Как этот человек может вас видеть', 'Что мешает ясности', 'Лучший следующий шаг + за чем следить'], included: 'Включено',
    unlock: 'Открыть полный отчёт', retake: 'Пройти тест снова', copyLink: 'Скопировать ссылку', copied: 'Ссылка скопирована', method: 'Об этом результате', methodBody: 'Эта оценка поддерживает саморефлексию на основе наблюдаемого поведения. Она не читает мысли и не гарантирует чужие чувства. Уверенность даёт только честный разговор.',
    dimensions: { attention: 'Внимание', communication: 'Общение', initiative: 'Инициатива', emotionalConnection: 'Эмоциональная связь', flirting: 'Флирт', consistency: 'Постоянство' },
    levels: { strong: 'Ярко', positive: 'Позитивно', moderate: 'Умеренно', mixed: 'Неоднозначно', low: 'Слабо' },
    signalsCopy: { attention: 'Этот человек уделяет вам больше личного внимания, чем предполагает обычная вежливость.', communication: 'Он/она поддерживает разговор и отвечает вовлечённо.', initiative: 'Прилагаются некоторые усилия, чтобы сохранять связь — не всегда заметные.', emotionalConnection: 'Между вами есть эмоциональная открытость, выходящая за рамки светской беседы.', flirting: 'Некоторые поведенческие сигналы могут быть флиртом — а могут и не быть.', consistency: 'Сигналы повторяются, а не появляются изредка.' },
    modalTitle: 'Ваш полный отчёт о сигналах', modalIntro: 'Персональная расшифровка поведения, включая:', emailPrompt: 'Введите e-mail, чтобы получить полный отчёт.', action: 'Получить полный отчёт', privacy: 'Без спама. Без рассылок. Только один отчёт.',
    email: 'E-mail', placeholder: 'you@example.com', generate: 'Создать отчёт', privacyNote: 'E-mail и ответы сохраняются для доставки отчёта; ИИ использует только ответы.', generatingTitle: 'Создаём ваш отчёт о сигналах', generatingBody: 'Обычно это занимает меньше минуты. Не закрывайте окно.', progress: 'Создаём персональный отчёт', readyTitle: 'Отчёт готов', readyStatus: 'Создание завершено', readyBody: 'Ваш персональный отчёт готов к чтению.', view: 'Посмотреть отчёт', errorTitle: 'Не удалось создать отчёт', errorStatus: 'Отчёт недоступен', errorBody: 'Попробуйте ещё раз через минуту.', retry: 'Повторить', close: 'Закрыть',
  },
} as const

function levelLabel(score: number, levels: { strong: string; positive: string; moderate: string; mixed: string; low: string }) {
  if (score >= 75) return levels.strong
  if (score >= 60) return levels.positive
  if (score >= 45) return levels.moderate
  if (score >= 30) return levels.mixed
  return levels.low
}

export default function CrushResultsView({ locale, answers, completedAt, results, onRetake }: Props) {
  const router = useRouter()
  const t = copy[locale]
  const profile = useMemo<CrushProfile>(() => calculateCrushProfile(answers), [answers])
  const rankedDimensions = useMemo(() => crushSignalDimensionKeys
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
      const receiptStorageKey = `quiz-submission-receipt:crush:${completedAt}`
      const savedReceipt = submissionReceipt.current || sessionStorage.getItem(receiptStorageKey)
      const response = await fetch('/api/crush-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale, answers, completedAt, submissionReceipt: savedReceipt }),
        signal: controller.signal,
      })
      const payload = await response.json().catch(() => ({})) as {
        report?: CrushReport
        submissionReceipt?: string
      }
      if (typeof payload.submissionReceipt === 'string') {
        submissionReceipt.current = payload.submissionReceipt
        sessionStorage.setItem(receiptStorageKey, payload.submissionReceipt)
      }
      if (!response.ok) throw new Error('generation_failed')
      if (!payload.report) throw new Error('invalid_report')
      sessionStorage.setItem(crushReportStorageKey(locale), JSON.stringify({ report: payload.report, profile, answers, completedAt }))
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

  const result = results[profile.resultLevel]
  const resultTitle = result?.title ?? profile.resultLevel
  const resultDescription = result?.description ?? ''
  const topSignals = rankedDimensions.slice(0, 3)
  const progressText = String(Number(generationProgress.toFixed(1)))
  const dimensionLabel = (key: CrushSignalDimensionKey) => t.dimensions[key]

  const lockedModules = [
    { icon: '💛', title: t.lockedAttraction, body: t.lockedAttractionBody },
    { icon: '👀', title: t.lockedSeeYou, body: t.lockedSeeYouBody },
    { icon: '🤔', title: t.lockedHolding, body: t.lockedHoldingBody },
    { icon: '🎯', title: t.lockedNextStep, body: t.lockedNextStepBody },
  ]

  return (
    <div className="am-love-result-page">
      <main className="am-love-result-shell max-w-5xl mx-auto px-4">
        <section className="am-love-result-hero">
          <div>
            <p className="result-eyebrow">{t.complete}</p>
            <p className="am-love-result-label">{t.result}</p>
            <h1>{resultTitle}</h1>
            <p>{resultDescription}</p>
            <p className="result-summary">{t.scaleNote}</p>
          </div>
          <div className="am-love-score" aria-label={`${profile.interestScore} / 100`}>
            <strong>{profile.interestScore}</strong><span>/ 100</span><small>{t.scoreLabel}</small>
          </div>
        </section>

        <section className="am-love-section">
          <p className="result-section-number">01</p><h2>{t.signals}</h2><p className="am-love-section-intro">{t.signalsNote}</p>
          <div className="am-love-profile-layout">
            <div className="am-love-profile-bars">{crushSignalDimensionKeys.map((key) => <div className="am-love-profile-row" key={key}><div><span>{dimensionLabel(key)}</span><strong>{levelLabel(profile.dimensions[key], t.levels)}</strong></div><div><span style={{ width: `${profile.dimensions[key]}%` }} /></div></div>)}</div>
            <aside><div><span>{t.strongest}</span><strong>{dimensionLabel(profile.strongestDimension)}</strong></div><div><span>{t.questionMark}</span><strong>{dimensionLabel(profile.weakestDimension)}</strong></div></aside>
          </div>
        </section>

        <section className="am-love-section">
          <p className="result-section-number">02</p><h2>{t.suggest}</h2><p className="am-love-section-intro">{t.scoreNote}</p>
          <p className="am-love-section-intro" style={{ marginBottom: 0 }}>{resultDescription}</p>
        </section>

        <section className="am-love-section">
          <p className="result-section-number">03</p><h2>{t.why}</h2><p className="am-love-section-intro">{t.whyIntro}</p>
          <div className="am-love-signal-grid">{topSignals.map(({ key }, index) => <article key={key}><span>{String(index + 1).padStart(2, '0')}</span><h3>{dimensionLabel(key)}</h3><p>{t.signalsCopy[key]}</p></article>)}</div>
        </section>

        <section className="am-love-insight">
          <p className="result-section-number">04</p><h2>{t.stillUnclear}</h2><p>{t.unclearNote}</p>
          <div className="am-love-signal-grid">{lockedModules.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{item.body}</p></article>)}</div>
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
          <div><p className="result-section-number">05</p><h2>{t.unlockTitle}</h2><p>{t.unlockBody}</p><button type="button" className="result-primary-button" onClick={() => setModalState('form')}>{t.unlock}<span aria-hidden="true">→</span></button></div>
          <div className="am-love-preview">{t.preview.map((item, index) => <div key={item}><span>{String(index + 1).padStart(2, '0')}</span><strong>{item}</strong><small>{t.included}</small></div>)}</div>
        </section>

        <div className="result-actions"><button type="button" onClick={onRetake}>{t.retake}</button><button type="button" onClick={copyLink}>{copied ? t.copied : t.copyLink}</button></div>
        <section className="result-methodology"><h2>{t.method}</h2><p>{t.methodBody}</p></section>
      </main>

      {modalState !== 'closed' && <div className="report-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && closeModal()}>
        <section className="report-modal" role="dialog" aria-modal="true" aria-labelledby="crush-report-modal-title">
          <button type="button" className="report-modal-close" onClick={closeModal} aria-label={t.close}>×</button>
          {modalState === 'form' && <form className="report-access-form" onSubmit={submitReport}><p className="result-eyebrow">{t.unlockEyebrow}</p><h2 id="crush-report-modal-title">{t.modalTitle}</h2><p>{t.modalIntro}</p><ul className="report-modal-benefits">{t.preview.slice(0, 5).map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul><label htmlFor="crush-report-email">{t.emailPrompt}</label><input id="crush-report-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder={t.placeholder} autoComplete="email" required maxLength={254} autoFocus /><button type="submit" className="result-primary-button">{t.action}<span aria-hidden="true">→</span></button><small>{t.privacyNote}</small></form>}
          {modalState === 'generating' && <div className="report-generating" aria-live="polite"><h2 id="crush-report-modal-title">{t.generatingTitle}</h2><p>{t.generatingBody}</p><div className="report-progress"><div className="report-progress-heading"><span>{t.progress}</span><strong>{progressText}%</strong></div><div className="report-progress-track" role="progressbar" aria-label={t.progress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={generationProgress}><span className="report-progress-value" style={{ width: `${generationProgress}%` }} /></div></div></div>}
          {modalState === 'ready' && <div className="report-modal-message" aria-live="polite"><p className="result-eyebrow">{t.readyStatus}</p><h2 id="crush-report-modal-title">{t.readyTitle}</h2><p>{t.readyBody}</p><button type="button" className="result-primary-button" onClick={() => router.push(buildPath('/crush-report'))}>{t.view}</button></div>}
          {modalState === 'error' && <div className="report-modal-message" role="alert"><p className="result-eyebrow">{t.errorStatus}</p><h2 id="crush-report-modal-title">{t.errorTitle}</h2><p>{t.errorBody}</p><button type="button" className="result-primary-button" onClick={() => void generateReport()}>{t.retry}</button></div>}
        </section>
      </div>}
    </div>
  )
}
