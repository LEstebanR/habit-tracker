import type { Day } from './dates'
import type { Habit } from './habits'
import type { Lang } from './i18n'

export const CARD_URI = 'ui://hoy-tambien/planilla.html'

/** Va en `_meta` del resultado: lo lee la tarjeta y no gasta contexto del asistente. */
export const CARD_KEY = 'hoy-tambien/card'

export type Card = {
  kind: 'week' | 'year'
  lang: Lang
  today: Day
  /** Día que abre la semana, o cualquier día del año que se muestra. */
  day: Day
  habits: Habit[]
  /** Hábitos que no caben en la tarjeta. */
  more: number
  url: string
}

const MAX_ROWS = 6

/** Los hábitos de `first` van adelante solo si no caben todos. */
export function makeCard(card: Omit<Card, 'more'>, first: string[] = []): Card {
  const { habits } = card
  const fits = habits.length <= MAX_ROWS
  const sorted = fits
    ? habits
    : habits.toSorted(
        (a, b) => Number(first.includes(b.id)) - Number(first.includes(a.id))
      )
  return {
    ...card,
    habits: sorted.slice(0, MAX_ROWS),
    more: Math.max(0, habits.length - MAX_ROWS),
  }
}
