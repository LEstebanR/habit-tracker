import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import {
  createHabit,
  deleteHabit,
  endHabit,
  importHabits,
  orderHabits,
  restoreHabit,
  saveDevice,
  setMark,
  setPauses,
  updateHabit,
} from '@/app/actions'
import { Landing } from '@/components/landing'
import { Planner } from '@/components/planner'
import { getUser } from '@/lib/auth'
import { todayIn } from '@/lib/dates'
import { alternates, asLang, isLang } from '@/lib/i18n'
import { LANG_COOKIE } from '@/lib/preferences'
import { getPlanner } from '@/lib/store'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { alternates: alternates('/', asLang((await params).lang)) }
}

export const dynamic = 'force-dynamic'

export default async function Home({ params }: Props) {
  const lang = asLang((await params).lang)
  const user = await getUser()
  // Con una sesión vencida. Sin ninguna, proxy.ts muestra la de /portada.
  if (!user) return <Landing today={todayIn('America/Bogota')} lang={lang} />

  const planner = await getPlanner(user.id)
  // En un dispositivo nuevo aún no hay cookie: vale el idioma de la cuenta.
  const chosen = (await cookies()).get(LANG_COOKIE)?.value
  if (!isLang(chosen) && isLang(planner.lang) && planner.lang !== lang) {
    redirect(`/${planner.lang}`)
  }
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
        endHabit,
        importHabits,
        orderHabits,
        restoreHabit,
        saveDevice,
        setMark,
        setPauses,
        updateHabit,
      }}
    />
  )
}
