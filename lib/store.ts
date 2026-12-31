import { addDays, fromDate, isDay, toDate, todayIn, type Day } from './dates'
import {
  MAX_HABITS,
  parseHabitInput,
  type Habit,
  type HabitInput,
} from './habits'
import { asLang, type Lang } from './i18n'
import { prisma } from './prisma'

/**
 * Lo que se puede hacer con la planilla de una persona. Lo usan la app
 * (app/actions.ts) y los asistentes (lib/mcp.ts), con el usuario ya verificado.
 */

const DEFAULT_TIME_ZONE = 'America/Bogota'

/** Acepta el "hoy" de cualquier zona horaria, pero nada posterior. */
function requirePastDay(day: Day) {
  if (!isDay(day) || day < '2000-01-01' || day > addDays(todayIn('UTC'), 1)) {
    throw new Error('Día no válido')
  }
  return toDate(day)
}

export async function getPlanner(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      timeZone: true,
      lang: true,
      habits: {
        include: { entries: { select: { day: true } } },
        orderBy: { createdAt: 'asc' },
      },
    },
  })
  const habits: Habit[] = user.habits.map((row) => ({
    id: row.id,
    name: row.name,
    perWeek: row.perWeek,
    weekdays: row.weekdays,
    startsOn: fromDate(row.startsOn),
    days: row.entries.map((entry) => fromDate(entry.day)),
  }))
  return {
    habits,
    timeZone: user.timeZone,
    lang: user.lang,
    today: todayIn(user.timeZone ?? DEFAULT_TIME_ZONE),
  }
}

/** Lo que los asistentes necesitan saber de la persona: su «hoy» y su idioma. */
export async function saveDevice(userId: string, timeZone: string, lang: Lang) {
  todayIn(timeZone) // Falla si la zona no existe.
  await prisma.user.update({ where: { id: userId }, data: { timeZone, lang } })
}

export async function getLang(userId: string): Promise<Lang> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { lang: true },
  })
  return asLang(user?.lang)
}

export async function setMarks(
  userId: string,
  habitIds: string[],
  days: Day[],
  done: boolean
) {
  const ids = [...new Set(habitIds.map(String))]
  const dates = days.map(requirePastDay)
  const owned = await prisma.habit.count({ where: { id: { in: ids }, userId } })
  if (owned !== ids.length) throw new Error('Hábito no encontrado')

  if (done) {
    await prisma.entry.createMany({
      data: ids.flatMap((habitId) => dates.map((day) => ({ habitId, day }))),
      skipDuplicates: true,
    })
  } else {
    await prisma.entry.deleteMany({
      where: { habitId: { in: ids }, day: { in: dates } },
    })
  }
}

export async function createHabit(
  userId: string,
  input: HabitInput,
  startsOn: Day
): Promise<Habit> {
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

export async function updateHabit(
  userId: string,
  id: string,
  input: HabitInput
) {
  const { count } = await prisma.habit.updateMany({
    where: { id: String(id), userId },
    data: parseHabitInput(input),
  })
  if (!count) throw new Error('Hábito no encontrado')
}

export async function deleteHabit(userId: string, id: string) {
  await prisma.habit.deleteMany({ where: { id: String(id), userId } })
}

/** Asistentes con permiso vigente sobre la planilla. */
export async function getConnections(userId: string) {
  const consents = await prisma.oauthConsent.findMany({
    where: { userId },
    include: { oauthclient: { select: { name: true, redirectUris: true } } },
    orderBy: { createdAt: 'desc' },
  })
  return consents.map(({ clientId, createdAt, oauthclient }) => ({
    clientId,
    name: oauthclient.name ?? 'Asistente sin nombre',
    since: fromDate(createdAt),
  }))
}

export const isConnected = async (userId: string, clientId: string) =>
  (await prisma.oauthConsent.count({ where: { userId, clientId } })) > 0

export async function removeConnection(userId: string, clientId: string) {
  const where = { userId, clientId: String(clientId) }
  await prisma.$transaction([
    prisma.oauthRefreshToken.deleteMany({ where }),
    prisma.oauthAccessToken.deleteMany({ where }),
    prisma.oauthConsent.deleteMany({ where }),
  ])
}
