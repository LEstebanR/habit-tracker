'use client'

import { useState } from 'react'

import { WEEKDAYS } from '@/lib/dates'
import { DAILY, frequencyLabel, type Habit, type Schedule } from '@/lib/habits'

const MODES = [
  ['daily', 'A diario'],
  ['days', 'Días fijos'],
  ['times', 'Veces por semana'],
] as const

type Mode = (typeof MODES)[number][0]

const HINTS: Record<Mode, string> = {
  daily: 'La racha cuenta días seguidos.',
  days: 'Los demás días no rompen la racha.',
  times: 'Tú eliges cuáles días. La racha cuenta semanas cumplidas.',
}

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
  const label =
    mode === 'daily'
      ? frequencyLabel(DAILY)
      : mode === 'times'
        ? frequencyLabel({ perWeek: times, weekdays: [] })
        : weekdays.length
          ? frequencyLabel({ perWeek: weekdays.length, weekdays })
          : 'Elige al menos un día'

  return (
    <fieldset className="min-w-0">
      <legend className="field-label">Frecuencia</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-3">
        <div className="flex w-full sm:w-auto">
          {MODES.map(([value, text]) => (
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
            aria-label="Días de la semana"
            className="flex w-full sm:w-auto"
          >
            {WEEKDAYS.map((name, i) => (
              <label
                key={name}
                title={name}
                className={`${CELL} font-display flex-1 text-2xl leading-none font-bold sm:w-12 sm:flex-none`}
              >
                <input
                  ref={(input) => {
                    if (i === 0) {
                      input?.setCustomValidity(
                        weekdays.length ? '' : 'Elige al menos un día'
                      )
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
                {'LMXJVSD'[i]}
              </label>
            ))}
          </div>
        )}
        {mode === 'times' && (
          <div
            role="group"
            aria-label="Veces por semana"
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
        <span className="text-ink">{label}.</span> {HINTS[mode]}
      </p>
    </fieldset>
  )
}
