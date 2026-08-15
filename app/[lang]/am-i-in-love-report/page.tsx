import AmIInLoveFullReportView from '@/components/AmIInLoveFullReportView'
import type { Locale } from '@/i18n/config'

export default async function LocalizedAmIInLoveReportPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  return <AmIInLoveFullReportView locale={lang as Locale} />
}
