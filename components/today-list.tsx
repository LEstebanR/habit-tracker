'use client'

import { longDay, type Day } from '@/lib/dates'
import {
  countsDays,
  currentStreak,
  dayPlan,
  streakLabel,
  type Habit,
} from '@/lib/habits'

import { useLang, useT } from './lang'
import { Mark } from './mark'
import { Stamp } from './stamp'

/** Rachas que uno encerraría con el bolígrafo. */
const MILESTONES = [7, 21, 30, 66, 100, 200, 300, 365]

/** Lo primero de la planilla: qué toca hoy, listo para marcar. */
export function TodayList({
  habits,
  today,
  fresh,
  onToggle,
}: {
  habits: Habit[]
  today: Day
  fresh: string | null
  onToggle: (habit: Habit, day: Day) => void
}) {
  const lang = useLang()
  const t = useT()
  const plan = dayPlan(habits, today)
  const left = plan.filter((item) => item.pending).length
  const complete = plan.length > 0 && !left

  const note = ({
    habit,
    done,
    week,
    pending,
    lastChance,
  }: (typeof plan)[0]) => {
    if (countsDays(habit)) {
      const streak = currentStreak(habit, today)
      if (!streak) {
        return habit.days.length
          ? t(
              'Se cortó la racha. Hoy también cuenta',
              'Streak broken. Today counts too'
            )
          : t('Empieza la racha hoy', 'Start your streak today')
      }
      const label = streakLabel(streak, habit, lang)
      return (
        <>
          {t('Racha:', 'Streak:')}{' '}
          {MILESTONES.includes(streak) ? (
            <span className="circled">
              {label}
              <svg
                viewBox="0 0 100 40"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pen pen-fresh"
              >
                <path
                  d="M58 3C28 0 3 8 3 21c0 12 24 17 50 16 27-1 45-8 44-19C96 7 70 2 38 6"
                  pathLength={1}
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </span>
          ) : (
            label
          )}
        </>
      )
    }
    if (!pending && !done) {
      return t(
        'Semana cumplida, hoy es opcional',
        'Week done, today is optional'
      )
    }
    const progress = t(
      `${week} de ${habit.perWeek} esta semana`,
      `${week} of ${habit.perWeek} this week`
    )
    return lastChance
      ? `${progress}. ${t('Hoy no puede faltar', 'Don’t skip today')}`
      : progress
  }

  return (
    <section aria-labelledby="hoy" className="mt-4 sm:mt-8">
      <div className="relative flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="sm:relative">
          <h1
            id="hoy"
            className="text-6xl leading-[0.88] tracking-[-0.01em] sm:text-8xl"
          >
            {!plan.length
              ? t('Hoy no te toca nada', 'Nothing due today')
              : left
                ? t('Hoy te toca', 'To do today')
                : t('Día completo', 'Day complete')}
          </h1>
          {complete && <Stamp day={today} />}
        </div>
        <p className="text-lg">
          <span className="marker inline-block px-1.5 py-0.5 font-semibold first-letter:uppercase">
            {longDay(today, lang)}
          </span>
        </p>
      </div>
      {plan.length > 0 && (
        <div className="border-ink bg-sheet mt-6 overflow-hidden border-y-2">
          {/* Cada casilla trae su línea; las del borde quedan fuera. */}
          <ul className="-mr-px -mb-px grid sm:grid-cols-2 lg:grid-cols-3">
            {plan.map((item) => (
              <li
                key={item.habit.id}
                className="border-rule-strong border-r border-b"
              >
                <button
                  type="button"
                  aria-pressed={item.done}
                  onClick={() => onToggle(item.habit, today)}
                  className="hover:bg-shade flex h-full min-h-18 w-full items-stretch text-left transition-colors duration-150 focus-visible:-outline-offset-2"
                >
                  <span
                    className={`grid w-16 shrink-0 place-items-center ${
                      item.pending || item.done
                        ? 'bg-highlight text-on-highlight'
                        : 'bg-shade'
                    }`}
                  >
                    {item.done && (
                      <Mark
                        day={today}
                        fresh={fresh === item.habit.id + today}
                        className="size-8"
                      />
                    )}
                  </span>
                  <span className="min-w-0 self-center px-4 py-3">
                    <span className="block text-xl leading-snug font-semibold break-words">
                      {item.habit.name}
                    </span>
                    <span className="text-ink-soft block">{note(item)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
