'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Locale } from '@/i18n/config'
import {
  crushReportStorageKey,
  isCrushReport,
  type CrushAnswer,
  type CrushProfile,
  type CrushReport,
} from '@/lib/crushReport'

type StoredReport = {
  report: CrushReport
  profile: CrushProfile
  answers: CrushAnswer[]
}

const copy = {
  en: { report: 'Your Crush Signals Report', prepared: 'Prepared from your Does My Crush Like Me? assessment', score: 'Interest signal score', strongest: 'Strongest signal', print: 'Print or save as PDF', back: 'Back to basic results', missingTitle: 'Your crush signals report is not available yet', missingBody: 'Complete the assessment and generate your full report first.', takeQuiz: 'Take the assessment', executive: 'Your Overall Read', pattern: 'The central pattern', advice: 'The most useful focus now', signals: 'Full Signal Analysis', measures: 'What this measures', suggests: 'What your answers suggest', shows: 'How it shows up', watch: 'What to watch', attraction: 'Attraction or Just Friendly?', behavior: 'Behavior', moreLikely: 'More likely', overall: 'Overall pattern', strongestSignals: 'Your 3 Strongest Positive Signals', whyMatters: 'Why it matters', mixed: 'Signals That Make Things Less Clear', seeYou: 'How They May See You', holding: 'What’s Keeping This From Being Obvious?', next: 'Your Best Next Move', why: 'Why this matters', watchFor: '5 Signs to Watch Over the Next Few Interactions', ifRecur: 'If 2–3 signals keep recurring', ifOneSided: 'If effort stays mostly one-sided', verdict: 'Your Overall Read', dynamic: 'Most likely dynamic', biggest: 'Biggest question mark', bestMove: 'Best next move', reflection: 'Questions to Sit With', method: 'Method & Important Note', dimensions: { attention: 'Attention', communication: 'Communication', initiative: 'Initiative', emotionalConnection: 'Emotional Connection', flirting: 'Flirting', consistency: 'Consistency' } },
  de: { report: 'Dein Schwarm-Signale-Bericht', prepared: 'Erstellt aus deiner „Mag mein Schwarm mich?“-Auswertung', score: 'Interesse-Signalwert', strongest: 'Stärkstes Signal', print: 'Drucken oder als PDF speichern', back: 'Zurück zum Basisbericht', missingTitle: 'Dein Schwarm-Bericht ist noch nicht verfügbar', missingBody: 'Schließe zuerst den Test ab und erstelle deinen vollständigen Bericht.', takeQuiz: 'Test starten', executive: 'Dein Gesamtbild', pattern: 'Das zentrale Muster', advice: 'Der hilfreichste Fokus jetzt', signals: 'Vollständige Signalanalyse', measures: 'Was gemessen wird', suggests: 'Was deine Antworten nahelegen', shows: 'Wie es sich zeigt', watch: 'Worauf du achten kannst', attraction: 'Anziehung oder nur Freundschaft?', behavior: 'Verhalten', moreLikely: 'Wahrscheinlicher', overall: 'Gesamtmuster', strongestSignals: 'Deine 3 stärksten positiven Signale', whyMatters: 'Warum es wichtig ist', mixed: 'Signale, die für weniger Klarheit sorgen', seeYou: 'Wie er/sie dich vielleicht sieht', holding: 'Was die Sache unklar macht', next: 'Dein bester nächster Schritt', why: 'Warum das wichtig ist', watchFor: '5 Zeichen für die nächsten Begegnungen', ifRecur: 'Wenn 2–3 Signale sich wiederholen', ifOneSided: 'Wenn der Einsatz meist einseitig bleibt', verdict: 'Dein Gesamtbild', dynamic: 'Wahrscheinlichste Dynamik', biggest: 'Größte Frage', bestMove: 'Bester nächster Schritt', reflection: 'Fragen zum Nachdenken', method: 'Methode & wichtiger Hinweis', dimensions: { attention: 'Aufmerksamkeit', communication: 'Kommunikation', initiative: 'Initiative', emotionalConnection: 'Emotionale Verbindung', flirting: 'Flirten', consistency: 'Beständigkeit' } },
  fr: { report: 'Votre rapport sur les signaux', prepared: 'Préparé à partir de votre évaluation « Mon crush m’aime-t-il/elle ? »', score: 'Score de signal d’intérêt', strongest: 'Signal le plus fort', print: 'Imprimer ou enregistrer en PDF', back: 'Retour au rapport de base', missingTitle: 'Votre rapport n’est pas encore disponible', missingBody: 'Terminez d’abord l’évaluation et générez votre rapport complet.', takeQuiz: 'Faire l’évaluation', executive: 'Votre lecture d’ensemble', pattern: 'Le schéma central', advice: 'Le point d’attention le plus utile', signals: 'Analyse complète des signaux', measures: 'Ce que cela mesure', suggests: 'Ce que vos réponses suggèrent', shows: 'Comment cela se manifeste', watch: 'Point de vigilance', attraction: 'Attirance ou simple amitié ?', behavior: 'Comportement', moreLikely: 'Plus probable', overall: 'Schéma global', strongestSignals: 'Vos 3 signaux positifs les plus forts', whyMatters: 'Pourquoi c’est important', mixed: 'Signaux qui entretiennent le doute', seeYou: 'Comment cette personne peut vous percevoir', holding: 'Qu’est-ce qui empêche la clarté ?', next: 'Votre meilleur prochain pas', why: 'Pourquoi c’est important', watchFor: '5 signes à observer aux prochaines interactions', ifRecur: 'Si 2–3 signaux se répètent', ifOneSided: 'Si l’effort reste surtout à sens unique', verdict: 'Votre lecture d’ensemble', dynamic: 'Dynamique la plus probable', biggest: 'Plus grande question', bestMove: 'Meilleur prochain pas', reflection: 'Questions à méditer', method: 'Méthode & note importante', dimensions: { attention: 'Attention', communication: 'Communication', initiative: 'Initiative', emotionalConnection: 'Connexion émotionnelle', flirting: 'Flirt', consistency: 'Régularité' } },
  es: { report: 'Tu informe de señales', prepared: 'Preparado a partir de tu evaluación «¿Le gusto a mi crush?»', score: 'Puntuación de señal de interés', strongest: 'Señal más fuerte', print: 'Imprimir o guardar como PDF', back: 'Volver al informe básico', missingTitle: 'Tu informe aún no está disponible', missingBody: 'Completa primero la evaluación y genera tu informe completo.', takeQuiz: 'Hacer la evaluación', executive: 'Tu lectura general', pattern: 'El patrón central', advice: 'El enfoque más útil ahora', signals: 'Análisis completo de señales', measures: 'Qué mide', suggests: 'Qué sugieren tus respuestas', shows: 'Cómo se manifiesta', watch: 'Qué observar', attraction: '¿Atracción o solo amistad?', behavior: 'Comportamiento', moreLikely: 'Más probable', overall: 'Patrón general', strongestSignals: 'Tus 3 señales positivas más fuertes', whyMatters: 'Por qué importa', mixed: 'Señales que generan más dudas', seeYou: 'Cómo puede verte', holding: '¿Qué impide que sea obvio?', next: 'Tu mejor próximo paso', why: 'Por qué importa', watchFor: '5 señales a observar en las próximas interacciones', ifRecur: 'Si 2–3 señales se repiten', ifOneSided: 'Si el esfuerzo sigue siendo unilateral', verdict: 'Tu lectura general', dynamic: 'Dinámica más probable', biggest: 'Mayor interrogante', bestMove: 'Mejor próximo paso', reflection: 'Preguntas para reflexionar', method: 'Método y nota importante', dimensions: { attention: 'Atención', communication: 'Comunicación', initiative: 'Iniciativa', emotionalConnection: 'Conexión emocional', flirting: 'Coqueteo', consistency: 'Constancia' } },
  ru: { report: 'Ваш отчёт о сигналах', prepared: 'Подготовлено по результатам теста «Нравлюсь ли я своему объекту симпатии?»', score: 'Индекс сигналов интереса', strongest: 'Самый сильный сигнал', print: 'Распечатать или сохранить в PDF', back: 'Вернуться к базовому результату', missingTitle: 'Ваш отчёт пока недоступен', missingBody: 'Сначала пройдите тест и создайте полный отчёт.', takeQuiz: 'Пройти тест', executive: 'Общая картина', pattern: 'Центральный паттерн', advice: 'Самый полезный фокус сейчас', signals: 'Полный анализ сигналов', measures: 'Что измеряет', suggests: 'О чём говорят ответы', shows: 'Как это проявляется', watch: 'За чем следить', attraction: 'Влечение или просто дружба?', behavior: 'Поведение', moreLikely: 'Более вероятно', overall: 'Общий паттерн', strongestSignals: 'Ваши 3 самых сильных сигнала', whyMatters: 'Почему это важно', mixed: 'Сигналы, которые добавляют неясности', seeYou: 'Как этот человек может вас воспринимать', holding: 'Что мешает ясности?', next: 'Ваш лучший следующий шаг', why: 'Почему это важно', watchFor: '5 признаков в ближайших взаимодействиях', ifRecur: 'Если 2–3 сигнала повторяются', ifOneSided: 'Если усилия остаются в основном односторонними', verdict: 'Общая картина', dynamic: 'Наиболее вероятная динамика', biggest: 'Главный вопрос', bestMove: 'Лучший следующий шаг', reflection: 'Вопросы для размышления', method: 'Методика и важное примечание', dimensions: { attention: 'Внимание', communication: 'Общение', initiative: 'Инициатива', emotionalConnection: 'Эмоциональная связь', flirting: 'Флирт', consistency: 'Постоянство' } },
} as const

