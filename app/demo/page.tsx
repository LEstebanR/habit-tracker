import type { Metadata } from 'next'

import { Planner } from '@/components/planner'
import { todayIn } from '@/lib/dates'
import { demoHabits } from '@/lib/demo'

export const metadata: Metadata = {
  title: 'Demo del habit tracker, sin cuenta',
  description:
    'Prueba la planilla con hábitos de ejemplo: marca días, cambia de mes y mira el gráfico del año. Nada se guarda.',
  alternates: { canonical: '/demo' },
}
export const dynamic = 'force-dynamic'

export default function Demo() {
  const today = todayIn('America/Bogota')
  return <Planner habits={demoHabits(today)} serverToday={today} />
}
