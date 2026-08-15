import LoveLanguageFullReportView from '@/components/LoveLanguageFullReportView'
import type { Locale } from '@/i18n/config'

export default async function LocalizedLoveLanguageReportPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  return <LoveLanguageFullReportView locale={lang as Locale} />
}
