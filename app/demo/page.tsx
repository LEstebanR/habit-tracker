import type { Metadata } from 'next'

import { Planner } from '@/components/planner'
import { todayIn } from '@/lib/dates'
import { demoHabits } from '@/lib/demo'

export const metadata: Metadata = { title: 'Demo · Planilla de hábitos' }
export const dynamic = 'force-dynamic'

export default function Demo() {
  const today = todayIn('America/Bogota')
  return <Planner habits={demoHabits(today)} serverToday={today} />
}
