import { addDays, startOfWeek, weekday, yearDays, type Day } from './dates'

export type Habit = {
  id: string
  name: string
  /** Veces por semana; 7 = todos los días. */
  perWeek: number
  startsOn: Day
  days: Day[]
}

export type HabitInput = Pick<Habit, 'name' | 'perWeek'>

export const MAX_HABITS = 50
export const MAX_NAME = 60

export function parseHabitInput(input: HabitInput): HabitInput {
  const name = String(input.name).trim().replace(/\s+/g, ' ')
  const perWeek = Number(input.perWeek)
  if (!name || name.length > MAX_NAME) throw new Error('Nombre no válido')
  if (!Number.isInteger(perWeek) || perWeek < 1 || perWeek > 7) {
    throw new Error('Frecuencia no válida')
  }
  return { name, perWeek }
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

/**
 * Los hábitos diarios se miden en días seguidos y los demás en semanas seguidas
 * con la meta cumplida. El periodo en curso suma si ya se cumplió, pero no
 * rompe la racha mientras siga abierto.
 */
export function currentStreak(habit: Habit, today: Day) {
  const daily = habit.perWeek === 7
  const met = daily ? new Set(habit.days) : goalWeeks(habit.days, habit.perWeek)
  const step = daily ? 1 : 7
  let cursor = daily ? today : startOfWeek(today)
  if (!met.has(cursor)) cursor = addDays(cursor, -step)

  let count = 0
  while (met.has(cursor)) {
    count++
    cursor = addDays(cursor, -step)
  }
  return count
}

export function bestStreak(habit: Habit) {
  const daily = habit.perWeek === 7
  const met = daily ? new Set(habit.days) : goalWeeks(habit.days, habit.perWeek)
  const step = daily ? 1 : 7
  let best = 0
  for (const start of met) {
    if (met.has(addDays(start, -step))) continue
    let count = 1
    while (met.has(addDays(start, count * step))) count++
    best = Math.max(best, count)
  }
  return best
}

export const streakLabel = (count: number, perWeek: number) => {
  const unit = perWeek === 7 ? 'día' : 'semana'
  return `${count} ${unit}${count === 1 ? '' : 's'}`
}

export const frequencyLabel = (perWeek: number) =>
  perWeek === 7
    ? 'Todos los días'
    : `${perWeek} ${perWeek === 1 ? 'vez' : 'veces'} por semana`

export type GraphDay = {
  day: Day
  done: number
  total: number
  /** 0 = nada, 4 = todo lo del día. */
  level: 0 | 1 | 2 | 3 | 4
  /** Columna (semana) y fila (lunes = 0) en la cuadrícula del año. */
  column: number
  row: number
}

export function yearGraph(habits: Habit[], year: number): GraphDay[] {
  const sets = habits.map((h) => ({ from: h.startsOn, days: new Set(h.days) }))
  const all = yearDays(year)
  const offset = weekday(all[0])

  return all.map((day, i) => {
    let done = 0
    let total = 0
    for (const { from, days } of sets) {
      const marked = days.has(day)
      if (marked) done++
      if (marked || from <= day) total++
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
    }
  })
}
