'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Locale } from '@/i18n/config'
import {
  amIInLoveReportStorageKey,
  isAmIInLoveReport,
  loveProfileDimensionKeys,
  type AmIInLoveAnswer,
  type AmIInLoveReport,
  type LoveProfile,
} from '@/lib/amIInLoveReport'

type StoredReport = {
  report: AmIInLoveReport
  profile: LoveProfile
  answers: AmIInLoveAnswer[]
}

const copy = {
  en: { report: 'Your Personal Love Report', prepared: 'Prepared from your Am I in Love? assessment', score: 'Love profile score', strongest: 'Strongest signal', print: 'Print or save as PDF', back: 'Back to basic results', missingTitle: 'Your personal love report is not available yet', missingBody: 'Complete the assessment and generate your in-depth report first.', takeQuiz: 'Take the assessment', executive: 'Your Love Result', tension: 'The central pattern', advice: 'The most useful focus now', profile: 'Your Complete Love Profile', measures: 'What this measures', suggests: 'What your score suggests', shows: 'How it may show up', watch: 'What to watch', mix: 'Love vs. Infatuation vs. Attachment', experience: 'How You Experience Love', connect: 'How you connect', care: 'How you show care', close: 'What creates closeness', uncertainty: 'What creates uncertainty', need: 'What you may need', complications: 'What Might Be Holding You Back', security: 'Your Emotional Security Pattern', reassuring: 'Reassuring signals', destabilizing: 'What may feel destabilizing', guidance: 'Helpful guidance', flags: 'Signs Supporting Your Feelings', questions: 'Questions Worth Considering', next: 'What Your Feelings May Need Next', why: 'Why this matters', reflection: 'Questions to Sit With', summary: 'Your Love Profile Summary', remember: 'Keep in mind', method: 'Method & Important Note', dimensions: { emotionalConnection: 'Emotional Connection', attachmentLonging: 'Attachment & Longing', acceptanceCare: 'Acceptance & Care', futureOrientation: 'Future Orientation', emotionalSecurity: 'Emotional Security' }, love: 'Love', attachment: 'Attachment', infatuation: 'Infatuation' },
  de: { report: 'Dein persönlicher Liebesbericht', prepared: 'Erstellt aus deiner „Bin ich verliebt?“-Auswertung', score: 'Liebesprofil-Wert', strongest: 'Stärkstes Signal', print: 'Drucken oder als PDF speichern', back: 'Zurück zum Basisbericht', missingTitle: 'Dein persönlicher Liebesbericht ist noch nicht verfügbar', missingBody: 'Schließe zuerst den Test ab und erstelle deinen vertieften Bericht.', takeQuiz: 'Test starten', executive: 'Dein Liebesergebnis', tension: 'Das zentrale Muster', advice: 'Der hilfreichste Fokus jetzt', profile: 'Dein vollständiges Liebesprofil', measures: 'Was gemessen wird', suggests: 'Was dein Wert nahelegt', shows: 'Wie es sich zeigen kann', watch: 'Worauf du achten kannst', mix: 'Liebe vs. Verliebtheit vs. Bindung', experience: 'Wie du Liebe erlebst', connect: 'Wie du Verbindung aufbaust', care: 'Wie du Fürsorge zeigst', close: 'Was Nähe schafft', uncertainty: 'Was Unsicherheit schafft', need: 'Was du brauchen könntest', complications: 'Was deine Gefühle erschweren könnte', security: 'Dein Muster emotionaler Sicherheit', reassuring: 'Beruhigende Signale', destabilizing: 'Was destabilisieren kann', guidance: 'Hilfreiche Orientierung', flags: 'Signale, die deine Gefühle stützen', questions: 'Fragen, die sich zu erkunden lohnen', next: 'Was deine Gefühle als Nächstes brauchen', why: 'Warum das wichtig ist', reflection: 'Fragen zum Nachdenken', summary: 'Zusammenfassung deines Liebesprofils', remember: 'Denk daran', method: 'Methode & wichtiger Hinweis', dimensions: { emotionalConnection: 'Emotionale Verbindung', attachmentLonging: 'Bindung & Sehnsucht', acceptanceCare: 'Akzeptanz & Fürsorge', futureOrientation: 'Zukunftsorientierung', emotionalSecurity: 'Emotionale Sicherheit' }, love: 'Liebe', attachment: 'Bindung', infatuation: 'Verliebtheit' },
  fr: { report: 'Votre rapport amoureux personnel', prepared: 'Préparé à partir de votre évaluation « Suis-je amoureux·se ? »', score: 'Score du profil amoureux', strongest: 'Signal le plus fort', print: 'Imprimer ou enregistrer en PDF', back: 'Retour au rapport de base', missingTitle: 'Votre rapport amoureux n’est pas encore disponible', missingBody: 'Terminez l’évaluation et générez d’abord votre rapport approfondi.', takeQuiz: 'Faire l’évaluation', executive: 'Votre résultat amoureux', tension: 'Le schéma central', advice: 'Le point d’attention le plus utile', profile: 'Votre profil amoureux complet', measures: 'Ce que cette dimension mesure', suggests: 'Ce que votre score suggère', shows: 'Comment cela peut se manifester', watch: 'Point de vigilance', mix: 'Amour, idéalisation et attachement', experience: 'Votre manière de vivre l’amour', connect: 'Comment vous créez du lien', care: 'Comment vous montrez votre attention', close: 'Ce qui crée de la proximité', uncertainty: 'Ce qui crée de l’incertitude', need: 'Ce dont vous pourriez avoir besoin', complications: 'Ce qui peut compliquer vos sentiments', security: 'Votre schéma de sécurité émotionnelle', reassuring: 'Signaux rassurants', destabilizing: 'Ce qui peut déstabiliser', guidance: 'Pistes utiles', flags: 'Signes qui soutiennent vos sentiments', questions: 'Questions à explorer', next: 'Ce dont vos sentiments ont besoin ensuite', why: 'Pourquoi c’est important', reflection: 'Questions à méditer', summary: 'Résumé de votre profil amoureux', remember: 'À garder en tête', method: 'Méthode & note importante', dimensions: { emotionalConnection: 'Connexion émotionnelle', attachmentLonging: 'Attachement & manque', acceptanceCare: 'Acceptation & attention', futureOrientation: 'Projection dans l’avenir', emotionalSecurity: 'Sécurité émotionnelle' }, love: 'Amour', attachment: 'Attachement', infatuation: 'Idéalisation' },
  es: { report: 'Tu informe amoroso personal', prepared: 'Preparado a partir de tu evaluación “¿Estoy enamorado/a?”', score: 'Puntuación del perfil amoroso', strongest: 'Señal más fuerte', print: 'Imprimir o guardar como PDF', back: 'Volver al informe básico', missingTitle: 'Tu informe amoroso aún no está disponible', missingBody: 'Completa la evaluación y genera primero tu informe detallado.', takeQuiz: 'Hacer la evaluación', executive: 'Tu resultado amoroso', tension: 'El patrón central', advice: 'El enfoque más útil ahora', profile: 'Tu perfil amoroso completo', measures: 'Qué mide', suggests: 'Qué sugiere tu puntuación', shows: 'Cómo puede manifestarse', watch: 'Qué conviene observar', mix: 'Amor, idealización y apego', experience: 'Cómo experimentas el amor', connect: 'Cómo conectas', care: 'Cómo demuestras cuidado', close: 'Qué crea cercanía', uncertainty: 'Qué crea incertidumbre', need: 'Qué puedes necesitar', complications: 'Qué puede estar complicando tus sentimientos', security: 'Tu patrón de seguridad emocional', reassuring: 'Señales tranquilizadoras', destabilizing: 'Lo que puede desestabilizar', guidance: 'Orientación útil', flags: 'Señales que respaldan tus sentimientos', questions: 'Preguntas que vale la pena explorar', next: 'Qué pueden necesitar tus sentimientos ahora', why: 'Por qué importa', reflection: 'Preguntas para reflexionar', summary: 'Resumen de tu perfil amoroso', remember: 'Ten presente', method: 'Método y nota importante', dimensions: { emotionalConnection: 'Conexión emocional', attachmentLonging: 'Apego y añoranza', acceptanceCare: 'Aceptación y cuidado', futureOrientation: 'Orientación al futuro', emotionalSecurity: 'Seguridad emocional' }, love: 'Amor', attachment: 'Apego', infatuation: 'Idealización' },
  ru: { report: 'Ваш личный отчёт о чувствах', prepared: 'Подготовлено по результатам теста «Я влюблён/влюблена?»', score: 'Балл профиля чувств', strongest: 'Самый сильный сигнал', print: 'Распечатать или сохранить в PDF', back: 'Вернуться к базовому результату', missingTitle: 'Ваш личный отчёт пока недоступен', missingBody: 'Сначала пройдите тест и создайте подробный отчёт.', takeQuiz: 'Пройти тест', executive: 'Ваш результат', tension: 'Центральный паттерн', advice: 'Самый полезный фокус сейчас', profile: 'Полный профиль чувств', measures: 'Что измеряет показатель', suggests: 'Что означает ваш балл', shows: 'Как это может проявляться', watch: 'На что обратить внимание', mix: 'Любовь, идеализация и привязанность', experience: 'Как вы переживаете любовь', connect: 'Как вы создаёте связь', care: 'Как вы проявляете заботу', close: 'Что создаёт близость', uncertainty: 'Что создаёт неопределённость', need: 'Что вам может быть нужно', complications: 'Что может осложнять ваши чувства', security: 'Паттерн эмоциональной безопасности', reassuring: 'Успокаивающие сигналы', destabilizing: 'Что может дестабилизировать', guidance: 'Полезные ориентиры', flags: 'Признаки, поддерживающие ваши чувства', questions: 'Вопросы, которые стоит исследовать', next: 'Что вашим чувствам нужно дальше', why: 'Почему это важно', reflection: 'Вопросы для размышления', summary: 'Итог вашего профиля чувств', remember: 'Важно помнить', method: 'Методика и важное примечание', dimensions: { emotionalConnection: 'Эмоциональная связь', attachmentLonging: 'Привязанность и тоска', acceptanceCare: 'Принятие и забота', futureOrientation: 'Ориентация на будущее', emotionalSecurity: 'Эмоциональная безопасность' }, love: 'Любовь', attachment: 'Привязанность', infatuation: 'Идеализация' },
}

