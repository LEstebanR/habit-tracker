'use client'

import {
  INITIALS,
  longDay,
  monthDays,
  weekday,
  WEEKDAYS,
  addDays,
  type Day,
} from '@/lib/dates'
import {
  currentStreak,
  isDue,
  streakLabel,
  weekCount,
  type Habit,
} from '@/lib/habits'

import { Dots } from './dots'
import { Grip } from './grip'
import { useLang, useT } from './lang'
import { Mark } from './mark'
import { useReorder } from './use-reorder'

export type SheetProps = {
  habits: Habit[]
  marks: Map<string, Set<Day>>
  today: Day
  fresh: string | null
  onToggle: (habit: Habit, day: Day) => void
  /** Casilla (hábito + día) donde se insinúa la primera equis. */
  hint?: string
  /** Sin esto, los nombres son solo texto. */
  onEdit?: (habit: Habit) => void
  /** Pone un hábito en el puesto de otro. Sin esto, no se ordenan. */
  onMove?: (habit: Habit, target: Habit) => void
}

function Cell({
  habit,
  day,
  today,
  done,
  fresh,
  delay,
  hint,
  onToggle,
  className,
}: {
  habit: Habit
  day: Day
  today: Day
  done: boolean
  fresh: boolean
  delay: number
  hint: boolean
  onToggle: SheetProps['onToggle']
  className: string
}) {
  const lang = useLang()
  const t = useT()
  const due = isDue(habit, day)
  // Raya corta: ese día no toca.
  const rest = !due && !done && (
    <span aria-hidden="true" className="h-0.5 w-2 bg-current opacity-35" />
  )
  if (day > today) {
    return (
      <span className={`grid place-items-center ${className}`}>{rest}</span>
    )
  }
  const isToday = day === today
  return (
    <button
      type="button"
      data-cell
      aria-pressed={done}
      aria-label={`${habit.name}, ${longDay(day, lang)}${due ? '' : t(', no toca', ', not due')}`}
      onClick={() => onToggle(habit, day)}
      className={`grid place-items-center focus-visible:relative focus-visible:z-10 focus-visible:-outline-offset-2 ${className} ${
        isToday
          ? 'text-on-highlight focus-visible:outline-on-highlight hover:bg-on-highlight/10'
          : 'hover:bg-rule'
      }`}
    >
      {done && <Mark day={day} fresh={fresh} delay={delay} />}
      {hint && !done && <Mark day={day} className="pen-hint size-5" />}
      {rest}
    </button>
  )
}

/** La `key` reinicia su animación en la portada cuando la racha cambia. */
function Streak({ habit, today }: { habit: Habit; today: Day }) {
  const label = streakLabel(currentStreak(habit, today), habit, useLang())
  return (
    <span key={label} className="streak inline-block">
      {label}
    </span>
  )
}

/** Las flechas mueven el foco entre casillas, como en una hoja de cálculo. */
function moveFocus(event: React.KeyboardEvent<HTMLElement>) {
  const step = {
    ArrowLeft: [0, -1],
    ArrowRight: [0, 1],
    ArrowUp: [-1, 0],
    ArrowDown: [1, 0],
  }[event.key]
  const cell = (event.target as HTMLElement).closest('[data-cell]')
  if (!step || !cell) return
  const rows = [...event.currentTarget.querySelectorAll('[data-row]')].map(
    (row) => [...row.querySelectorAll<HTMLElement>('[data-cell]')]
  )
  const y = rows.findIndex((row) => row.includes(cell as HTMLElement))
  const x = rows[y].indexOf(cell as HTMLElement)
  const next = rows[y + step[0]]?.[x + step[1]]
  if (next) {
    event.preventDefault()
    next.focus()
  }
}

