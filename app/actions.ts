'use server'

import { getUser } from '@/lib/auth'
import type { Day } from '@/lib/dates'
import type { Habit, HabitInput } from '@/lib/habits'
import { asLang, type Lang } from '@/lib/i18n'
import * as store from '@/lib/store'

async function requireUserId() {
  const user = await getUser()
  if (!user) throw new Error('Sin sesión')
  return user.id
}

export async function setMark(habitId: string, day: Day, done: boolean) {
  await store.setMarks(await requireUserId(), [habitId], [day], done)
}

export async function createHabit(
  input: HabitInput,
  startsOn: Day
): Promise<Habit> {
  return store.createHabit(await requireUserId(), input, startsOn)
}

export async function updateHabit(id: string, input: HabitInput) {
  await store.updateHabit(await requireUserId(), id, input)
}

export async function deleteHabit(id: string) {
  await store.deleteHabit(await requireUserId(), id)
}

export async function saveDevice(timeZone: string, lang: Lang) {
  await store.saveDevice(await requireUserId(), String(timeZone), asLang(lang))
}

export async function removeConnection(clientId: string) {
  await store.removeConnection(await requireUserId(), clientId)
}
