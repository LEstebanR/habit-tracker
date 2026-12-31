'use client'

import { useMemo, useState } from 'react'

import { longDay, MONTHS, parts, startOfWeek, type Day } from '@/lib/dates'
import { dayCount, isDue, withMark, type Habit } from '@/lib/habits'

import { useLang, useT } from './lang'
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

  const count = dayCount(habits, today)
  const next = count.done ? undefined : habits.find((h) => isDue(h, today))

  return {
    ...count,
    sheet: {
      habits,
      marks,
      today,
      fresh,
      onToggle,
      hint: next && next.id + today,
    },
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
  const lang = useLang()
  const t = useT()
  if (done === 0) {
    return (
      <>
        {t('Te toca: marca el', 'Your turn: mark')}{' '}
        <span className="wipe bg-highlight text-on-highlight px-1">
          {longDay(today, lang)}
        </span>
      </>
    )
  }
  if (done < total) {
    return t(
      `Vas ${done} de ${total}. Fíjate en la racha.`,
      `${done} of ${total}. Keep an eye on the streak.`
    )
  }
  return (
    <span className="wipe bg-highlight text-on-highlight px-1">
      {t('Día completo. Mañana, también.', 'Day complete. Tomorrow, too.')}
    </span>
  )
}

/** Hoja suelta del mes (o de la semana, en pantallas angostas). */
export function SamplePage(props: SampleProps) {
  const { done, total, sheet } = useSample(props)
  const { today } = props
  const { year, month } = parts(today)
  const lang = useLang()

  return (
    <PlayOnce lasts={4200}>
      <div
        data-full={done === total || undefined}
        className="sheet:px-7 sheet:py-6 bg-sheet page-shadow p-4"
      >
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <p className="font-display text-4xl leading-none font-bold first-letter:uppercase">
            {MONTHS[lang][month]}{' '}
            <span className="text-ink-soft font-normal">{year}</span>
          </p>
          <p role="status">
            <Prompt done={done} total={total} today={today} />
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
  const { done, total, sheet } = useSample(props)
  const { today } = props
  const lang = useLang()
  const t = useT()

  return (
    <div className="phone">
      <div className="bg-paper h-full overflow-hidden rounded-[2.1rem] pt-12">
        <div className="flex items-end justify-between px-4 pb-5">
          <p className="font-display text-6xl leading-[0.85] font-bold first-letter:uppercase">
            {MONTHS[lang][parts(today).month]}
          </p>
          <p>
            <span className="bg-highlight text-on-highlight px-1.5 py-0.5 font-semibold">
              {done} {t('de', 'of')} {total}
            </span>
          </p>
        </div>
        <WeekSheet {...sheet} start={startOfWeek(today)} />
      </div>
    </div>
  )
}
