import {
  addDays,
  startOfWeek,
  weekday,
  WEEKDAYS,
  yearDays,
  type Day,
} from './dates'
import { tr, type Lang } from './i18n'

export type Schedule = {
  /** Veces por semana; 7 = todos los días. */
  perWeek: number
  /** Días fijos, lunes = 0. Vacío si da igual cuáles. */
  weekdays: number[]
}

export const DAILY: Schedule = { perWeek: 7, weekdays: [] }

/** Días sin llevar el hábito, los dos incluidos. Sin `to`, sigue en pausa. */
export type Pause = { from: Day; to: Day | null }

export type Habit = Schedule & {
  id: string
  name: string
  startsOn: Day
  days: Day[]
  pauses?: Pause[]
  /** Día en que se eliminó conservando sus marcas. */
  endedOn?: Day | null
}

export type HabitInput = Pick<Habit, 'name' | keyof Schedule>

export const MAX_HABITS = 50
export const MAX_NAME = 60

export function parseHabitInput(input: HabitInput): HabitInput {
  const name = String(input.name).trim().replace(/\s+/g, ' ')
  if (!name || name.length > MAX_NAME) throw new Error('Nombre no válido')
  const weekdays = [...new Set((input.weekdays ?? []).map(Number))].sort()
  const perWeek = weekdays.length || Number(input.perWeek)
  if (
    !Number.isInteger(perWeek) ||
    perWeek < 1 ||
    perWeek > 7 ||
    weekdays.some((d) => !Number.isInteger(d) || d < 0 || d > 6)
  ) {
    throw new Error('Frecuencia no válida')
  }
  return { name, perWeek, weekdays: perWeek === 7 ? [] : weekdays }
}

type Pausable = Pick<Habit, 'pauses' | 'endedOn'>

/** Días sin llevarlo: las pausas y, si se eliminó, todo lo que sigue. */
const gaps = ({ pauses = [], endedOn }: Pausable): Pause[] =>
  endedOn ? [...pauses, { from: endedOn, to: null }] : pauses

/** Si el día es de los fijos. Sin días fijos, sirve cualquiera. */
const fits = ({ weekdays }: Schedule, day: Day) =>
  !weekdays.length || weekdays.includes(weekday(day))

const covers = (habit: Pausable, from: Day, to: Day) =>
  gaps(habit).some((p) => p.from <= to && (p.to === null || p.to >= from))

/** Si el hábito toca ese día. En pausa no toca ninguno. */
export const isDue = (habit: Schedule & Pausable, day: Day) =>
  fits(habit, day) && !covers(habit, day, day)

export const isPaused = ({ pauses = [] }: Pausable) =>
  pauses.some((p) => p.to === null)

/** Está en la planilla: ni en pausa ni eliminado. */
export const isActive = (habit: Pausable) => !habit.endedOn && !isPaused(habit)

/** Vuelve a llevarse: el tiempo eliminado queda como una pausa. */
export function restore(habit: Habit, today: Day): Habit {
  const { pauses = [], endedOn } = habit
  const to = addDays(today, -1)
  // Si estaba en pausa al eliminarlo, vuelve también de esa.
  const past = pauses.map((p) => (p.to === null ? { ...p, to } : p))
  const gap = { from: endedOn!, to }
  return {
    ...habit,
    endedOn: null,
    pauses: [...past, gap].filter((p) => p.to! >= p.from),
  }
}

/** Pausa desde hoy, o reanuda desde hoy si ya estaba en pausa. */
export function togglePause(habit: Habit, today: Day): Habit {
  const { pauses = [] } = habit
  if (!isPaused(habit)) {
    return { ...habit, pauses: [...pauses, { from: today, to: null }] }
  }
  const to = addDays(today, -1)
  return {
    ...habit,
    pauses: pauses
      .map((p) => (p.to === null ? { ...p, to } : p))
      .filter((p) => p.to! >= p.from),
  }
}

/** Lo que cuenta para «hoy 2 de 4»: lo que toca y lo que se hizo de más. */
export function dayCount(habits: Habit[], day: Day) {
  const done = habits.filter((h) => h.days.includes(day))
  const total = habits.filter((h) => isDue(h, day) || done.includes(h))
  return { done: done.length, total: total.length }
}

/** Avance hacia la meta de la semana de ese día. */
export function weekCount(habit: Habit, day: Day) {
  const from = startOfWeek(day)
  const to = addDays(from, 6)
  return habit.days.filter((d) => d >= from && d <= to && fits(habit, d)).length
}

/**
 * Lo que toca un día. Un hábito de varias veces por semana deja de estar
 * pendiente al llegar a su meta, y no puede faltar si ya no sobran días.
 */
export function dayPlan(habits: Habit[], day: Day) {
  return habits.flatMap((habit) => {
    const done = habit.days.includes(day)
    if (!done && !isDue(habit, day)) return []
    const week = weekCount(habit, day)
    const missing = habit.perWeek - week
    const free = !countsDays(habit)
    return {
      habit,
      done,
      week,
      pending: !done && (!free || missing > 0),
      lastChance: free && !done && missing > 0 && missing === 7 - weekday(day),
    }
  })
}

