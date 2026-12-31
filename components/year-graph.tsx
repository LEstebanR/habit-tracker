'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { longDay, MONTHS, type Day } from '@/lib/dates'
import { yearGraph, type GraphDay, type Habit } from '@/lib/habits'

const LEVELS = [0, 1, 2, 3, 4] as const

function describe({ day, done, total }: GraphDay, single: boolean) {
  const date = longDay(day)
  if (single) return `${date}: ${done ? 'hecho' : 'sin marcar'}`
  if (!total) return `${date}: sin hábitos ese día`
  return `${date}: ${done} de ${total}`
}

/** Constancia del año: una columna por semana, de lunes a domingo. */
export function YearGraph({
  habits,
  year,
  today,
}: {
  habits: Habit[]
  year: number
  today: Day
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<Day | null>(null)
  const days = useMemo(() => yearGraph(habits, year), [habits, year])
  const single = habits.length === 1
  const marked = days.filter((d) => d.done > 0).length
  const shown = days.find((d) => d.day === (active ?? today))

  // En pantallas angostas el año no cabe: se abre en la semana actual.
  useEffect(() => {
    const box = scroller.current
    const cell = box?.querySelector<HTMLElement>('[data-today]')
    if (!box) return
    box.scrollLeft = cell ? cell.offsetLeft - box.clientWidth + 60 : 0
  }, [year, today])

  const pick = (event: React.PointerEvent) =>
    setActive((event.target as HTMLElement).dataset.day ?? null)

  return (
    <div>
      <div ref={scroller} className="relative overflow-x-auto pb-2">
        <div
          role="img"
          aria-label={`${year}: ${marked} ${marked === 1 ? 'día' : 'días'} con marcas`}
          className="sheet:w-full sheet:[grid-template-columns:repeat(53,minmax(0,1fr))] grid w-max [grid-template-columns:repeat(53,13px)] gap-[3px]"
          onPointerOver={pick}
          onPointerDown={pick}
          onPointerLeave={() => setActive(null)}
        >
          {MONTHS.map((name, month) => {
            const first = days.find(
              (d) => Number(d.day.slice(5, 7)) === month + 1
            )!
            return (
              <span
                key={name}
                className="text-ink-soft pb-1 text-sm leading-none"
                // Si el mes empieza a mitad de semana, su nombre va en la siguiente.
                style={{
                  gridRow: 1,
                  gridColumn: `${first.column + (first.row ? 2 : 1)} / span 3`,
                }}
              >
                {name.slice(0, 3)}
              </span>
            )
          })}
          {days.map((d) => (
            <span
              key={d.day}
              data-day={d.day}
              data-today={d.day === today ? '' : undefined}
              className={`year-cell aspect-square rounded-[2px] ${
                d.day === today
                  ? 'outline-highlight outline-2 -outline-offset-1'
                  : ''
              } ${d.day > today ? 'opacity-45' : ''}`}
              style={
                {
                  gridColumn: d.column + 1,
                  gridRow: d.row + 2,
                  '--fill': `var(--level-${d.level})`,
                  '--d': `${d.column * 24 + d.row * 14}ms`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
        <p className="first-letter:uppercase">
          {shown ? describe(shown, single) : `${marked} días con marcas`}
        </p>
        {!single && (
          <p className="text-ink-soft flex items-center gap-1.5">
            Menos
            {LEVELS.map((level) => (
              <span
                key={level}
                className="size-3 rounded-[2px]"
                style={{ background: `var(--level-${level})` }}
              />
            ))}
            Más
          </p>
        )}
      </div>
    </div>
  )
}
