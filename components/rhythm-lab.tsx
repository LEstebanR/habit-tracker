'use client'

import { useState } from 'react'

import { addDays, makeDay, startOfWeek } from '@/lib/dates'
import { currentStreak, frequencyLabel } from '@/lib/habits'

import { useLang, useT } from './lang'
import { Mark } from './mark'

const WEEKS = [
  '1011010',
  '0100100',
  '1010100',
  '1101011',
  '0101010',
  '1100110',
  '1010001',
  '1011010',
]

const START = startOfWeek(makeDay(2026, 9, 5))
const CELLS = WEEKS.map((week, w) =>
  [...week].map((on, d) => ({ day: addDays(START, w * 7 + d), on: on === '1' }))
)
const DAYS = CELLS.flat()
const TODAY = DAYS[DAYS.length - 1].day

/** La misma historia de marcas, leída con distintas metas semanales. */
export function RhythmLab() {
  const lang = useLang()
  const t = useT()
  const [perWeek, setPerWeek] = useState(3)
  const streak = currentStreak(
    {
      id: 'ejemplo',
      name: '',
      perWeek,
      weekdays: [],
      startsOn: START,
      days: DAYS.filter((d) => d.on).map((d) => d.day),
    },
    TODAY
  )
  const daily = perWeek === 7
  const unit = daily ? t('día', 'day') : t('semana', 'week')

  return (
    <div className="sheet:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] grid gap-x-20 gap-y-14">
      <div>
        <h2 className="text-7xl leading-[0.86] tracking-[-0.01em] sm:text-9xl">
          {t('No todo se hace a diario', 'Not everything is daily')}
        </h2>
        <p className="mt-6 max-w-[30rem] text-xl leading-relaxed">
          {t(
            'Tú pones la meta de cada hábito. Cámbiala y mira cómo las mismas equis cuentan distinto: un descanso planeado no rompe la racha.',
            'You set the goal for each habit. Change it and see how the same X’s count differently: a planned rest day doesn’t break your streak.'
          )}
        </p>
        <fieldset className="mt-10">
          <legend className="mb-3">
            {t('Entrenar', 'Work out')}:{' '}
            {frequencyLabel({ perWeek, weekdays: [] }, lang)}
          </legend>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <label
                key={n}
                className="border-rule-strong has-checked:bg-highlight has-checked:text-on-highlight has-checked:border-highlight hover:bg-shade has-focus-visible:outline-ink font-display grid h-14 flex-1 cursor-pointer place-items-center border text-3xl font-bold transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 sm:h-16 sm:text-4xl"
              >
                <input
                  type="radio"
                  name="meta"
                  value={n}
                  checked={n === perWeek}
                  onChange={() => setPerWeek(n)}
                  aria-label={frequencyLabel(
                    { perWeek: n, weekdays: [] },
                    lang
                  )}
                  className="sr-only"
                />
                {n}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div>
        <p role="status" className="flex items-end gap-4">
          <span
            key={streak + unit}
            className="count font-display block text-[11rem] leading-[0.72] font-bold tabular-nums sm:text-[17rem]"
          >
            {streak}
          </span>{' '}
          <span className="text-xl leading-tight">
            {unit}
            {streak === 1 ? '' : 's'}
            <br />
            {t('de racha', 'in a row')}
          </span>
        </p>
        <div
          role="img"
          aria-label={t(
            'Ocho semanas de ejemplo con las que cumplen la meta resaltadas',
            'Eight sample weeks, with the ones that hit the goal highlighted'
          )}
          className="mt-10 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5"
        >
          {CELLS.map((week, w) => {
            const met = week.filter((d) => d.on).length >= perWeek
            const counts = !daily && w >= WEEKS.length - streak
            return (
              <div key={w}>
                <div
                  className={`border-rule-strong bg-sheet grid grid-cols-7 border transition-opacity duration-200 ${met ? '' : 'opacity-45'}`}
                >
                  {week.map(({ day, on }, d) => (
                    <span
                      key={day}
                      className={`grid aspect-[1/1.35] place-items-center ${d ? 'border-rule border-l' : ''} ${d > 4 ? 'bg-shade' : ''}`}
                    >
                      {on && <Mark day={day} className="w-[80%] max-w-8" />}
                    </span>
                  ))}
                </div>
                <div
                  className={`mt-1.5 h-2 origin-left transition-transform duration-300 ease-(--ease-pen) ${counts ? 'bg-highlight' : 'bg-rule-strong'} ${met ? '' : 'scale-x-0'}`}
                  style={{ transitionDelay: `${w * 30}ms` }}
                />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
