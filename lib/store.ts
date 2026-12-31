import { sameName } from './assistant'
import { addDays, fromDate, isDay, toDate, todayIn, type Day } from './dates'
import {
  MAX_HABITS,
  parseHabitInput,
  type Habit,
  type HabitInput,
  type Pause,
} from './habits'
import { asLang, type Lang } from './i18n'
import { prisma } from './prisma'

/**
 * Lo que se puede hacer con la planilla de una persona. Lo usan la app
 * (app/actions.ts) y los asistentes (lib/mcp.ts), con el usuario ya verificado.
 */

const DEFAULT_TIME_ZONE = 'America/Bogota'

export class NotFound extends Error {}

const readPause = (text: string): Pause => {
  const [from, to] = text.split('/')
  return { from, to: to || null }
}

function writePauses(pauses: Pause[] = []) {
  if (
    pauses.length > 500 ||
    pauses.some((p) => !isDay(p.from) || (p.to !== null && !isDay(p.to)))
  ) {
    throw new Error('Pausa no válida')
  }
  return pauses.map((p) => `${p.from}/${p.to ?? ''}`)
}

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
        orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
      },
    },
  })
  const habits: Habit[] = user.habits.map((row) => ({
    id: row.id,
    name: row.name,
    perWeek: row.perWeek,
    weekdays: row.weekdays,
    startsOn: fromDate(row.startsOn),
    pauses: row.pauses.map(readPause),
    endedOn: row.endedOn && fromDate(row.endedOn),
    days: row.entries.map((entry) => fromDate(entry.day)),
  }))
  return {
    habits,
    timeZone: user.timeZone,
    lang: user.lang,
    /** Para que el navegador sepa si guarda algo más nuevo que esta copia. */
    loadedAt: Date.now(),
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
  if (owned !== ids.length) throw new NotFound('Hábito no encontrado')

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

/** Al final de la planilla. */
async function nextPosition(userId: string) {
  const { _max } = await prisma.habit.aggregate({
    where: { userId },
    _max: { position: true },
  })
  return (_max.position ?? -1) + 1
}

/** Los eliminados no ocupan lugar en la planilla. */
async function requireRoom(userId: string) {
  const used = await prisma.habit.count({ where: { userId, endedOn: null } })
  if (used >= MAX_HABITS) throw new Error('Demasiados hábitos')
}

export async function createHabit(
  userId: string,
  input: HabitInput,
  startsOn: Day
): Promise<Habit> {
  const data = parseHabitInput(input)
  const date = requirePastDay(startsOn)
  await requireRoom(userId)
  const habit = await prisma.habit.create({
    data: {
      ...data,
      startsOn: date,
      userId,
      position: await nextPosition(userId),
    },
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

/** Lo saca de la planilla y conserva sus marcas. */
export async function endHabit(userId: string, id: string, day: Day) {
  const { count } = await prisma.habit.updateMany({
    where: { id: String(id), userId },
    data: { endedOn: requirePastDay(day) },
  })
  if (!count) throw new NotFound('Hábito no encontrado')
}

export async function restoreHabit(
  userId: string,
  id: string,
  pauses: Pause[]
) {
  await requireRoom(userId)
  const { count } = await prisma.habit.updateMany({
    where: { id: String(id), userId },
    data: { endedOn: null, pauses: writePauses(pauses) },
  })
  if (!count) throw new NotFound('Hábito no encontrado')
}

export async function setPauses(userId: string, id: string, pauses: Pause[]) {
  const { count } = await prisma.habit.updateMany({
    where: { id: String(id), userId },
    data: { pauses: writePauses(pauses) },
  })
  if (!count) throw new NotFound('Hábito no encontrado')
}

/** Guarda el orden de la planilla. Los que no vengan quedan donde estaban. */
export async function orderHabits(userId: string, ids: string[]) {
  await prisma.$transaction(
    ids.slice(0, MAX_HABITS).map((id, position) =>
      prisma.habit.updateMany({
        where: { id: String(id), userId },
        data: { position },
      })
    )
  )
}

/**
 * Pasa a la cuenta la planilla que se llevaba en el navegador. Un hábito con
 * el mismo nombre no se repite: se le suman las marcas.
 */
export async function importHabits(userId: string, list: Habit[]) {
  const { habits } = await getPlanner(userId)
  const known = habits.map(({ id, name, endedOn }) => ({
    id,
    name,
    ended: Boolean(endedOn),
  }))
  const incoming = list.slice(0, 200).map((habit) => ({
    data: parseHabitInput(habit),
    startsOn: requirePastDay(habit.startsOn),
    pauses: writePauses(habit.pauses),
    endedOn: habit.endedOn ? requirePastDay(habit.endedOn) : null,
    days: [...new Set(habit.days)].slice(0, 5000).map(requirePastDay),
  }))
  /** Uno eliminado no se junta con el que se lleva ahora. */
  const match = ({ data, endedOn }: (typeof incoming)[0]) =>
    known.find(
      (h) => h.ended === Boolean(endedOn) && sameName(h.name, data.name)
    )
  const active = known.filter((h) => !h.ended).length
  const extra = incoming.filter((item) => !item.endedOn && !match(item))
  if (active + extra.length > MAX_HABITS) {
    throw new Error('Demasiados hábitos')
  }
  let position = await nextPosition(userId)
  await prisma.$transaction(async (tx) => {
    for (const item of incoming) {
      const { data, startsOn, pauses, endedOn, days } = item
      let habit = match(item)
      if (!habit) {
        const created = await tx.habit.create({
          data: {
            ...data,
            startsOn,
            pauses,
            endedOn,
            userId,
            position: position++,
          },
          select: { id: true, name: true },
        })
        habit = { ...created, ended: Boolean(endedOn) }
        known.push(habit)
      }
      await tx.entry.createMany({
        data: days.map((day) => ({ habitId: habit.id, day })),
        skipDuplicates: true,
      })
    }
  })
}

/** Borra la cuenta con todo lo suyo: hábitos, marcas, sesiones y permisos. */
export const deleteAccount = (userId: string) =>
  prisma.user.delete({ where: { id: userId } })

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
