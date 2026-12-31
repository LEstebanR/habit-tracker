'use client'

import { useMemo, useState } from 'react'

import { longDay, parts, startOfWeek, type Day } from '@/lib/dates'
import { withMark, type Habit } from '@/lib/habits'

import { InView } from './in-view'
import { MonthSheet, WeekSheet } from './sheets'

/** La hoja real con datos de ejemplo: se llena sola y deja libre el día de hoy. */
export function SampleSheet({
  habits: sample,
  today,
}: {
  habits: Habit[]
  today: Day
}) {
  const [habits, setHabits] = useState(sample)
  const [fresh, setFresh] = useState<string | null>(null)
  const marks = useMemo(
    () => new Map(habits.map((h) => [h.id, new Set(h.days)])),
    [habits]
  )
  const done = habits.filter((h) => marks.get(h.id)!.has(today)).length

  function toggle(habit: Habit, day: Day) {
    const add = !marks.get(habit.id)!.has(day)
    setHabits((list) =>
      list.map((h) => (h.id === habit.id ? withMark(h, day, add) : h))
    )
    setFresh(add ? habit.id + day : null)
  }

  const sheet = { habits, marks, today, fresh, onToggle: toggle }
  const { year, month } = parts(today)

  return (
    <div>
      <InView immediate>
        <div className="sheet:block hidden">
          <MonthSheet {...sheet} year={year} month={month} />
        </div>
        <div className="sheet:hidden -mx-4 sm:mx-0">
          <WeekSheet {...sheet} start={startOfWeek(today)} />
        </div>
      </InView>
      <p role="status" className="mt-3 text-lg">
        {done === 0 && (
          <>
            Te toca: marca una casilla del{' '}
            <span className="bg-highlight text-on-highlight px-1">
              {longDay(today)}
            </span>
          </>
        )}
        {done > 0 && done < habits.length && (
          <>
            Vas {done} de {habits.length}. Fíjate en la racha.
          </>
        )}
        {done === habits.length && 'Día completo. Mañana, también.'}
      </p>
    </div>
  )
}
