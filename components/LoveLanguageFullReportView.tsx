'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Locale } from '@/i18n/config'
import {
  isProfessionalReport,
  reportStorageKey,
  type LoveLanguageScore,
  type ProfessionalReport,
} from '@/lib/loveLanguageReport'

type StoredReport = {
  report: ProfessionalReport
  results: LoveLanguageScore[]
  questionCount: number
}

const copy = {
  en: { report: 'Professional Love Language Report', prepared: 'Prepared from your assessment', primary: 'Primary language', secondary: 'Secondary language', print: 'Print or save as PDF', back: 'Back to basic results', missingTitle: 'Your professional report is not available yet', missingBody: 'Complete the assessment and generate your personalized report first.', takeQuiz: 'Take the assessment', executive: 'Executive Summary', coreNeed: 'Core emotional need', connection: 'Easiest route to connection', misunderstanding: 'Likely misunderstanding', advice: 'Most important advice', scoreStructure: 'Your Score Structure', receive: 'How You Receive Love', express: 'How You Express Love', mayMiss: 'Other signals you may miss', growth: 'Growth opportunities', needs: 'Emotional Needs & Triggers', strengths: 'Relationship Strengths', balance: 'Keep it balanced', blind: 'Blind Spots & Reframes', situation: 'Situation', yours: 'Your possible interpretation', theirs: 'Your partner’s possible interpretation', reframe: 'A more useful reframe', conflict: 'Your Conflict Pattern', interrupt: 'Ways to interrupt the cycle', scripts: 'Personalized Communication Guide', instead: 'Instead of', try: 'Try saying', partner: 'Partner Guide', helps: 'What helps me feel loved', hurts: 'What may unintentionally hurt', during: 'What I need during conflict', simple: 'Simple ways to connect', assume: 'What not to assume', compatibility: 'Working With Every Love Language', action: 'Your 7-Day Action Plan', reflection: 'Reflection Exercises', method: 'Method & Important Note' },
  de: { report: 'Professioneller Liebessprachen-Bericht', prepared: 'Erstellt aus deiner Auswertung', primary: 'Primäre Sprache', secondary: 'Sekundäre Sprache', print: 'Drucken oder als PDF speichern', back: 'Zurück zum Basisbericht', missingTitle: 'Dein professioneller Bericht ist noch nicht verfügbar', missingBody: 'Schließe zuerst den Test ab und erstelle deinen persönlichen Bericht.', takeQuiz: 'Test starten', executive: 'Kurzfassung', coreNeed: 'Zentrales emotionales Bedürfnis', connection: 'Einfachster Weg zu Nähe', misunderstanding: 'Mögliches Missverständnis', advice: 'Wichtigster Rat', scoreStructure: 'Deine Ergebnisstruktur', receive: 'Wie du Liebe empfängst', express: 'Wie du Liebe ausdrückst', mayMiss: 'Andere Signale, die du übersehen könntest', growth: 'Entwicklungsmöglichkeiten', needs: 'Emotionale Bedürfnisse & Auslöser', strengths: 'Beziehungsstärken', balance: 'Im Gleichgewicht halten', blind: 'Blinde Flecken & neue Perspektiven', situation: 'Situation', yours: 'Deine mögliche Deutung', theirs: 'Mögliche Deutung deines Partners', reframe: 'Hilfreiche neue Perspektive', conflict: 'Dein Konfliktmuster', interrupt: 'So kannst du den Kreislauf unterbrechen', scripts: 'Persönlicher Kommunikationsleitfaden', instead: 'Stattdessen vermeiden', try: 'So könntest du es sagen', partner: 'Leitfaden für den Partner', helps: 'Was mir hilft, Liebe zu spüren', hurts: 'Was unbeabsichtigt verletzen kann', during: 'Was ich im Konflikt brauche', simple: 'Einfache Wege zur Verbindung', assume: 'Was man nicht annehmen sollte', compatibility: 'Mit allen Liebessprachen umgehen', action: 'Dein 7-Tage-Aktionsplan', reflection: 'Reflexionsübungen', method: 'Methode & wichtiger Hinweis' },
  fr: { report: 'Rapport professionnel sur les langages de l’amour', prepared: 'Préparé à partir de votre évaluation', primary: 'Langage principal', secondary: 'Langage secondaire', print: 'Imprimer ou enregistrer en PDF', back: 'Retour au rapport de base', missingTitle: 'Votre rapport professionnel n’est pas encore disponible', missingBody: 'Terminez l’évaluation et générez d’abord votre rapport personnalisé.', takeQuiz: 'Faire l’évaluation', executive: 'Résumé exécutif', coreNeed: 'Besoin émotionnel central', connection: 'Voie la plus simple vers la connexion', misunderstanding: 'Malentendu probable', advice: 'Conseil essentiel', scoreStructure: 'Structure de vos scores', receive: 'Comment vous recevez l’amour', express: 'Comment vous exprimez l’amour', mayMiss: 'Autres signes que vous pourriez manquer', growth: 'Pistes de progression', needs: 'Besoins émotionnels & déclencheurs', strengths: 'Forces relationnelles', balance: 'Préserver l’équilibre', blind: 'Points aveugles & recadrages', situation: 'Situation', yours: 'Votre interprétation possible', theirs: 'Interprétation possible du partenaire', reframe: 'Recadrage plus utile', conflict: 'Votre schéma de conflit', interrupt: 'Comment interrompre le cycle', scripts: 'Guide de communication personnalisé', instead: 'Au lieu de', try: 'Essayez de dire', partner: 'Guide pour le partenaire', helps: 'Ce qui m’aide à me sentir aimé·e', hurts: 'Ce qui peut blesser involontairement', during: 'Ce dont j’ai besoin en conflit', simple: 'Façons simples de se connecter', assume: 'Ce qu’il ne faut pas supposer', compatibility: 'S’adapter aux cinq langages', action: 'Votre plan d’action sur 7 jours', reflection: 'Exercices de réflexion', method: 'Méthode & note importante' },
  es: { report: 'Informe profesional de lenguajes del amor', prepared: 'Preparado a partir de tu evaluación', primary: 'Lenguaje principal', secondary: 'Lenguaje secundario', print: 'Imprimir o guardar como PDF', back: 'Volver al informe básico', missingTitle: 'Tu informe profesional aún no está disponible', missingBody: 'Completa la evaluación y genera primero tu informe personalizado.', takeQuiz: 'Hacer la evaluación', executive: 'Resumen ejecutivo', coreNeed: 'Necesidad emocional central', connection: 'Vía más fácil hacia la conexión', misunderstanding: 'Malentendido probable', advice: 'Consejo más importante', scoreStructure: 'Estructura de tus puntuaciones', receive: 'Cómo recibes amor', express: 'Cómo expresas amor', mayMiss: 'Otras señales que podrías pasar por alto', growth: 'Oportunidades de crecimiento', needs: 'Necesidades emocionales y detonantes', strengths: 'Fortalezas en la relación', balance: 'Mantener el equilibrio', blind: 'Puntos ciegos y nuevas perspectivas', situation: 'Situación', yours: 'Tu posible interpretación', theirs: 'Posible interpretación de tu pareja', reframe: 'Una perspectiva más útil', conflict: 'Tu patrón de conflicto', interrupt: 'Cómo interrumpir el ciclo', scripts: 'Guía de comunicación personalizada', instead: 'En lugar de', try: 'Prueba a decir', partner: 'Guía para la pareja', helps: 'Lo que me ayuda a sentir amor', hurts: 'Lo que puede herirme sin intención', during: 'Lo que necesito durante un conflicto', simple: 'Formas sencillas de conectar', assume: 'Lo que no debe suponerse', compatibility: 'Convivir con cada lenguaje del amor', action: 'Tu plan de acción de 7 días', reflection: 'Ejercicios de reflexión', method: 'Método y nota importante' },
  ru: { report: 'Профессиональный отчёт о языках любви', prepared: 'Подготовлено по результатам теста', primary: 'Основной язык', secondary: 'Дополняющий язык', print: 'Распечатать или сохранить в PDF', back: 'Вернуться к базовому отчёту', missingTitle: 'Профессиональный отчёт пока недоступен', missingBody: 'Сначала пройдите тест и создайте персональный отчёт.', takeQuiz: 'Пройти тест', executive: 'Краткое резюме', coreNeed: 'Ключевая эмоциональная потребность', connection: 'Самый простой путь к близости', misunderstanding: 'Вероятное недопонимание', advice: 'Главный совет', scoreStructure: 'Структура результатов', receive: 'Как вы принимаете любовь', express: 'Как вы выражаете любовь', mayMiss: 'Другие сигналы, которые можно не заметить', growth: 'Возможности для развития', needs: 'Эмоциональные потребности и триггеры', strengths: 'Сильные стороны отношений', balance: 'Как сохранять баланс', blind: 'Слепые зоны и новые взгляды', situation: 'Ситуация', yours: 'Ваша возможная интерпретация', theirs: 'Возможная интерпретация партнёра', reframe: 'Более полезный взгляд', conflict: 'Ваш конфликтный цикл', interrupt: 'Как прервать цикл', scripts: 'Персональное руководство по общению', instead: 'Вместо', try: 'Попробуйте сказать', partner: 'Руководство для партнёра', helps: 'Что помогает мне чувствовать любовь', hurts: 'Что может невольно ранить', during: 'Что мне нужно во время конфликта', simple: 'Простые способы сблизиться', assume: 'Чего не следует предполагать', compatibility: 'Взаимодействие со всеми языками любви', action: 'Ваш план на 7 дней', reflection: 'Вопросы для размышления', method: 'Методика и важное примечание' },
} satisfies Record<Locale, Record<string, string>>