export function MonthSheet({
  year,
  month,
  habits,
  marks,
  today,
  fresh,
  hint,
  onToggle,
  onEdit,
  onMove,
}: SheetProps & { year: number; month: number }) {
  const lang = useLang()
  const t = useT()
  const days = monthDays(year, month)
  const order = useReorder(habits, onMove)
  const column = (day: Day, i: number) =>
    `${day === today ? 'bg-highlight text-on-highlight' : weekday(day) > 4 ? 'bg-shade' : ''} ${
      i > 0 && weekday(day) === 0 ? 'border-l-rule-strong' : 'border-l-rule'
    } border-l p-0`

  return (
    <table
      data-sheet={order.sorting ? 'sorting' : ''}
      className="bg-sheet border-ink w-full table-fixed border-collapse border-y-2"
      onKeyDown={moveFocus}
    >
      <thead>
        <tr className="border-rule-strong border-b">
          <th scope="col" className="w-56 px-3 text-left text-sm font-normal">
            {t('Hábito', 'Habit')}
          </th>
          {days.map((day, i) => (
            <th
              key={day}
              scope="col"
              aria-label={longDay(day, lang)}
              aria-current={day === today ? 'date' : undefined}
              className={`${column(day, i)} h-12 text-center font-normal`}
            >
              <span className="block text-xs leading-none opacity-70">
                {INITIALS[lang][weekday(day)]}
              </span>
              <span className="font-display mt-0.5 block text-xl leading-none font-bold tabular-nums">
                {i + 1}
              </span>
            </th>
          ))}
          <th
            scope="col"
            className="border-l-rule-strong w-16 border-l pr-2 text-right text-sm font-normal"
          >
            {t('Mes', 'Month')}
          </th>
          <th scope="col" className="w-28 pr-3 text-right text-sm font-normal">
            {t('Racha', 'Streak')}
          </th>
        </tr>
      </thead>
      <tbody>
        {habits.map((habit, row) => {
          const done = marks.get(habit.id)!
          const grip = order.grip(habit)
          return (
            <tr
              key={habit.id}
              data-row
              {...order.row(habit, row)}
              className="border-rule border-b last:border-b-0"
            >
              <th scope="row" className="p-0 text-left font-normal">
                {onEdit ? (
                  <div className="flex">
                    {grip && (
                      <Grip {...grip} name={habit.name} className="w-8" />
                    )}
                    <button
                      type="button"
                      onClick={() => onEdit(habit)}
                      title={t(
                        `Editar o eliminar ${habit.name}`,
                        `Edit or delete ${habit.name}`
                      )}
                      className={`hover:bg-shade flex h-10 min-w-0 flex-1 items-center gap-2 pr-3 text-left focus-visible:-outline-offset-2 ${grip ? 'pl-1' : 'pl-3'}`}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        {habit.name}
                      </span>
                      <Dots />
                    </button>
                  </div>
                ) : (
                  <span className="block truncate px-3">{habit.name}</span>
                )}
              </th>
              {days.map((day, i) => (
                <td key={day} className={column(day, i)}>
                  <Cell
                    className="h-10 w-full"
                    day={day}
                    delay={i * 55 + row * 70}
                    done={done.has(day)}
                    fresh={fresh === habit.id + day}
                    hint={hint === habit.id + day}
                    habit={habit}
                    onToggle={onToggle}
                    today={today}
                  />
                </td>
              ))}
              <td className="border-l-rule-strong border-l pr-2 text-right tabular-nums">
                {days.filter((day) => done.has(day)).length}
              </td>
              <td className="pr-3 text-right whitespace-nowrap tabular-nums">
                <Streak habit={habit} today={today} />
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

export function WeekSheet({
  start,
  habits,
  marks,
  today,
  fresh,
  hint,
  onToggle,
  onEdit,
  onMove,
}: SheetProps & { start: Day }) {
  const lang = useLang()
  const t = useT()
  const order = useReorder(habits, onMove)
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const column = (day: Day) =>
    day === today
      ? 'bg-highlight text-on-highlight'
      : weekday(day) > 4
        ? 'bg-shade'
        : ''

  return (
    <div
      data-sheet={order.sorting ? 'sorting' : ''}
      className="bg-sheet border-ink border-y-2"
      onKeyDown={moveFocus}
    >
      <div className="border-rule-strong grid grid-cols-7 border-b">
        {days.map((day) => (
          <div
            key={day}
            aria-current={day === today ? 'date' : undefined}
            className={`py-2 text-center ${column(day)}`}
          >
            <span className="block text-sm leading-none">
              {WEEKDAYS[lang][weekday(day)].slice(0, 3)}
            </span>
            <span className="font-display mt-1 block text-3xl leading-none font-bold tabular-nums">
              {Number(day.slice(8))}
            </span>
          </div>
        ))}
      </div>
      {habits.map((habit, row) => {
        const done = marks.get(habit.id)!
        const grip = order.grip(habit)
        return (
          <div
            key={habit.id}
            {...order.row(habit, row)}
            className="bg-sheet border-rule-strong border-b last:border-b-0"
          >
            <div className="flex">
              {grip && <Grip {...grip} name={habit.name} className="w-10" />}
              <button
                type="button"
                disabled={!onEdit}
                onClick={() => onEdit?.(habit)}
                aria-label={t(
                  `Editar o eliminar ${habit.name}`,
                  `Edit or delete ${habit.name}`
                )}
                className={`flex min-h-11 min-w-0 flex-1 items-center gap-3 pr-3 text-left focus-visible:-outline-offset-2 ${grip ? '' : 'pl-3'}`}
              >
                <span className="mr-auto min-w-0 truncate font-semibold">
                  {habit.name}
                </span>
                <span className="text-ink-soft shrink-0 text-sm tabular-nums">
                  {weekCount(habit, start)} {t('de', 'of')} {habit.perWeek}
                  <span aria-hidden="true"> · </span>
                  <Streak habit={habit} today={today} />
                </span>
                {onEdit && <Dots />}
              </button>
            </div>
            <div data-row className="border-rule grid grid-cols-7 border-t">
              {days.map((day, i) => (
                <div
                  key={day}
                  className={`${column(day)} ${i ? 'border-rule border-l' : ''}`}
                >
                  <Cell
                    className="h-12 w-full"
                    day={day}
                    delay={i * 190 + row * 80}
                    done={done.has(day)}
                    fresh={fresh === habit.id + day}
                    hint={hint === habit.id + day}
                    habit={habit}
                    onToggle={onToggle}
                    today={today}
                  />
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
