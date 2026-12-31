import type { Metadata } from 'next'

import {
  createHabit,
  deleteHabit,
  importHabits,
  orderHabits,
  saveDevice,
  setMark,
  setPauses,
  updateHabit,
} from '@/app/actions'
import { Landing } from '@/components/landing'
import { Planner } from '@/components/planner'
import { getUser } from '@/lib/auth'
import { todayIn } from '@/lib/dates'
import { alternates, asLang } from '@/lib/i18n'
import { getPlanner } from '@/lib/store'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { alternates: alternates('/', asLang((await params).lang)) }
}

export const dynamic = 'force-dynamic'

export default async function Home({ params }: Props) {
  const lang = asLang((await params).lang)
  const user = await getUser()
  // Solo para el primer render; el navegador corrige a su zona horaria.
  if (!user) return <Landing today={todayIn('America/Bogota')} lang={lang} />

  const planner = await getPlanner(user.id)
  return (
    <Planner
      mode="account"
      name={user.name}
      habits={planner.habits}
      loadedAt={planner.loadedAt}
      serverToday={planner.today}
      timeZone={planner.timeZone}
      savedLang={planner.lang}
      actions={{
        createHabit,
        deleteHabit,
        importHabits,
        orderHabits,
        saveDevice,
        setMark,
        setPauses,
        updateHabit,
      }}
    />
  )
}
