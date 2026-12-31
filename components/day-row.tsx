import { addDays } from '@/lib/dates'

import { Mark } from './mark'

/** Treinta días de un hábito con un hueco. */
export function DayRow({ missing }: { missing: number }) {
  return (
    <div
      role="img"
      aria-label={`Treinta días de un hábito: todos marcados menos el ${missing}`}
      className="border-rule-strong bg-sheet grid grid-cols-10 border-t border-l"
    >
      {Array.from({ length: 30 }, (_, i) => (
        <span
          key={i}
          className="border-rule-strong relative grid aspect-square place-items-center border-r border-b"
        >
          <span className="font-display text-ink-soft absolute top-0.5 left-1 hidden text-sm leading-none font-bold sm:block">
            {i + 1}
          </span>
          {i + 1 !== missing && (
            <Mark day={addDays('2027-01-01', i)} className="w-1/2" />
          )}
        </span>
      ))}
    </div>
  )
}
