import { tr, type Lang } from './i18n'

/**
 * Un día es siempre un texto 'YYYY-MM-DD' en el calendario de la persona.
 * La aritmética se hace en UTC para que ningún cambio de hora la mueva.
 */
export type Day = string

const DAY_MS = 86_400_000

export const MONTHS: Record<Lang, string[]> = {
  es: [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ],
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
}

export const WEEKDAYS: Record<Lang, string[]> = {
  es: [
    'lunes',
    'martes',
    'miércoles',
    'jueves',
    'viernes',
    'sábado',
    'domingo',
  ],
  en: [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ],
}

/** Inicial de cada día, de lunes a domingo. */
export const INITIALS: Record<Lang, string> = { es: 'LMXJVSD', en: 'MTWTFSS' }

const pad = (n: number) => String(n).padStart(2, '0')

export const makeDay = (year: number, month: number, date: number): Day =>
  `${year}-${pad(month + 1)}-${pad(date)}`

export const toDate = (day: Day) => new Date(`${day}T00:00:00Z`)

export const fromDate = (date: Date): Day => date.toISOString().slice(0, 10)

export const addDays = (day: Day, n: number): Day =>
  fromDate(new Date(toDate(day).getTime() + n * DAY_MS))

export const diffDays = (a: Day, b: Day) =>
  Math.round((toDate(a).getTime() - toDate(b).getTime()) / DAY_MS)

/** Lunes = 0, domingo = 6. */
export const weekday = (day: Day) => (toDate(day).getUTCDay() + 6) % 7

export const startOfWeek = (day: Day): Day => addDays(day, -weekday(day))

export const parts = (day: Day) => {
  const [year, month, date] = day.split('-').map(Number)
  return { year, month: month - 1, date }
}

export function monthDays(year: number, month: number): Day[] {
  const total = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  return Array.from({ length: total }, (_, i) => makeDay(year, month, i + 1))
}

export function yearDays(year: number): Day[] {
  return MONTHS.es.flatMap((_, month) => monthDays(year, month))
}

/** Hoy en la zona horaria del dispositivo, o en `timeZone` si se indica. */
export function todayIn(timeZone?: string, now = new Date()): Day {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

export function isDay(value: unknown): value is Day {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }
  const date = toDate(value)
  return !Number.isNaN(date.getTime()) && fromDate(date) === value
}

export const shortDay = (day: Day, lang: Lang) => {
  const { month, date } = parts(day)
  const name = MONTHS[lang][month].slice(0, 3)
  return tr(lang)(`${date} ${name}`, `${name} ${date}`)
}

export const longDay = (day: Day, lang: Lang) => {
  const { month, date } = parts(day)
  const name = MONTHS[lang][month]
  const week = WEEKDAYS[lang][weekday(day)]
  return tr(lang)(`${week} ${date} de ${name}`, `${week}, ${name} ${date}`)
}

export const fullDay = (day: Day, lang: Lang) => {
  const { year, month, date } = parts(day)
  const name = MONTHS[lang][month]
  return tr(lang)(`${date} de ${name} de ${year}`, `${name} ${date}, ${year}`)
}
