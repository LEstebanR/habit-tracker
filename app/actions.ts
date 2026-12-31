'use server'

import { getUser } from '@/lib/auth'
import {
  addDays,
  fromDate,
  isDay,
  toDate,
  todayIn,
  type Day,
} from '@/lib/dates'
import {
  MAX_HABITS,
  parseHabitInput,
  type Habit,
  type HabitInput,
} from '@/lib/habits'
import { prisma } from '@/lib/prisma'

async function requireUserId() {
  const user = await getUser()
  if (!user) throw new Error('Sin sesión')
  return user.id
}

/** Acepta el "hoy" de cualquier zona horaria, pero nada posterior. */
function requirePastDay(day: Day) {
  if (!isDay(day) || day < '2000-01-01' || day > addDays(todayIn('UTC'), 1)) {
    throw new Error('Día no válido')
  }
  return toDate(day)
}

export async function setMark(habitId: string, day: Day, done: boolean) {
  const userId = await requireUserId()
  const date = requirePastDay(day)
  const habit = await prisma.habit.findFirst({
    where: { id: String(habitId), userId },
    select: { id: true },
  })
  if (!habit) throw new Error('Hábito no encontrado')

  if (done) {
    await prisma.entry.createMany({
      data: { habitId: habit.id, day: date },
      skipDuplicates: true,
    })
  } else {
    await prisma.entry.deleteMany({ where: { habitId: habit.id, day: date } })
  }
}

export async function createHabit(
  input: HabitInput,
  startsOn: Day
): Promise<Habit> {
  const userId = await requireUserId()
  const data = parseHabitInput(input)
  const date = requirePastDay(startsOn)
  if ((await prisma.habit.count({ where: { userId } })) >= MAX_HABITS) {
    throw new Error('Demasiados hábitos')
  }
  const habit = await prisma.habit.create({
    data: { ...data, startsOn: date, userId },
  })
  return { id: habit.id, ...data, startsOn: fromDate(date), days: [] }
}

export async function updateHabit(id: string, input: HabitInput) {
  const userId = await requireUserId()
  const { count } = await prisma.habit.updateMany({
    where: { id: String(id), userId },
    data: parseHabitInput(input),
  })
  if (!count) throw new Error('Hábito no encontrado')
}

export async function deleteHabit(id: string) {
  const userId = await requireUserId()
  await prisma.habit.deleteMany({ where: { id: String(id), userId } })
}
