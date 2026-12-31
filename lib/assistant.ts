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
  inlineFrequency,
  dayCount,
  isDue,
  isPaused,
  streakLabel,
  weekCount,
  type Habit,
} from './habits'
import { tr, type Lang } from './i18n'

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
export function findHabit(habits: Habit[], ref: string, lang: Lang): Habit {
  const t = tr(lang)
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
      t(
        `«${ref}» puede ser más de un hábito. Usa el id: `,
        `“${ref}” could be more than one habit. Use the id: `
      ) + `${found.map((h) => `${h.name} (${h.id})`).join(', ')}.`
    )
  }
  throw new AssistantError(
    habits.length
      ? t(
          `No hay un hábito «${ref}». Los que hay: `,
          `There is no habit “${ref}”. Existing ones: `
        ) + `${habits.map((h) => h.name).join(', ')}.`
      : t(
          'La planilla está vacía. Crea primero un hábito.',
          'The sheet is empty. Create a habit first.'
        )
  )
}

export function readDay(
  value: string | undefined,
  today: Day,
  lang: Lang
): Day {
  const t = tr(lang)
  const text = plain(value ?? 'hoy')
  const day =
    text === 'hoy' || text === 'today'
      ? today
      : text === 'ayer' || text === 'yesterday'
        ? addDays(today, -1)
        : text
  if (!isDay(day)) {
    throw new AssistantError(
      t(
        `«${value}» no es una fecha válida. Usa "hoy", "ayer" o AAAA-MM-DD.`,
        `“${value}” is not a valid date. Use "today", "yesterday" or YYYY-MM-DD.`
      )
    )
  }
  if (day > today) {
    throw new AssistantError(
      t(
        `${day} aún no llega: hoy es ${today}. Solo se marcan días pasados o el de hoy.`,
        `${day} hasn’t come yet: today is ${today}. Only today or past days can be marked.`
      )
    )
  }
  return day
}

export function readRange(
  from: string | undefined,
  to: string | undefined,
  today: Day,
  lang: Lang
) {
  const t = tr(lang)
  const end = readDay(to, today, lang)
  const start = from ? readDay(from, today, lang) : addDays(end, -29)
  if (start > end) {
    throw new AssistantError(
      t('«from» debe ser anterior a «to».', '“from” must be before “to”.')
    )
  }
  if (diffDays(end, start) >= MAX_RANGE) {
    throw new AssistantError(
      t(
        `El rango máximo es de ${MAX_RANGE} días.`,
        `The longest range is ${MAX_RANGE} days.`
      )
    )
  }
  return { start, end }
}

/** Días seguidos como «2026-12-01 a 2026-12-05», para que quepan meses enteros. */
export function dayRanges(days: Day[], lang: Lang): string {
  const runs: [Day, Day][] = []
  for (const day of [...days].sort()) {
    const last = runs.at(-1)
    if (last && addDays(last[1], 1) === day) last[1] = day
    else runs.push([day, day])
  }
  return runs
    .map(([a, b]) => (a === b ? a : `${a} ${tr(lang)('a', 'to')} ${b}`))
    .join(', ')
}

const between = (days: Day[], start: Day, end: Day) =>
  days.filter((d) => d >= start && d <= end)

/** Cómo va un hábito en un día dado, con su semana y su racha a la fecha. */
export function habitStatus(habit: Habit, day: Day, lang: Lang) {
  // La racha se mira desde ese día, sin contar lo que vino después.
  const past = { ...habit, days: habit.days.filter((d) => d <= day) }
  return {
    id: habit.id,
    name: habit.name,
    goal: frequencyLabel(habit, lang),
    perWeek: habit.perWeek,
    weekdays: habit.weekdays.map((d) => WEEKDAYS[lang][d]),
    due: isDue(habit, day),
    paused: isPaused(habit),
    done: habit.days.includes(day),
    doneThisWeek: weekCount(habit, day),
    streak: streakLabel(currentStreak(past, day), habit, lang),
  }
}

