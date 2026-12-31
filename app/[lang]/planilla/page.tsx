import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { Planner } from '@/components/planner'
import { getUser } from '@/lib/auth'
import { todayIn } from '@/lib/dates'
import { alternates, asLang, tr } from '@/lib/i18n'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang)
  return {
    title: tr(lang)('Mi planilla', 'My sheet'),
    alternates: alternates('/planilla', lang),
    robots: { index: false },
  }
}

/** La planilla sin cuenta: vive en este navegador. */
export default async function LocalSheet({ params }: Props) {
  const lang = asLang((await params).lang)
  if (await getUser()) redirect(`/${lang}`)
  return (
    <Planner mode="local" habits={[]} serverToday={todayIn('America/Bogota')} />
  )
}
