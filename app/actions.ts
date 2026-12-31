'use server'

import { getUser } from '@/lib/auth'
import { saveReminder as storeReminder } from '@/lib/reminders'
import type { Day } from '@/lib/dates'
import type { Habit, HabitInput, Pause } from '@/lib/habits'
import { asLang, type Lang } from '@/lib/i18n'
import * as store from '@/lib/store'

async function requireUserId() {
  const user = await getUser()
  if (!user) throw new Error('Sin sesión')
  return user.id
}

/** `false` si el hábito ya no existe: no sirve de nada reintentar. */
export async function setMark(habitId: string, day: Day, done: boolean) {
  try {
    await store.setMarks(await requireUserId(), [habitId], [day], done)
    return true
  } catch (error) {
    if (error instanceof store.NotFound) return false
    throw error
  }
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

export async function endHabit(id: string, day: Day) {
  await store.endHabit(await requireUserId(), id, day)
}

export async function restoreHabit(id: string, pauses: Pause[]) {
  await store.restoreHabit(await requireUserId(), id, pauses)
}

export async function setPauses(id: string, pauses: Pause[]) {
  await store.setPauses(await requireUserId(), id, pauses)
}

export async function orderHabits(ids: string[]) {
  await store.orderHabits(await requireUserId(), ids)
}

export async function importHabits(habits: Habit[]) {
  await store.importHabits(await requireUserId(), habits)
}

export async function saveReminder(
  hour: number | null,
  subscription?: PushSubscriptionJSON
) {
  await storeReminder(await requireUserId(), hour, subscription)
}

export async function deleteAccount() {
  await store.deleteAccount(await requireUserId())
}

export async function saveDevice(timeZone: string, lang: Lang) {
  await store.saveDevice(await requireUserId(), String(timeZone), asLang(lang))
}

export async function removeConnection(clientId: string) {
  await store.removeConnection(await requireUserId(), clientId)
}
