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

  const note = ({
    habit,
    done,
    week,
    pending,
    lastChance,
  }: (typeof plan)[0]) => {
    if (countsDays(habit)) {
      const streak = currentStreak(habit, today)
      return streak > 0
        ? `${t('Racha:', 'Streak:')} ${streakLabel(streak, habit, lang)}`
        : t('Empieza la racha hoy', 'Start your streak today')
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
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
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
        <p className="text-lg">
          <span className="bg-highlight text-on-highlight inline-block px-1.5 py-0.5 font-semibold first-letter:uppercase">
            {longDay(today, lang)}
          </span>
        </p>
      </div>
      {plan.length > 0 && (
        <ul className="border-ink bg-sheet mt-6 grid overflow-hidden border-y-2 sm:grid-cols-2 lg:grid-cols-3">
          {plan.map((item) => (
            <li
              key={item.habit.id}
              className="border-rule-strong -mt-px border-t sm:border-r"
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
      )}
    </section>
  )
}
