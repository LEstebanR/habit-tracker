import { Mark } from './mark'

/** Siete casillas: seis marcadas y la de hoy, que espera. */
export function WeekRow({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`border-ink bg-sheet inline-grid grid-cols-7 border-y-2 ${className}`}
    >
      {Array.from({ length: 7 }, (_, i) => (
        <span
          key={i}
          className={`border-rule grid aspect-square place-items-center border-r last:border-r-0 ${i === 6 ? 'bg-highlight' : ''}`}
        >
          {i < 6 && <Mark day={`2027-01-0${i + 1}`} className="size-3/5" />}
        </span>
      ))}
    </span>
  )
}
