'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Locale } from '@/i18n/config'
import {
  isLoveMeReport,
  loveMeReportStorageKey,
  loveSignalDimensionKeys,
  type LoveMeAnswer,
  type LoveMeReport,
  type LoveSignalDimensionKey,
  type LoveSignalProfile,
} from '@/lib/loveMeReport'

type StoredReport = {
  report: LoveMeReport
  profile: LoveSignalProfile
  answers: LoveMeAnswer[]
}

const copy = {
  en: { report: 'Your Personal Love Report', prepared: 'Prepared from your Does He/She Love Me? assessment', score: 'Love Signal Score', strongest: 'Strongest signal', weakest: 'Weakest signal', pattern: 'Overall pattern', print: 'Print or save as PDF', back: 'Back to basic results', missingTitle: 'Your personal love report is not available yet', missingBody: 'Complete the assessment and generate your in-depth report first.', takeQuiz: 'Take the assessment', snapshot: 'Your Relationship Snapshot', overview: 'Overview', keyAdvice: 'The most useful focus now', analysis: 'Full Love Signal Analysis', noticed: 'What we noticed', mean: 'What it may mean', matters: 'Why this matters', watch: 'What to watch', evidence: 'Evidence From Your Answers', flags: 'Green Flags in Your Relationship', why: 'Why it matters', means: 'What it means for you', mixed: 'Signals Worth Paying Attention To', driving: "What's Driving This Connection", showLove: 'How They Seem to Show Love', behaviors: 'Typical behaviors', missing: 'What You Might Be Overlooking', next: 'Your Next Best Move', action: 'What to do', lookFor: 'What to Look For Next', reflection: 'Questions to Sit With', method: 'Method & Important Note', dimensions: { emotionalConnection: 'Emotional Connection', consistency: 'Consistency', effortInvestment: 'Effort & Investment', trustOpenness: 'Trust & Openness', commitmentSignals: 'Commitment Signals', careSupport: 'Care & Support' } },
  de: { report: 'Dein persönlicher Liebesbericht', prepared: 'Erstellt aus deiner „Liebt er/sie mich?“-Auswertung', score: 'Love-Signal-Score', strongest: 'Stärkstes Signal', weakest: 'Schwächstes Signal', pattern: 'Gesamtmuster', print: 'Drucken oder als PDF speichern', back: 'Zurück zum Basisbericht', missingTitle: 'Dein persönlicher Liebesbericht ist noch nicht verfügbar', missingBody: 'Schließe zuerst den Test ab und erstelle deinen vertieften Bericht.', takeQuiz: 'Test starten', snapshot: 'Dein Beziehungskurzprofil', overview: 'Überblick', keyAdvice: 'Der hilfreichste Fokus jetzt', analysis: 'Vollständige Love-Signal-Analyse', noticed: 'Was uns aufgefallen ist', mean: 'Was es bedeuten kann', matters: 'Warum das wichtig ist', watch: 'Worauf du achten kannst', evidence: 'Belege aus deinen Antworten', flags: 'Green Flags in deiner Beziehung', why: 'Warum es wichtig ist', means: 'Was es für dich bedeutet', mixed: 'Signale, die Aufmerksamkeit verdienen', driving: 'Was diese Verbindung antreibt', showLove: 'Wie sie/er Liebe zu zeigen scheint', behaviors: 'Typische Verhaltensweisen', missing: 'Was du übersehen könntest', next: 'Dein bester nächster Schritt', action: 'Was du tun kannst', lookFor: 'Worauf du als Nächstes achten solltest', reflection: 'Fragen zum Nachdenken', method: 'Methode & wichtiger Hinweis', dimensions: { emotionalConnection: 'Emotionale Verbindung', consistency: 'Beständigkeit', effortInvestment: 'Einsatz & Investition', trustOpenness: 'Vertrauen & Offenheit', commitmentSignals: 'Bindungssignale', careSupport: 'Fürsorge & Unterstützung' } },
  fr: { report: 'Votre rapport amoureux personnel', prepared: 'Préparé à partir de votre évaluation « M’aime-t-il/elle ? »', score: 'Score de signal amoureux', strongest: 'Signal le plus fort', weakest: 'Signal le plus faible', pattern: 'Schéma global', print: 'Imprimer ou enregistrer en PDF', back: 'Retour au rapport de base', missingTitle: 'Votre rapport amoureux n’est pas encore disponible', missingBody: 'Terminez d’abord l’évaluation et générez votre rapport approfondi.', takeQuiz: 'Faire l’évaluation', snapshot: 'Votre aperçu relationnel', overview: 'Aperçu', keyAdvice: 'Le point d’attention le plus utile', analysis: 'Analyse complète des signaux', noticed: 'Ce que nous avons remarqué', mean: 'Ce que cela peut signifier', matters: 'Pourquoi c’est important', watch: 'À surveiller', evidence: 'Preuves tirées de vos réponses', flags: 'Signaux positifs de votre relation', why: 'Pourquoi c’est important', means: 'Ce que cela signifie pour vous', mixed: 'Signaux qui méritent votre attention', driving: 'Ce qui nourrit cette connexion', showLove: 'Comment elle/il semble montrer son amour', behaviors: 'Comportements typiques', missing: 'Ce que vous pourriez négliger', next: 'Votre meilleure prochaine action', action: 'Ce que faire', lookFor: 'Ce qu’il faudra observer ensuite', reflection: 'Questions à méditer', method: 'Méthode & note importante', dimensions: { emotionalConnection: 'Connexion émotionnelle', consistency: 'Régularité', effortInvestment: 'Effort & investissement', trustOpenness: 'Confiance & ouverture', commitmentSignals: 'Signaux d’engagement', careSupport: 'Attention & soutien' } },
  es: { report: 'Tu informe amoroso personal', prepared: 'Preparado a partir de tu evaluación «¿Me ama?»', score: 'Puntuación de señal amorosa', strongest: 'Señal más fuerte', weakest: 'Señal más débil', pattern: 'Patrón general', print: 'Imprimir o guardar en PDF', back: 'Volver al informe básico', missingTitle: 'Tu informe amoroso aún no está disponible', missingBody: 'Completa la evaluación y genera primero tu informe detallado.', takeQuiz: 'Hacer la evaluación', snapshot: 'Tu resumen de relación', overview: 'Resumen', keyAdvice: 'El enfoque más útil ahora', analysis: 'Análisis completo de señales', noticed: 'Lo que hemos notado', mean: 'Qué puede significar', matters: 'Por qué importa', watch: 'Qué observar', evidence: 'Evidencia de tus respuestas', flags: 'Señales positivas en tu relación', why: 'Por qué importa', means: 'Qué significa para ti', mixed: 'Señales que merecen atención', driving: 'Qué impulsa esta conexión', showLove: 'Cómo parece mostrar amor', behaviors: 'Comportamientos típicos', missing: 'Lo que podrías estar pasando por alto', next: 'Tu mejor próximo paso', action: 'Qué hacer', lookFor: 'Qué observar a continuación', reflection: 'Preguntas para reflexionar', method: 'Método y nota importante', dimensions: { emotionalConnection: 'Conexión emocional', consistency: 'Constancia', effortInvestment: 'Esfuerzo e inversión', trustOpenness: 'Confianza y apertura', commitmentSignals: 'Señales de compromiso', careSupport: 'Cuidado y apoyo' } },
  ru: { report: 'Ваш личный отчёт о любви', prepared: 'Подготовлен по тесту «Любит ли он/она меня?»', score: 'Балл сигналов любви', strongest: 'Сильнейший сигнал', weakest: 'Слабейший сигнал', pattern: 'Общий паттерн', print: 'Распечатать или сохранить в PDF', back: 'Вернуться к базовому результату', missingTitle: 'Ваш личный отчёт пока недоступен', missingBody: 'Сначала пройдите тест и создайте подробный отчёт.', takeQuiz: 'Пройти тест', snapshot: 'Краткий портрет отношений', overview: 'Обзор', keyAdvice: 'Самый полезный фокус сейчас', analysis: 'Полный разбор сигналов любви', noticed: 'Что мы заметили', mean: 'Что это может означать', matters: 'Почему это важно', watch: 'На что обратить внимание', evidence: 'Свидетельства из ваших ответов', flags: 'Позитивные признаки отношений', why: 'Почему это важно', means: 'Что это значит для вас', mixed: 'Сигналы, заслуживающие внимания', driving: 'Что движет этой связью', showLove: 'Как партнёр, похоже, проявляет любовь', behaviors: 'Типичное поведение', missing: 'Что вы можете упускать', next: 'Ваш лучший следующий шаг', action: 'Что делать', lookFor: 'Что наблюдать дальше', reflection: 'Вопросы для размышления', method: 'Методика и важное примечание', dimensions: { emotionalConnection: 'Эмоциональная связь', consistency: 'Постоянство', effortInvestment: 'Усилия и вклад', trustOpenness: 'Доверие и открытость', commitmentSignals: 'Сигналы обязательств', careSupport: 'Забота и поддержка' } },
}