/** «semana 2 de 4 · racha 3 semanas» */
export const weekLine = (
  h: { doneThisWeek: number; perWeek: number; streak: string },
  lang: Lang
) =>
  tr(lang)(
    `semana ${h.doneThisWeek} de ${h.perWeek} · racha ${h.streak}`,
    `week ${h.doneThisWeek} of ${h.perWeek} · streak ${h.streak}`
  )

export function dayReport(habits: Habit[], day: Day, today: Day, lang: Lang) {
  const t = tr(lang)
  const list = habits.map((habit) => habitStatus(habit, day, lang))
  const { done, total } = dayCount(habits, day)
  const when = `${longDay(day, lang)}${t(' de ', ', ')}${parts(day).year}${day === today ? t(', hoy', ', today') : ''}`
  const text = list.length
    ? [
        `${when} (${day}): ${done} ${t('de', 'of')} ${total} ${t('marcados', 'marked')}.`,
        ...list.map(
          (h) =>
            `[${h.done ? 'x' : h.due ? ' ' : '-'}] ${h.name}${h.paused ? t(' (en pausa)', ' (paused)') : h.due ? '' : t(' (no toca ese día)', ' (not due that day)')} · ${weekLine(h, lang)}`
        ),
      ].join('\n')
    : `${when} (${day}). ${t('La planilla está vacía.', 'The sheet is empty.')}`
  return { text, data: { today, day, done, total, habits: list } }
}

const endedNote = (day: Day | null, lang: Lang) =>
  day ? tr(lang)(`, eliminado el ${day}`, `, deleted on ${day}`) : ''

export function historyReport(
  habits: Habit[],
  start: Day,
  end: Day,
  lang: Lang
) {
  const total = diffDays(end, start) + 1
  const list = habits.map((habit) => {
    const days = between(habit.days, start, end).sort()
    return {
      id: habit.id,
      name: habit.name,
      endedOn: habit.endedOn ?? null,
      count: days.length,
      days,
    }
  })
  const text = [
    tr(lang)(
      `Del ${start} al ${end} (${total} días):`,
      `From ${start} to ${end} (${total} days):`
    ),
    ...list.map(
      (h) =>
        `- ${h.name}${endedNote(h.endedOn, lang)}: ${h.count}${h.count ? ` · ${dayRanges(h.days, lang)}` : ''}`
    ),
  ].join('\n')
  return {
    text,
    data: { from: start, to: end, totalDays: total, habits: list },
  }
}

export function yearReport(
  habits: Habit[],
  year: number,
  today: Day,
  lang: Lang
) {
  const t = tr(lang)
  const list = habits.map((habit) => {
    const days = habit.days.filter((d) => d.startsWith(`${year}-`))
    return {
      id: habit.id,
      name: habit.name,
      goal: frequencyLabel(habit, lang),
      daysInYear: days.length,
      endedOn: habit.endedOn ?? null,
      byMonth: Array.from(
        { length: 12 },
        (_, month) => days.filter((d) => parts(d).month === month).length
      ),
      currentStreak: streakLabel(currentStreak(habit, today), habit, lang),
      bestStreak: streakLabel(bestStreak(habit), habit, lang),
    }
  })
  const text = [
    t(
      `Constancia en ${year}. Las rachas son a hoy, ${today}. «Por mes» va de enero a diciembre.`,
      `Summary of ${year}. Streaks are as of today, ${today}. “By month” runs from January to December.`
    ),
    ...list.map(
      (h, i) =>
        `- ${h.name} (${inlineFrequency(habits[i], lang)})${endedNote(h.endedOn, lang)}: ${h.daysInYear} ${h.daysInYear === 1 ? t('día', 'day') : t('días', 'days')} · ${t('racha', 'streak')} ${h.currentStreak} · ${t('mejor', 'best')} ${h.bestStreak} · ${t('por mes', 'by month')} ${h.byMonth.join(' ')}`
    ),
  ].join('\n')
  return { text, data: { year, today, habits: list } }
}
