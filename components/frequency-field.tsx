'use client'

import { useState } from 'react'

import { INITIALS, WEEKDAYS } from '@/lib/dates'
import { DAILY, frequencyLabel, type Habit, type Schedule } from '@/lib/habits'

import { useLang, useT } from './lang'

type Mode = 'daily' | 'days' | 'times'

const CELL =
  'border-rule-strong has-checked:bg-ink has-checked:text-paper has-checked:border-ink hover:not-has-checked:bg-shade has-focus-visible:outline-ink bg-sheet relative grid min-h-12 cursor-pointer place-items-center border transition-colors duration-150 has-focus-visible:z-10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 not-first:-ml-px first:rounded-l-[3px] last:rounded-r-[3px]'

/** Lee del formulario lo que se eligió en FrequencyField. */
export function readSchedule(data: FormData): Schedule {
  const mode = data.get('mode') as Mode
  if (mode === 'daily') return DAILY
  const weekdays = data.getAll('weekday').map(Number)
  return mode === 'days'
    ? { perWeek: weekdays.length, weekdays }
    : { perWeek: Number(data.get('times')), weekdays: [] }
}

export function FrequencyField({ habit }: { habit?: Habit }) {
  const lang = useLang()
  const t = useT()
  const [mode, setMode] = useState<Mode>(
    habit?.weekdays.length
      ? 'days'
      : (habit?.perWeek ?? 7) < 7
        ? 'times'
        : 'daily'
  )
  const [weekdays, setWeekdays] = useState(
    habit?.weekdays.length ? habit.weekdays : [0, 1, 2, 3, 4]
  )
  const [times, setTimes] = useState(
    habit && habit.perWeek < 7 ? habit.perWeek : 3
  )
  const modes: [Mode, string][] = [
    ['daily', t('A diario', 'Daily')],
    ['days', t('Días fijos', 'Set days')],
    ['times', t('Veces por semana', 'Times a week')],
  ]
  const hint = {
    daily: t(
      'La racha cuenta días seguidos.',
      'The streak counts days in a row.'
    ),
    days: t(
      'Los demás días no rompen la racha.',
      'Other days don’t break the streak.'
    ),
    times: t(
      'Tú eliges cuáles días. La racha cuenta semanas cumplidas.',
      'Any days you like. The streak counts weeks you hit the goal.'
    ),
  }[mode]
  const choose = t('Elige al menos un día', 'Pick at least one day')
  const label =
    mode === 'daily'
      ? frequencyLabel(DAILY, lang)
      : mode === 'times'
        ? frequencyLabel({ perWeek: times, weekdays: [] }, lang)
        : weekdays.length
          ? frequencyLabel({ perWeek: weekdays.length, weekdays }, lang)
          : choose

  return (
    <fieldset className="min-w-0">
      <legend className="field-label">{t('Frecuencia', 'Frequency')}</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-3">
        <div className="flex w-full sm:w-auto">
          {modes.map(([value, text]) => (
            <label key={value} className={`${CELL} flex-auto px-2 sm:px-4`}>
              <input
                type="radio"
                name="mode"
                value={value}
                checked={mode === value}
                onChange={() => setMode(value)}
                className="sr-only"
              />
              {text}
            </label>
          ))}
        </div>
        {mode === 'days' && (
          <div
            role="group"
            aria-label={t('Días de la semana', 'Days of the week')}
            className="flex w-full sm:w-auto"
          >
            {WEEKDAYS[lang].map((name, i) => (
              <label
                key={name}
                title={name}
                className={`${CELL} font-display flex-1 text-2xl leading-none font-bold sm:w-12 sm:flex-none`}
              >
                <input
                  ref={(input) => {
                    if (i === 0) {
                      input?.setCustomValidity(weekdays.length ? '' : choose)
                    }
                  }}
                  type="checkbox"
                  name="weekday"
                  value={i}
                  aria-label={name}
                  checked={weekdays.includes(i)}
                  onChange={(event) =>
                    setWeekdays((list) =>
                      event.target.checked
                        ? [...list, i].sort()
                        : list.filter((d) => d !== i)
                    )
                  }
                  className="sr-only"
                />
                {INITIALS[lang][i]}
              </label>
            ))}
          </div>
        )}
        {mode === 'times' && (
          <div
            role="group"
            aria-label={t('Veces por semana', 'Times a week')}
            className="flex w-full sm:w-auto"
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <label
                key={n}
                className={`${CELL} font-display flex-1 text-2xl leading-none font-bold sm:w-12 sm:flex-none`}
              >
                <input
                  type="radio"
                  name="times"
                  value={n}
                  checked={times === n}
                  onChange={() => setTimes(n)}
                  className="sr-only"
                />
                {n}
              </label>
            ))}
          </div>
        )}
      </div>
      <p role="status" className="text-ink-soft mt-2.5">
        <span className="text-ink">{label}.</span> {hint}
      </p>
    </fieldset>
  )
}
