import type { Metadata } from 'next'

import { createHabit, deleteHabit, setMark, updateHabit } from '@/app/actions'
import { Landing } from '@/components/landing'
import { Planner } from '@/components/planner'
import { getUser } from '@/lib/auth'
import { fromDate, todayIn } from '@/lib/dates'
import type { Habit } from '@/lib/habits'
import { prisma } from '@/lib/prisma'

export const metadata: Metadata = { alternates: { canonical: '/' } }
export const dynamic = 'force-dynamic'

export default async function Home() {
  // Solo para el primer render; el navegador corrige a su zona horaria.
  const today = todayIn('America/Bogota')
  const user = await getUser()
  if (!user) return <Landing today={today} />

  const rows = await prisma.habit.findMany({
    where: { userId: user.id },
    include: { entries: { select: { day: true } } },
    orderBy: { createdAt: 'asc' },
  })
  const habits: Habit[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    perWeek: row.perWeek,
    startsOn: fromDate(row.startsOn),
    days: row.entries.map((entry) => fromDate(entry.day)),
  }))

  return (
    <Planner
      habits={habits}
      serverToday={today}
      actions={{ createHabit, deleteHabit, setMark, updateHabit }}
    />
  )
}
