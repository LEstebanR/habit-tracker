'use client'

import {
  DAILY,
  frequencyLabel,
  type Habit,
  type HabitInput,
} from '@/lib/habits'
import { tr, type Lang } from '@/lib/i18n'

import { AddHabit } from './habit-form'
import { useLang, useT } from './lang'
import { Mark } from './mark'

/** Se responden con sí o no y ninguno pide comprar nada. */
const suggestions = (lang: Lang): HabitInput[] => {
  const t = tr(lang)
  return [
    { name: t('Leer 20 minutos', 'Read for 20 minutes'), ...DAILY },
    { name: t('Caminar 30 minutos', 'Walk for 30 minutes'), ...DAILY },
    { name: t('Entrenar', 'Work out'), perWeek: 3, weekdays: [] },
    { name: t('Dormir antes de las 11', 'In bed by 11'), ...DAILY },
    {
      name: t('Practicar inglés', 'Practice Spanish'),
      perWeek: 3,
      weekdays: [0, 2, 4],
    },
    { name: t('Meditar 10 minutos', 'Meditate for 10 minutes'), ...DAILY },
  ]
}

/** El primer día: elegir de la lista o escribir uno propio. */
export function Welcome({
  habits,
  onAdd,
  onRemove,
  onDone,
}: {
  habits: Habit[]
  onAdd: (input: HabitInput) => Promise<boolean>
  onRemove: (habit: Habit) => void
  onDone: () => void
}) {
  const lang = useLang()
  const t = useT()
  return (
    <section aria-labelledby="empezar" className="mt-4 mb-14 sm:mt-8 sm:mb-20">
      <h1
        id="empezar"
        className="text-6xl leading-[0.88] tracking-[-0.01em] sm:text-8xl"
      >
        {t('¿Qué quieres sostener?', 'What do you want to keep up?')}
      </h1>
      <p className="mt-4 text-xl">
        {t(
          'Elige uno o dos. Siempre puedes agregar más.',
          'Pick one or two. You can always add more.'
        )}
      </p>
      <ul className="border-ink bg-sheet mt-7 grid overflow-hidden border-y-2 sm:grid-cols-2 lg:grid-cols-3">
        {suggestions(lang).map((input) => {
          const mine = habits.find((h) => h.name === input.name)
          return (
            <li
              key={input.name}
              className="border-rule-strong -mt-px border-t sm:border-r"
            >
              <button
                type="button"
                aria-pressed={Boolean(mine)}
                onClick={() => {
                  if (!mine) void onAdd(input)
                  else if (!mine.days.length) onRemove(mine)
                }}
                className="hover:bg-shade flex min-h-18 w-full items-stretch text-left transition-colors duration-150 focus-visible:-outline-offset-2"
              >
                <span className="border-rule-strong grid w-16 shrink-0 place-items-center border-r">
                  {mine && <Mark day="2027-01-02" fresh className="size-8" />}
                </span>
                <span className="self-center px-4 py-3">
                  <span className="block text-xl leading-snug font-semibold">
                    {input.name}
                  </span>
                  <span className="text-ink-soft block">
                    {frequencyLabel(input, lang)}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <div className="mt-10">
        <AddHabit onAdd={onAdd} />
      </div>
      {habits.length > 0 && (
        <button type="button" className="btn-line mt-8" onClick={onDone}>
          {t('Listo, ver mi planilla', 'Done, show my sheet')}
        </button>
      )}
    </section>
  )
}
