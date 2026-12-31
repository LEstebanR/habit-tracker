'use client'

import { useMemo, useState } from 'react'

import { longDay, MONTHS, parts, startOfWeek, type Day } from '@/lib/dates'
import { withMark, type Habit } from '@/lib/habits'

import { PlayOnce } from './play-once'
import { MonthSheet, WeekSheet } from './sheets'

type SampleProps = { habits: Habit[]; today: Day }

/** La planilla de verdad, con datos de ejemplo que viven en memoria. */
function useSample({ habits: sample, today }: SampleProps) {
  const [habits, setHabits] = useState(sample)
  const [fresh, setFresh] = useState<string | null>(null)
  const marks = useMemo(
    () => new Map(habits.map((h) => [h.id, new Set(h.days)])),
    [habits]
  )

  function onToggle(habit: Habit, day: Day) {
    const add = !marks.get(habit.id)!.has(day)
    setHabits((list) =>
      list.map((h) => (h.id === habit.id ? withMark(h, day, add) : h))
    )
    setFresh(add ? habit.id + day : null)
  }

  return {
    done: habits.filter((h) => marks.get(h.id)!.has(today)).length,
    sheet: { habits, marks, today, fresh, onToggle },
  }
}

function Prompt({
  done,
  total,
  today,
}: {
  done: number
  total: number
  today: Day
}) {
  if (done === 0) {
    return (
      <>
        Te toca: marca el{' '}
        <span className="bg-highlight px-1">{longDay(today)}</span>
      </>
    )
  }
  if (done < total) return `Vas ${done} de ${total}. Fíjate en la racha.`
  return 'Día completo. Mañana, también.'
}

/** Hoja suelta del mes (o de la semana, en pantallas angostas). */
export function SamplePage(props: SampleProps) {
  const { done, sheet } = useSample(props)
  const { today, habits } = props
  const { year, month } = parts(today)

  return (
    <PlayOnce lasts={4200}>
      <div className="sheet:px-7 sheet:py-6 bg-sheet page-shadow p-4">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <p className="font-display text-4xl leading-none font-bold first-letter:uppercase">
            {MONTHS[month]}{' '}
            <span className="text-ink-soft font-normal">{year}</span>
          </p>
          <p role="status">
            <Prompt done={done} total={habits.length} today={today} />
          </p>
        </div>
        <div className="sheet:block hidden">
          <MonthSheet {...sheet} year={year} month={month} />
        </div>
        <div className="sheet:hidden">
          <WeekSheet {...sheet} start={startOfWeek(today)} />
        </div>
      </div>
    </PlayOnce>
  )
}

/** La vista de celular, usable dentro de su marco. */
export function SamplePhone(props: SampleProps) {
  const { done, sheet } = useSample(props)
  const { today, habits } = props

  return (
    <div className="phone">
      <div className="bg-paper h-full overflow-hidden rounded-[2.1rem] pt-12">
        <div className="flex items-end justify-between px-4 pb-5">
          <p className="font-display text-6xl leading-[0.85] font-bold first-letter:uppercase">
            {MONTHS[parts(today).month]}
          </p>
          <p>
            <span className="bg-highlight text-on-highlight px-1.5 py-0.5 font-semibold">
              {done} de {habits.length}
            </span>
          </p>
        </div>
        <WeekSheet {...sheet} start={startOfWeek(today)} />
      </div>
    </div>
  )
}