export const withMark = (habit: Habit, day: Day, done: boolean): Habit => {
  const days = habit.days.filter((d) => d !== day)
  return { ...habit, days: done ? [...days, day] : days }
}

function goalWeeks(days: Iterable<Day>, perWeek: number) {
  const counts = new Map<Day, number>()
  for (const day of days) {
    const week = startOfWeek(day)
    counts.set(week, (counts.get(week) ?? 0) + 1)
  }
  return new Set([...counts].filter(([, n]) => n >= perWeek).map(([w]) => w))
}

/** Los diarios y los de días fijos llevan la racha en días; el resto, en semanas. */
export const countsDays = ({ perWeek, weekdays }: Schedule) =>
  perWeek === 7 || weekdays.length > 0

/** Periodos cumplidos y cómo pasar al siguiente o al anterior. */
function periods(habit: Habit) {
  const met = countsDays(habit)
    ? new Set(habit.days.filter((day) => fits(habit, day)))
    : goalWeeks(habit.days, habit.perWeek)
  const last = [...met].reduce((a, b) => (a > b ? a : b), '')
  /** Salta lo que no toca, salvo que se haya cumplido de todas formas. */
  const skip = (from: Day, step: number, due: (day: Day) => boolean): Day => {
    let day = addDays(from, step)
    while (!due(day) && !met.has(day)) {
      const open = gaps(habit).find((p) => p.to === null)
      if (step > 0 && open && day >= open.from && day > last) return ''
      day = addDays(day, step)
    }
    return day
  }
  if (!countsDays(habit)) {
    return {
      met,
      move: (week: Day, way: 1 | -1) =>
        skip(week, way * 7, (w) => !covers(habit, w, addDays(w, 6))),
    }
  }
  return {
    met,
    move: (day: Day, way: 1 | -1) => skip(day, way, (d) => isDue(habit, d)),
  }
}

/**
 * El día o la semana en curso suma si ya se cumplió, pero no rompe la racha
 * mientras siga abierto.
 */
export function currentStreak(habit: Habit, today: Day) {
  const { met, move } = periods(habit)
  let cursor = countsDays(habit) ? today : startOfWeek(today)
  if (!met.has(cursor)) cursor = move(cursor, -1)

  let count = 0
  while (met.has(cursor)) {
    count++
    cursor = move(cursor, -1)
  }
  return count
}

export function bestStreak(habit: Habit) {
  const { met, move } = periods(habit)
  let best = 0
  for (const start of met) {
    if (met.has(move(start, -1))) continue
    let count = 0
    for (let day = start; met.has(day); day = move(day, 1)) count++
    best = Math.max(best, count)
  }
  return best
}

export function streakLabel(count: number, schedule: Schedule, lang: Lang) {
  const t = tr(lang)
  const unit = countsDays(schedule) ? t('día', 'day') : t('semana', 'week')
  return `${count} ${unit}${count === 1 ? '' : 's'}`
}

export function frequencyLabel({ perWeek, weekdays }: Schedule, lang: Lang) {
  const t = tr(lang)
  if (perWeek === 7) return t('Todos los días', 'Every day')
  const fixed = weekdays.join('')
  if (fixed === '01234') return t('De lunes a viernes', 'Weekdays')
  if (fixed === '56') return t('Sábados y domingos', 'Weekends')
  if (fixed) {
    const names = new Intl.ListFormat(lang).format(
      weekdays.map((d) => WEEKDAYS[lang][d])
    )
    return names[0].toUpperCase() + names.slice(1)
  }
  return perWeek === 1
    ? t('1 vez por semana', 'Once a week')
    : t(`${perWeek} veces por semana`, `${perWeek} times a week`)
}

/** Para usarla dentro de una frase: en inglés los días van con mayúscula. */
export const inlineFrequency = (schedule: Schedule, lang: Lang) => {
  const label = frequencyLabel(schedule, lang)
  return schedule.weekdays.length && lang === 'en' ? label : label.toLowerCase()
}

export type GraphDay = {
  day: Day
  done: number
  total: number
  /** 0 = nada, 4 = todo lo del día. */
  level: 0 | 1 | 2 | 3 | 4
  /** Columna (semana) y fila (lunes = 0) en la cuadrícula del año. */
  column: number
  row: number
  /** Hábitos que se eliminaron ese día. */
  ended: string[]
}

export function yearGraph(habits: Habit[], year: number): GraphDay[] {
  const sets = habits.map((h) => ({ habit: h, days: new Set(h.days) }))
  const all = yearDays(year)
  const offset = weekday(all[0])

  return all.map((day, i) => {
    let done = 0
    let total = 0
    for (const { habit, days } of sets) {
      const marked = days.has(day)
      if (marked) done++
      if (marked || (habit.startsOn <= day && isDue(habit, day))) total++
    }
    return {
      day,
      done,
      total,
      level: (done === 0
        ? 0
        : Math.max(1, Math.floor((done / total) * 4))) as GraphDay['level'],
      column: Math.floor((i + offset) / 7),
      row: (i + offset) % 7,
      ended: habits.filter((h) => h.endedOn === day).map((h) => h.name),
    }
  })
}
