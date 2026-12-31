import { addDays, weekday, type Day } from './dates'
import { isDue, type Habit } from './habits'
import type { Lang } from './i18n'

// Pseudoaleatorio estable: el servidor y el navegador dibujan lo mismo.
const noise = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return x - Math.floor(x)
}

const SAMPLES = [
  {
    name: { es: 'Leer 20 minutos', en: 'Read for 20 minutes' },
    perWeek: 7,
    weekdays: [],
    odds: 0.86,
    since: 364,
  },
  {
    name: { es: 'Entrenar', en: 'Work out' },
    perWeek: 4,
    weekdays: [],
    odds: 0.78,
    since: 290,
  },
  {
    name: { es: 'Dormir antes de las 11', en: 'In bed by 11' },
    perWeek: 5,
    weekdays: [],
    odds: 0.66,
    since: 210,
  },
  {
    name: { es: 'Practicar inglés', en: 'Practice Spanish' },
    perWeek: 3,
    weekdays: [0, 2, 4],
    odds: 0.88,
    since: 120,
  },
]

/** Los nombres de los hábitos de ejemplo, en el orden de la planilla. */
export const sampleNames = (lang: Lang) => SAMPLES.map(({ name }) => name[lang])

export function demoHabits(today: Day, lang: Lang): Habit[] {
  return SAMPLES.map(({ name, perWeek, weekdays, odds, since }, h) => {
    const days: Day[] = []
    for (let ago = since; ago >= 0; ago--) {
      const day = addDays(today, -ago)
      if (!isDue({ perWeek, weekdays }, day)) continue
      const slump = Math.sin((ago + h * 17) / 23) * 0.18
      const weekend = weekday(day) > 4 ? 0.15 : 0
      const recent = ago > 0 && ago < 6 && h === 0 ? 1 : 0
      if (
        ago === 0 ? h === 0 : noise(ago, h) < odds + slump - weekend + recent
      ) {
        days.push(day)
      }
    }
    return {
      id: `demo-${h}`,
      name: name[lang],
      perWeek,
      weekdays,
      startsOn: addDays(today, -since),
      days,
    }
  })
}
