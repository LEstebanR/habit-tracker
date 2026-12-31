import {
  addDays,
  diffDays,
  isDay,
  longDay,
  parts,
  WEEKDAYS,
  type Day,
} from './dates'
import {
  bestStreak,
  currentStreak,
  frequencyLabel,
  dayCount,
  isDue,
  streakLabel,
  weekCount,
  type Habit,
} from './habits'

/** Error que el asistente puede leer y corregir. */
export class AssistantError extends Error {}

export const MAX_RANGE = 366

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()

export const sameName = (a: string, b: string) => plain(a) === plain(b)

/** Encuentra un hábito por id o por nombre, sin exigir tildes ni el nombre completo. */
export function findHabit(habits: Habit[], ref: string): Habit {
  const byId = habits.find((h) => h.id === ref)
  if (byId) return byId
  const wanted = plain(ref)
  const exact = habits.filter((h) => plain(h.name) === wanted)
  const found = exact.length
    ? exact
    : habits.filter((h) => wanted && plain(h.name).includes(wanted))
  if (found.length === 1) return found[0]
  if (found.length > 1) {
    throw new AssistantError(
      `«${ref}» puede ser más de un hábito. Usa el id: ${found
        .map((h) => `${h.name} (${h.id})`)
        .join(', ')}.`
    )
  }
  throw new AssistantError(
    habits.length
      ? `No hay un hábito «${ref}». Los que hay: ${habits.map((h) => h.name).join(', ')}.`
      : 'La planilla está vacía. Crea primero un hábito.'
  )
}

export function readDay(value: string | undefined, today: Day): Day {
  const text = plain(value ?? 'hoy')
  const day =
    text === 'hoy' || text === 'today'
      ? today
      : text === 'ayer' || text === 'yesterday'
        ? addDays(today, -1)
        : text
  if (!isDay(day)) {
    throw new AssistantError(
      `«${value}» no es una fecha válida. Usa "hoy", "ayer" o AAAA-MM-DD.`
    )
  }
  if (day > today) {
    throw new AssistantError(
      `${day} aún no llega: hoy es ${today}. Solo se marcan días pasados o el de hoy.`
    )
  }
  return day
}

export function readRange(
  from: string | undefined,
  to: string | undefined,
  today: Day
) {
  const end = readDay(to, today)
  const start = from ? readDay(from, today) : addDays(end, -29)
  if (start > end) throw new AssistantError('«from» debe ser anterior a «to».')
  if (diffDays(end, start) >= MAX_RANGE) {
    throw new AssistantError(`El rango máximo es de ${MAX_RANGE} días.`)
  }
  return { start, end }
}

/** Días seguidos como «2026-12-01 a 2026-12-05», para que quepan meses enteros. */
export function dayRanges(days: Day[]): string {
  const runs: [Day, Day][] = []
  for (const day of [...days].sort()) {
    const last = runs.at(-1)
    if (last && addDays(last[1], 1) === day) last[1] = day
    else runs.push([day, day])
  }
  return runs.map(([a, b]) => (a === b ? a : `${a} a ${b}`)).join(', ')
}

const between = (days: Day[], start: Day, end: Day) =>
  days.filter((d) => d >= start && d <= end)

/** Cómo va un hábito en un día dado, con su semana y su racha a la fecha. */
export function habitStatus(habit: Habit, day: Day) {
  // La racha se mira desde ese día, sin contar lo que vino después.
  const past = { ...habit, days: habit.days.filter((d) => d <= day) }
  return {
    id: habit.id,
    name: habit.name,
    goal: frequencyLabel(habit),
    perWeek: habit.perWeek,
    weekdays: habit.weekdays.map((d) => WEEKDAYS[d]),
    due: isDue(habit, day),
    done: habit.days.includes(day),
    doneThisWeek: weekCount(habit, day),
    streak: streakLabel(currentStreak(past, day), habit),
  }
}

export function dayReport(habits: Habit[], day: Day, today: Day) {
  const list = habits.map((habit) => habitStatus(habit, day))
  const { done, total } = dayCount(habits, day)
  const when = `${longDay(day)} de ${parts(day).year}${day === today ? ', hoy' : ''}`
  const text = list.length
    ? [
        `${when} (${day}): ${done} de ${total} marcados.`,
        ...list.map(
          (h) =>
            `[${h.done ? 'x' : h.due ? ' ' : '-'}] ${h.name}${h.due ? '' : ' (no toca ese día)'} · semana ${h.doneThisWeek} de ${h.perWeek} · racha ${h.streak}`
        ),
      ].join('\n')
    : `${when} (${day}). La planilla está vacía.`
  return { text, data: { today, day, done, total, habits: list } }
}

export function historyReport(habits: Habit[], start: Day, end: Day) {
  const total = diffDays(end, start) + 1
  const list = habits.map((habit) => {
    const days = between(habit.days, start, end).sort()
    return { id: habit.id, name: habit.name, count: days.length, days }
  })
  const text = [
    `Del ${start} al ${end} (${total} días):`,
    ...list.map(
      (h) =>
        `- ${h.name}: ${h.count}${h.count ? ` · ${dayRanges(h.days)}` : ''}`
    ),
  ].join('\n')
  return {
    text,
    data: { from: start, to: end, totalDays: total, habits: list },
  }
}

export function yearReport(habits: Habit[], year: number, today: Day) {
  const list = habits.map((habit) => {
    const days = habit.days.filter((d) => d.startsWith(`${year}-`))
    return {
      id: habit.id,
      name: habit.name,
      goal: frequencyLabel(habit),
      daysInYear: days.length,
      byMonth: Array.from(
        { length: 12 },
        (_, month) => days.filter((d) => parts(d).month === month).length
      ),
      currentStreak: streakLabel(currentStreak(habit, today), habit),
      bestStreak: streakLabel(bestStreak(habit), habit),
    }
  })
  const text = [
    `Constancia en ${year}. Las rachas son a hoy, ${today}. «Por mes» va de enero a diciembre.`,
    ...list.map(
      (h) =>
        `- ${h.name} (${h.goal.toLowerCase()}): ${h.daysInYear} ${h.daysInYear === 1 ? 'día' : 'días'} · racha ${h.currentStreak} · mejor ${h.bestStreak} · por mes ${h.byMonth.join(' ')}`
    ),
  ].join('\n')
  return { text, data: { year, today, habits: list } }
}
