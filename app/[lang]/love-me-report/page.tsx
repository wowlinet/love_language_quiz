import LoveMeFullReportView from '@/components/LoveMeFullReportView'
import type { Locale } from '@/i18n/config'

export default async function LocalizedLoveMeReportPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  return <LoveMeFullReportView locale={lang as Locale} />
}
