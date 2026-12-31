import type { Metadata } from 'next'

import { Planner } from '@/components/planner'
import { todayIn } from '@/lib/dates'
import { demoHabits } from '@/lib/demo'
import { alternates, asLang, tr } from '@/lib/i18n'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang)
  const t = tr(lang)
  return {
    title: t(
      'Demo del habit tracker, sin cuenta',
      'Habit tracker demo, no account'
    ),
    description: t(
      'Prueba la planilla con hábitos de ejemplo: marca días, cambia de mes y mira el gráfico del año. Nada se guarda.',
      'Try the sheet with sample habits: mark days, switch months and see the year graph. Nothing is saved.'
    ),
    alternates: alternates('/demo', lang),
  }
}
// Igual que la portada: lista en la CDN y al día cada hora.
export const revalidate = 3600

export default async function Demo({ params }: Props) {
  const lang = asLang((await params).lang)
  const today = todayIn('America/Bogota')
  return (
    <Planner mode="demo" habits={demoHabits(today, lang)} serverToday={today} />
  )
}