function BulletList({ items }: { items: string[] }) {
  return <ul className="full-report-list">{items.map((item) => <li key={item}>{item}</li>)}</ul>
}

export default function LoveLanguageFullReportView({ locale }: { locale: Locale }) {
  const [stored, setStored] = useState<StoredReport | null | undefined>(undefined)
  const t = copy[locale]
  const buildPath = (path: string) => locale === 'en' ? path : `/${locale}${path}`

  useEffect(() => {
    try {
      const value = sessionStorage.getItem(reportStorageKey(locale))
      if (!value) {
        setStored(null)
        return
      }
      const parsed = JSON.parse(value) as StoredReport
      setStored(
        parsed && isProfessionalReport(parsed.report) && Array.isArray(parsed.results) && typeof parsed.questionCount === 'number'
          ? parsed
          : null,
      )
    } catch {
      setStored(null)
    }
  }, [locale])

  if (stored === undefined) {
    return <div className="full-report-loading" aria-live="polite"><span /></div>
  }

  if (!stored) {
    return (
      <main className="full-report-empty max-w-3xl mx-auto px-4">
        <p className="result-eyebrow">{t.report}</p>
        <h1>{t.missingTitle}</h1>
        <p>{t.missingBody}</p>
        <Link href={buildPath('/test')} className="result-primary-button">{t.takeQuiz}</Link>
      </main>
    )
  }

  const { report, results, questionCount } = stored

  return (
    <main className="full-report-page">
      <div className="full-report-shell max-w-5xl mx-auto px-4">
        <header className="full-report-cover">
          <p className="result-eyebrow">{t.report}</p>
          <h1>{report.combinationName}</h1>
          <p>{t.prepared}</p>
          <div className="full-report-cover-meta">
            <div><span>{t.primary}</span><strong>{report.primaryLanguage}</strong></div>
            <div><span>{t.secondary}</span><strong>{report.secondaryLanguage}</strong></div>
          </div>
          <div className="full-report-toolbar">
            <button type="button" onClick={() => window.print()}>{t.print}</button>
            <Link href={buildPath('/test')}>{t.back}</Link>
          </div>
        </header>

        <section className="full-report-section">
          <p className="full-report-index">01</p><h2>{t.executive}</h2><p className="full-report-lead">{report.executiveSummary.overview}</p>
          <div className="full-report-summary-grid">
            <article><span>{t.coreNeed}</span><p>{report.executiveSummary.coreNeed}</p></article>
            <article><span>{t.connection}</span><p>{report.executiveSummary.easiestConnection}</p></article>
            <article><span>{t.misunderstanding}</span><p>{report.executiveSummary.likelyMisunderstanding}</p></article>
            <article><span>{t.advice}</span><p>{report.executiveSummary.keyAdvice}</p></article>
          </div>
        </section>

        <section className="full-report-section">
          <p className="full-report-index">02</p><h2>{t.scoreStructure}</h2>
          <div className="full-report-score-layout">
            <div>{results.map((result) => { const percentage = Math.round((result.score / questionCount) * 100); return <div className="result-score-row" key={result.language}><div><span>{result.language}</span><strong>{percentage}%</strong></div><div className="result-score-track"><span style={{ width: `${percentage}%` }} /></div></div> })}</div>
            <article><strong>{report.scorePattern.label}</strong><p>{report.scorePattern.analysis}</p></article>
          </div>
        </section>

        <section className="full-report-section full-report-split">
          <article><p className="full-report-index">03</p><h2>{t.receive}</h2><p>{report.receiveLove.summary}</p><BulletList items={report.receiveLove.patterns} /><h3>{t.mayMiss}</h3><BulletList items={report.receiveLove.mayMiss} /></article>
          <article><p className="full-report-index">04</p><h2>{t.express}</h2><p>{report.expressLove.summary}</p><BulletList items={report.expressLove.patterns} /><h3>{t.growth}</h3><BulletList items={report.expressLove.growthAreas} /></article>
        </section>

        <section className="full-report-section">
          <p className="full-report-index">05</p><h2>{t.needs}</h2><p className="full-report-lead">{report.emotionalNeeds.summary}</p><BulletList items={report.emotionalNeeds.needs} />
          <div className="full-report-trigger-grid">{report.emotionalNeeds.triggers.map((item) => <article key={item.situation}><h3>{item.situation}</h3><p>{item.possibleMeaning}</p><strong>{item.helpfulResponse}</strong></article>)}</div>
        </section>

        <section className="full-report-section">
          <p className="full-report-index">06</p><h2>{t.strengths}</h2>
          <div className="full-report-card-grid">{report.strengths.map((item, index) => <article key={item.title}><span>{String(index + 1).padStart(2, '0')}</span><h3>{item.title}</h3><p>{item.description}</p><strong>{t.balance}</strong><p>{item.balanceTip}</p></article>)}</div>
        </section>

        <section className="full-report-section">
          <p className="full-report-index">07</p><h2>{t.blind}</h2>
          <div className="full-report-table">{report.blindSpots.map((item) => <article key={item.situation}><h3>{item.situation}</h3><div><span>{t.yours}</span><p>{item.yourInterpretation}</p></div><div><span>{t.theirs}</span><p>{item.partnerInterpretation}</p></div><div><span>{t.reframe}</span><p>{item.reframe}</p></div></article>)}</div>
        </section>

        <section className="full-report-section full-report-conflict">
          <p className="full-report-index">08</p><h2>{t.conflict}</h2><p className="full-report-lead">{report.conflictPattern.summary}</p>
          <ol>{report.conflictPattern.cycle.map((step, index) => <li key={step}><span>{index + 1}</span><p>{step}</p></li>)}</ol><h3>{t.interrupt}</h3><BulletList items={report.conflictPattern.interruptionSteps} />
        </section>

        <section className="full-report-section">
          <p className="full-report-index">09</p><h2>{t.scripts}</h2>
          <div className="full-report-scripts">{report.communicationScripts.map((script) => <article key={script.situation}><h3>{script.situation}</h3><div><span>{t.instead}</span><p>{script.insteadOf}</p></div><div><span>{t.try}</span><p>{script.tryThis}</p></div></article>)}</div>
        </section>

        <section className="full-report-section">
          <p className="full-report-index">10</p><h2>{t.partner}</h2>
          <div className="full-report-partner-grid"><article><h3>{t.helps}</h3><BulletList items={report.partnerGuide.helpsMeFeelLoved} /></article><article><h3>{t.hurts}</h3><BulletList items={report.partnerGuide.mayUnintentionallyHurt} /></article><article><h3>{t.during}</h3><BulletList items={report.partnerGuide.duringConflict} /></article><article><h3>{t.simple}</h3><BulletList items={report.partnerGuide.simpleWaysToConnect} /></article><article><h3>{t.assume}</h3><BulletList items={report.partnerGuide.doNotAssume} /></article></div>
        </section>

        <section className="full-report-section">
          <p className="full-report-index">11</p><h2>{t.compatibility}</h2>
          <div className="full-report-compatibility">{report.compatibilityGuides.map((guide) => <article key={guide.language}><h3>{guide.language}</h3><p>{guide.commonGround}</p><strong>{guide.likelyMisunderstanding}</strong><BulletList items={guide.actions} /></article>)}</div>
        </section>

        <section className="full-report-section">
          <p className="full-report-index">12</p><h2>{t.action}</h2>
          <div className="full-report-plan">{report.actionPlan.map((day) => <article key={day.day}><span>{String(day.day).padStart(2, '0')}</span><div><h3>{day.title}</h3><p>{day.action}</p><small>{day.reflection}</small></div></article>)}</div>
        </section>

        <section className="full-report-section">
          <p className="full-report-index">13</p><h2>{t.reflection}</h2>
          <ol className="full-report-reflections">{report.reflectionQuestions.map((question, index) => <li key={question}><span>{index + 1}</span><p>{question}</p></li>)}</ol>
        </section>

        <section className="full-report-disclaimer"><h2>{t.method}</h2><p>{report.disclaimer}</p></section>
      </div>
    </main>
  )
}