function BulletList({ items }: { items: string[] }) {
  return <ul className="full-report-list">{items.map((item) => <li key={item}>{item}</li>)}</ul>
}

export default function LoveMeFullReportView({ locale }: { locale: Locale }) {
  const [stored, setStored] = useState<StoredReport | null | undefined>(undefined)
  const t = copy[locale]
  const buildPath = (path: string) => locale === 'en' ? path : `/${locale}${path}`

  useEffect(() => {
    try {
      const value = sessionStorage.getItem(loveMeReportStorageKey(locale))
      if (!value) return setStored(null)
      const parsed = JSON.parse(value) as StoredReport
      setStored(parsed && isLoveMeReport(parsed.report) && parsed.profile && Array.isArray(parsed.answers) ? parsed : null)
    } catch {
      setStored(null)
    }
  }, [locale])

  if (stored === undefined) return <div className="full-report-loading" aria-live="polite"><span /></div>
  if (!stored) return <main className="full-report-empty max-w-3xl mx-auto px-4"><p className="result-eyebrow">{t.report}</p><h1>{t.missingTitle}</h1><p>{t.missingBody}</p><Link href={buildPath('/does-he-love-me')} className="result-primary-button">{t.takeQuiz}</Link></main>

  const { report, profile } = stored
  const dimensionLabel = (key: LoveSignalDimensionKey) => t.dimensions[key]
  const dimensionReports = new Map(report.signalAnalysis.map((item) => [item.key, item]))
  const drivers = [
    { label: t.dimensions.emotionalConnection, score: profile.dimensions.emotionalConnection },
    { label: t.dimensions.careSupport, score: profile.dimensions.careSupport },
    { label: t.dimensions.consistency, score: profile.dimensions.consistency },
    { label: t.dimensions.effortInvestment, score: profile.dimensions.effortInvestment },
    { label: t.dimensions.trustOpenness, score: profile.dimensions.trustOpenness },
    { label: t.dimensions.commitmentSignals, score: profile.dimensions.commitmentSignals },
  ]

  return (
    <main className="full-report-page am-love-full-report">
      <div className="full-report-shell max-w-5xl mx-auto px-4">
        <header className="full-report-cover">
          <p className="result-eyebrow">{t.report}</p><h1>{report.reportTitle}</h1><p>{t.prepared}</p>
          <div className="full-report-cover-meta"><div><span>{t.score}</span><strong>{profile.loveSignalScore} / 100</strong></div><div><span>{t.strongest}</span><strong>{dimensionLabel(profile.strongestDimension)}</strong></div><div><span>{t.weakest}</span><strong>{dimensionLabel(profile.weakestDimension)}</strong></div></div>
          <div className="full-report-toolbar"><button type="button" onClick={() => window.print()}>{t.print}</button><Link href={buildPath('/does-he-love-me')}>{t.back}</Link></div>
        </header>

        <section className="full-report-section"><p className="full-report-index">01</p><h2>{t.snapshot}</h2><p className="full-report-lead">{report.executiveSummary.overview}</p><div className="full-report-summary-grid"><article><span>{t.pattern}</span><p><strong>{report.executiveSummary.overallPattern}</strong></p></article><article><span>{t.keyAdvice}</span><p>{report.executiveSummary.keyAdvice}</p></article></div></section>

        <section className="full-report-section"><p className="full-report-index">02</p><h2>{t.analysis}</h2><div className="am-love-full-dimensions">{loveSignalDimensionKeys.map((key) => { const item = dimensionReports.get(key); if (!item) return null; return <article key={key}><div className="am-love-full-dimension-heading"><h3>{dimensionLabel(key)}</h3><strong>{profile.dimensions[key]} / 100 — {item.level}</strong></div><div className="result-score-track"><span style={{ width: `${profile.dimensions[key]}%` }} /></div><div className="am-love-full-dimension-copy"><div><span>{t.noticed}</span><p>{item.whatWeNoticed}</p></div><div><span>{t.mean}</span><p>{item.whatItMayMean}</p></div><div><span>{t.matters}</span><p>{item.whyThisMatters}</p></div><div><span>{t.watch}</span><p>{item.whatToWatch}</p></div></div></article> })}</div></section>

        <section className="full-report-section"><p className="full-report-index">03</p><h2>{t.evidence}</h2><div className="full-report-card-grid">{report.evidenceFromAnswers.map((item, index) => <article key={item.title}><span>{String(index + 1).padStart(2, '0')}</span><h3>{item.title}</h3><p>{item.analysis}</p></article>)}</div></section>

        <section className="full-report-section"><p className="full-report-index">04</p><h2>{t.flags}</h2><div className="full-report-card-grid">{report.greenFlags.map((item, index) => <article key={item.title}><span>{String(index + 1).padStart(2, '0')}</span><h3>✓ {item.title}</h3><p>{item.whyItMatters}</p><small><strong>{t.means}:</strong> {item.whatItMeans}</small></article>)}</div></section>

        <section className="full-report-section"><p className="full-report-index">05</p><h2>{t.mixed}</h2><p className="full-report-lead">{report.mixedSignals.summary}</p><div className="full-report-card-grid">{report.mixedSignals.items.map((item, index) => <article key={item.title}><span>{String(index + 1).padStart(2, '0')}</span><h3>⚠ {item.title}</h3><p>{item.analysis}</p></article>)}</div></section>

        <section className="full-report-section"><p className="full-report-index">06</p><h2>{t.driving}</h2><div className="am-love-full-mix"><div>{drivers.map((driver) => <article key={driver.label}><span>{driver.label}</span><strong>{driver.score}%</strong></article>)}</div><p><strong>{t.pattern}: {report.relationshipPattern.label}</strong><br />{report.relationshipPattern.summary}</p></div></section>

        <section className="full-report-section"><p className="full-report-index">07</p><h2>{t.showLove}</h2><p className="full-report-lead"><strong>{report.howTheyShowLove.patternLabel}</strong><br />{report.howTheyShowLove.summary}</p><h3>{t.behaviors}</h3><BulletList items={report.howTheyShowLove.behaviors} /></section>

        <section className="full-report-section"><p className="full-report-index">08</p><h2>{t.missing}</h2><p className="full-report-lead">{report.whatYouMayBeMissing.summary}</p><div className="full-report-card-grid">{report.whatYouMayBeMissing.insights.map((item, index) => <article key={item.insight}><span>{String(index + 1).padStart(2, '0')}</span><h3>{item.insight}</h3><p>{item.analysis}</p></article>)}</div></section>

        <section className="full-report-section"><p className="full-report-index">09</p><h2>{t.next}</h2><p className="full-report-lead"><strong>{report.nextBestMove.headline}</strong><br />{report.nextBestMove.summary}</p><div className="full-report-plan">{report.nextBestMove.steps.map((item, index) => <article key={item.title}><span>{String(index + 1).padStart(2, '0')}</span><div><h3>{item.title}</h3><p>{item.action}</p><small><strong>{t.why}:</strong> {item.why}</small></div></article>)}</div></section>

        <section className="full-report-section full-report-split"><article><p className="full-report-index">10</p><h2>{t.lookFor}</h2><BulletList items={report.watchFor.items} /></article><article><p className="full-report-index">11</p><h2>{t.reflection}</h2><ol className="full-report-reflections">{report.reflectionQuestions.map((question, index) => <li key={question}><span>{index + 1}</span><p>{question}</p></li>)}</ol></article></section>
        <section className="full-report-disclaimer"><h2>{t.method}</h2><p>{report.disclaimer}</p></section>
      </div>
    </main>
  )
}
