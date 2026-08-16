import CrushFullReportView from '@/components/CrushFullReportView'
import type { Locale } from '@/i18n/config'

export default async function LocalizedCrushReportPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  return <CrushFullReportView locale={lang as Locale} />
}
