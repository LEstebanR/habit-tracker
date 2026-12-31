'use client'

import type { Day } from '@/lib/dates'
import { currentStreak, streakLabel, type Habit } from '@/lib/habits'

import { useLang, useT } from './lang'

export function PausedList({
  habits,
  today,
  onResume,
  onEdit,
}: {
  habits: Habit[]
  today: Day
  onResume: (habit: Habit) => void
  onEdit: (habit: Habit) => void
}) {
  const lang = useLang()
  const t = useT()
  return (
    <section aria-labelledby="pausa" className="mt-8">
      <h2 id="pausa" className="text-3xl leading-none">
        {t('En pausa', 'Paused')}
      </h2>
      <ul className="border-rule-strong mt-3 border-y">
        {habits.map((habit) => {
          const streak = currentStreak(habit, today)
          return (
            <li
              key={habit.id}
              className="border-rule flex items-center gap-x-4 border-b py-1.5 last:border-b-0"
            >
              <button
                type="button"
                title={t(`Editar ${habit.name}`, `Edit ${habit.name}`)}
                className="flex min-h-11 min-w-0 flex-1 flex-wrap items-center gap-x-3 text-left text-lg underline-offset-4 hover:underline"
                onClick={() => onEdit(habit)}
              >
                <span className="min-w-0 break-words">{habit.name}</span>
                {streak > 0 && (
                  <span className="text-ink-soft text-base">
                    {t('Racha guardada:', 'Streak on hold:')}{' '}
                    {streakLabel(streak, habit, lang)}
                  </span>
                )}
              </button>
              <button
                type="button"
                className="btn-line"
                aria-label={t(`Reanudar ${habit.name}`, `Resume ${habit.name}`)}
                onClick={() => onResume(habit)}
              >
                {t('Reanudar', 'Resume')}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