function BulletList({ items }: { items: string[] }) {
  return <ul className="full-report-list">{items.map((item) => <li key={item}>{item}</li>)}</ul>
}

export default function CrushFullReportView({ locale }: { locale: Locale }) {
  const [stored, setStored] = useState<StoredReport | null | undefined>(undefined)
  const t = copy[locale]
  const buildPath = (path: string) => locale === 'en' ? path : `/${locale}${path}`

  useEffect(() => {
    try {
      const value = sessionStorage.getItem(crushReportStorageKey(locale))
      if (!value) return setStored(null)
      const parsed = JSON.parse(value) as StoredReport
      setStored(parsed && isCrushReport(parsed.report) && parsed.profile && Array.isArray(parsed.answers) ? parsed : null)
    } catch {
      setStored(null)
    }
  }, [locale])

  if (stored === undefined) return <div className="full-report-loading" aria-live="polite"><span /></div>
  if (!stored) return <main className="full-report-empty max-w-3xl mx-auto px-4"><p className="result-eyebrow">{t.report}</p><h1>{t.missingTitle}</h1><p>{t.missingBody}</p><Link href={buildPath('/crush-quiz')} className="result-primary-button">{t.takeQuiz}</Link></main>

  const { report, profile } = stored

  return (
    <main className="full-report-page am-love-full-report">
      <div className="full-report-shell max-w-5xl mx-auto px-4">
        <header className="full-report-cover">
          <p className="result-eyebrow">{t.report}</p><h1>{report.reportTitle}</h1><p>{t.prepared}</p>
          <div className="full-report-cover-meta"><div><span>{t.score}</span><strong>{profile.interestScore} / 100</strong></div><div><span>{t.strongest}</span><strong>{t.dimensions[profile.strongestDimension]}</strong></div></div>
          <div className="full-report-toolbar"><button type="button" onClick={() => window.print()}>{t.print}</button><Link href={buildPath('/crush-quiz')}>{t.back}</Link></div>
        </header>

        <section className="full-report-section"><p className="full-report-index">01</p><h2>{t.executive}</h2><p className="full-report-lead">{report.executiveSummary.overview}</p><div className="full-report-summary-grid"><article><span>{t.pattern}</span><p>{report.executiveSummary.centralPattern}</p></article><article><span>{t.advice}</span><p>{report.executiveSummary.keyAdvice}</p></article></div></section>

        <section className="full-report-section"><p className="full-report-index">02</p><h2>{t.signals}</h2><div className="am-love-full-dimensions">{report.signalAnalysis.map((item) => <article key={item.key}><div className="am-love-full-dimension-heading"><h3>{t.dimensions[item.key]}</h3><strong>{item.level}</strong></div><div className="result-score-track"><span style={{ width: `${profile.dimensions[item.key]}%` }} /></div><div className="am-love-full-dimension-copy"><div><span>{t.measures}</span><p>{item.whatItMeasures}</p></div><div><span>{t.suggests}</span><p>{item.whatYourAnswersSuggest}</p></div><div><span>{t.shows}</span><p>{item.howItShowsUp}</p></div><div><span>{t.watch}</span><p>{item.whatToWatch}</p></div></div></article>)}</div></section>

        <section className="full-report-section"><p className="full-report-index">03</p><h2>{t.attraction}</h2><p className="full-report-lead">{report.attractionVsFriendship.summary}</p>
          <div className="full-report-table">{report.attractionVsFriendship.behaviors.map((item) => <article key={item.behavior}><h3>{item.behavior}</h3><div><span>{t.moreLikely}</span><p>{item.moreLikely}</p><p>{item.analysis}</p></div></article>)}</div>
          <p className="full-report-lead"><strong>{t.overall}:</strong> {report.attractionVsFriendship.overallPattern}</p>
        </section>

        <section className="full-report-section"><p className="full-report-index">04</p><h2>{t.strongestSignals}</h2><div className="full-report-card-grid">{report.strongestSignals.map((item, index) => <article key={item.title}><span>{String(index + 1).padStart(2, '0')}</span><h3>{item.title}</h3><p>{item.whyItMatters}</p></article>)}</div></section>

        <section className="full-report-section"><p className="full-report-index">05</p><h2>{t.mixed}</h2><p className="full-report-lead">{report.mixedSignals.summary}</p><div className="full-report-card-grid">{report.mixedSignals.items.map((item, index) => <article key={item.title}><span>{String(index + 1).padStart(2, '0')}</span><h3>{item.title}</h3><p>{item.analysis}</p></article>)}</div></section>

        <section className="full-report-section"><p className="full-report-index">06</p><h2>{t.seeYou}</h2><div className="am-love-full-mix"><div><article><span>{report.howTheyMaySeeYou.label}</span></article></div><p>{report.howTheyMaySeeYou.analysis}</p></div><div className="full-report-card-grid">{report.howTheyMaySeeYou.readings.map((reading) => <article key={reading.aspect}><span aria-hidden="true">•</span><h3>{reading.aspect}</h3><strong>{reading.level}</strong></article>)}</div></section>

        <section className="full-report-section"><p className="full-report-index">07</p><h2>{t.holding}</h2><p className="full-report-lead">{report.holdingBack.summary}</p><div className="full-report-card-grid">{report.holdingBack.items.map((item, index) => <article key={item.title}><span>{String(index + 1).padStart(2, '0')}</span><h3>{item.title}</h3><p>{item.analysis}</p></article>)}</div></section>

        <section className="full-report-section"><p className="full-report-index">08</p><h2>{t.next}</h2><p className="full-report-lead"><strong>{report.nextSteps.title}</strong><br />{report.nextSteps.summary}</p><div className="full-report-plan">{report.nextSteps.steps.map((item, index) => <article key={item.title}><span>{String(index + 1).padStart(2, '0')}</span><div><h3>{item.title}</h3><p>{item.action}</p><small><strong>{t.why}:</strong> {item.why}</small></div></article>)}</div></section>

        <section className="full-report-section"><p className="full-report-index">09</p><h2>{t.watchFor}</h2><BulletList items={report.watchFor.items} /><div className="full-report-summary-grid"><article><span>{t.ifRecur}</span><p>{report.watchFor.ifSignalsRecur}</p></article><article><span>{t.ifOneSided}</span><p>{report.watchFor.ifEffortIsOneSided}</p></article></div></section>

        <section className="full-report-section"><p className="full-report-index">10</p><h2>{t.verdict}</h2><div className="full-report-summary-grid"><article><span>{t.dynamic}</span><p>{report.finalVerdict.mostLikelyDynamic}</p></article><article><span>{t.strongest}</span><p>{report.finalVerdict.strongestSignal}</p></article><article><span>{t.biggest}</span><p>{report.finalVerdict.biggestQuestionMark}</p></article><article><span>{t.bestMove}</span><p>{report.finalVerdict.bestNextMove}</p></article></div></section>

        <section className="full-report-section"><p className="full-report-index">11</p><h2>{t.reflection}</h2><ol className="full-report-reflections">{report.reflectionQuestions.map((question, index) => <li key={question}><span>{index + 1}</span><p>{question}</p></li>)}</ol></section>
        <section className="full-report-disclaimer"><h2>{t.method}</h2><p>{report.disclaimer}</p></section>
      </div>
    </main>
  )
}