function BulletList({ items }: { items: string[] }) {
  return <ul className="full-report-list">{items.map((item) => <li key={item}>{item}</li>)}</ul>
}

export default function AmIInLoveFullReportView({ locale }: { locale: Locale }) {
  const [stored, setStored] = useState<StoredReport | null | undefined>(undefined)
  const t = copy[locale]
  const buildPath = (path: string) => locale === 'en' ? path : `/${locale}${path}`

  useEffect(() => {
    try {
      const value = sessionStorage.getItem(amIInLoveReportStorageKey(locale))
      if (!value) return setStored(null)
      const parsed = JSON.parse(value) as StoredReport
      setStored(parsed && isAmIInLoveReport(parsed.report) && parsed.profile && Array.isArray(parsed.answers) ? parsed : null)
    } catch {
      setStored(null)
    }
  }, [locale])

  if (stored === undefined) return <div className="full-report-loading" aria-live="polite"><span /></div>
  if (!stored) return <main className="full-report-empty max-w-3xl mx-auto px-4"><p className="result-eyebrow">{t.report}</p><h1>{t.missingTitle}</h1><p>{t.missingBody}</p><Link href={buildPath('/am-i-in-love')} className="result-primary-button">{t.takeQuiz}</Link></main>

  const { report, profile } = stored
  const dimensionReports = new Map(report.dimensions.map((item) => [item.key, item]))

  return (
    <main className="full-report-page am-love-full-report">
      <div className="full-report-shell max-w-5xl mx-auto px-4">
        <header className="full-report-cover">
          <p className="result-eyebrow">{t.report}</p><h1>{report.reportTitle}</h1><p>{t.prepared}</p>
          <div className="full-report-cover-meta"><div><span>{t.score}</span><strong>{profile.overallScore} / 100</strong></div><div><span>{t.strongest}</span><strong>{t.dimensions[profile.strongestDimension]}</strong></div></div>
          <div className="full-report-toolbar"><button type="button" onClick={() => window.print()}>{t.print}</button><Link href={buildPath('/am-i-in-love')}>{t.back}</Link></div>
        </header>

        <section className="full-report-section"><p className="full-report-index">01</p><h2>{t.executive}</h2><p className="full-report-lead">{report.executiveSummary.overview}</p><div className="full-report-summary-grid"><article><span>{t.tension}</span><p>{report.executiveSummary.centralTension}</p></article><article><span>{t.advice}</span><p>{report.executiveSummary.keyAdvice}</p></article></div></section>

        <section className="full-report-section"><p className="full-report-index">02</p><h2>{t.profile}</h2><div className="am-love-full-dimensions">{loveProfileDimensionKeys.map((key) => { const item = dimensionReports.get(key); if (!item) return null; return <article key={key}><div className="am-love-full-dimension-heading"><h3>{t.dimensions[key]}</h3><strong>{profile.dimensions[key]} / 100</strong></div><div className="result-score-track"><span style={{ width: `${profile.dimensions[key]}%` }} /></div><div className="am-love-full-dimension-copy"><div><span>{t.measures}</span><p>{item.whatMeasures}</p></div><div><span>{t.suggests}</span><p>{item.whatScoreSuggests}</p></div><div><span>{t.shows}</span><p>{item.howItShowsUp}</p></div><div><span>{t.watch}</span><p>{item.whatToWatch}</p></div></div></article> })}</div></section>

        <section className="full-report-section"><p className="full-report-index">03</p><h2>{t.mix}</h2><div className="am-love-full-mix"><div><article><span>{t.love}</span><strong>{profile.emotionalMix.love}%</strong></article><article><span>{t.attachment}</span><strong>{profile.emotionalMix.attachment}%</strong></article><article><span>{t.infatuation}</span><strong>{profile.emotionalMix.infatuation}%</strong></article></div><p>{report.emotionalMix.interpretation}</p></div><div className="full-report-card-grid">{report.emotionalMix.drivers.map((driver, index) => <article key={driver.label}><span>{String(index + 1).padStart(2, '0')}</span><h3>{driver.label}</h3><strong>{driver.level}</strong><p>{driver.analysis}</p></article>)}</div></section>

        <section className="full-report-section"><p className="full-report-index">04</p><h2>{t.experience}</h2><p className="full-report-lead">{report.experienceLove.summary}</p><div className="full-report-partner-grid"><article><h3>{t.connect}</h3><BulletList items={report.experienceLove.howYouConnect} /></article><article><h3>{t.care}</h3><BulletList items={report.experienceLove.howYouShowCare} /></article><article><h3>{t.close}</h3><BulletList items={report.experienceLove.whatCreatesCloseness} /></article><article><h3>{t.uncertainty}</h3><BulletList items={report.experienceLove.whatCreatesUncertainty} /></article><article><h3>{t.need}</h3><BulletList items={report.experienceLove.whatYouNeed} /></article></div></section>

        <section className="full-report-section"><p className="full-report-index">05</p><h2>{t.complications}</h2><p className="full-report-lead">{report.complications.summary}</p><div className="full-report-card-grid">{report.complications.items.map((item, index) => <article key={item.title}><span>{String(index + 1).padStart(2, '0')}</span><h3>{item.title}</h3><p>{item.analysis}</p><strong>{item.question}</strong></article>)}</div></section>

        <section className="full-report-section"><p className="full-report-index">06</p><h2>{t.security}</h2><p className="full-report-lead">{report.emotionalSecurity.pattern}</p><div className="full-report-partner-grid"><article><h3>{t.reassuring}</h3><BulletList items={report.emotionalSecurity.reassuringSignals} /></article><article><h3>{t.destabilizing}</h3><BulletList items={report.emotionalSecurity.destabilizingSignals} /></article><article><h3>{t.guidance}</h3><BulletList items={report.emotionalSecurity.guidance} /></article></div></section>

        <section className="full-report-section full-report-split"><article><p className="full-report-index">07</p><h2>{t.flags}</h2><BulletList items={report.greenFlags} /></article><article><p className="full-report-index">08</p><h2>{t.questions}</h2><BulletList items={report.questionsWorthConsidering} /></article></section>

        <section className="full-report-section"><p className="full-report-index">09</p><h2>{t.next}</h2><p className="full-report-lead"><strong>{report.nextStep.title}</strong><br />{report.nextStep.summary}</p><div className="full-report-plan">{report.nextStep.actions.map((item, index) => <article key={item.title}><span>{String(index + 1).padStart(2, '0')}</span><div><h3>{item.title}</h3><p>{item.action}</p><small><strong>{t.why}:</strong> {item.why}</small></div></article>)}</div></section>

        <section className="full-report-section"><p className="full-report-index">10</p><h2>{t.reflection}</h2><ol className="full-report-reflections">{report.reflectionQuestions.map((question, index) => <li key={question}><span>{index + 1}</span><p>{question}</p></li>)}</ol></section>
        <section className="full-report-section"><p className="full-report-index">11</p><h2>{t.summary}</h2><p className="full-report-lead"><strong>{report.profileSummary.headline}</strong><br />{report.profileSummary.description}</p><h3>{t.remember}</h3><BulletList items={report.profileSummary.reminders} /></section>
        <section className="full-report-disclaimer"><h2>{t.method}</h2><p>{report.disclaimer}</p></section>
      </div>
    </main>
  )
}
