import type { Metadata } from 'next'

import {
  createHabit,
  deleteHabit,
  saveTimeZone,
  setMark,
  updateHabit,
} from '@/app/actions'
import { Landing } from '@/components/landing'
import { Planner } from '@/components/planner'
import { getUser } from '@/lib/auth'
import { todayIn } from '@/lib/dates'
import { getPlanner } from '@/lib/store'

export const metadata: Metadata = { alternates: { canonical: '/' } }
export const dynamic = 'force-dynamic'

export default async function Home() {
  const user = await getUser()
  // Solo para el primer render; el navegador corrige a su zona horaria.
  if (!user) return <Landing today={todayIn('America/Bogota')} />

  const { habits, timeZone, today } = await getPlanner(user.id)
  return (
    <Planner
      habits={habits}
      serverToday={today}
      timeZone={timeZone}
      actions={{ createHabit, deleteHabit, saveTimeZone, setMark, updateHabit }}
    />
  )
}
