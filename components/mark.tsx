import type { Day } from '@/lib/dates'

// Cuatro equis trazadas distinto para que la hoja no parezca sellada.
export const STROKES = [
  ['M5 5.500C9 9 15 15.500 19.500 19', 'M19 4.500C14.500 9.500 9 15 5 20'],
  [
    'M4.500 6.500C10 10 14.500 14 19 19.500',
    'M18.500 5C15 9 9.500 14 5.500 18.500',
  ],
  [
    'M6 4.500C9.500 10 14 15 18.500 19.500',
    'M20 6C14 9.500 9.500 14.500 4.500 19',
  ],
  ['M5 5C10.500 9 15.500 14.500 19 20', 'M18 4C15 10 10 15.500 5 19'],
]

export const strokeFor = (day: Day) =>
  (Number(day.slice(8)) * 7 + Number(day.slice(5, 7))) % STROKES.length

export function Mark({
  day,
  fresh = false,
  delay = 0,
  className = 'size-5',
}: {
  day: Day
  fresh?: boolean
  /** Turno del trazo cuando la hoja se llena sola, en ms. */
  delay?: number
  className?: string
}) {
  const [down, up] = STROKES[strokeFor(day)]
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      style={{ '--d': `${delay}ms` } as React.CSSProperties}
      className={`pen ${fresh ? 'pen-fresh' : ''} ${className}`}
    >
      <path d={down} pathLength={1} strokeWidth={3} />
      <path d={up} pathLength={1} strokeWidth={2.6} />
    </svg>
  )
}
