'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { longDay, MONTHS, shortDay, type Day } from '@/lib/dates'
import { yearGraph, type GraphDay, type Habit } from '@/lib/habits'
import { tr, type Lang } from '@/lib/i18n'

import { useLang } from './lang'

const LEVELS = [0, 1, 2, 3, 4] as const

function describe(graphDay: GraphDay, single: boolean, lang: Lang) {
  const { ended } = graphDay
  const names = ended.map((name) => `«${name}»`).join(', ')
  return (
    count(graphDay, single, lang) +
    (names && `. ${tr(lang)('Se eliminó', 'Deleted:')} ${names}`)
  )
}

function count({ day, done, total }: GraphDay, single: boolean, lang: Lang) {
  const t = tr(lang)
  const date = longDay(day, lang)
  if (single && total)
    return `${date}: ${done ? t('hecho', 'done') : t('sin marcar', 'not marked')}`
  if (single) return `${date}: ${t('no toca', 'not due')}`
  if (!total)
    return `${date}: ${t('sin hábitos ese día', 'no habits that day')}`
  return `${date}: ${done} ${t('de', 'of')} ${total}`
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
  const lang = useLang()
  const t = tr(lang)
  const scroller = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<Day | null>(null)
  const days = useMemo(() => yearGraph(habits, year), [habits, year])
  const single = habits.length === 1
  const marked = days.filter((d) => d.done > 0).length
  const summary = t(
    `${marked} ${marked === 1 ? 'día' : 'días'} con marcas`,
    `${marked} ${marked === 1 ? 'day' : 'days'} with marks`
  )
  const removed = habits
    .filter((h) => h.endedOn?.startsWith(`${year}-`))
    .toSorted((a, b) => a.endedOn!.localeCompare(b.endedOn!))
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
          aria-label={`${year}: ${summary}`}
          className="sheet:w-full sheet:[grid-template-columns:repeat(53,minmax(0,1fr))] grid w-max [grid-template-columns:repeat(53,13px)] gap-[3px]"
          onPointerOver={pick}
          onPointerDown={pick}
          onPointerLeave={() => setActive(null)}
        >
          {MONTHS[lang].map((name, month) => {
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
              data-ended={d.ended.length ? '' : undefined}
              data-today={d.day === today ? '' : undefined}
              className={`graph-day aspect-square rounded-[2px] ${
                d.day === today
                  ? 'outline-highlight outline-2 -outline-offset-1'
                  : ''
              } ${!d.ended.length && (d.day > today || !d.total) ? 'opacity-45' : ''}`}
              style={{
                gridColumn: d.column + 1,
                gridRow: d.row + 2,
                backgroundColor: `var(--level-${d.level})`,
              }}
            />
          ))}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
        <p className="first-letter:uppercase">
          {shown ? describe(shown, single, lang) : summary}
        </p>
        {!single && (
          <p className="text-ink-soft flex items-center gap-1.5">
            {t('Menos', 'Less')}
            {LEVELS.map((level) => (
              <span
                key={level}
                className="size-3 rounded-[2px]"
                style={{ background: `var(--level-${level})` }}
              />
            ))}
            {t('Más', 'More')}
          </p>
        )}
      </div>
      {removed.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {removed.map((habit) => (
            <li key={habit.id} className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                data-ended
                className="graph-day size-3 rounded-[2px] bg-(--level-0)"
              />
              {habit.name}: {t('eliminado el', 'deleted on')}{' '}
              {shortDay(habit.endedOn!, lang)}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
