'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

import { authClient } from '@/lib/auth-client'
import {
  addDays,
  makeDay,
  MONTHS,
  parts,
  shortDay,
  startOfWeek,
  todayIn,
  type Day,
} from '@/lib/dates'
import {
  bestStreak,
  currentStreak,
  dayCount,
  frequencyLabel,
  streakLabel,
  withMark,
  type Habit,
  type HabitInput,
} from '@/lib/habits'

import { localize, type Lang } from '@/lib/i18n'

import { Brand } from './brand'
import { Chevron } from './chevron'
import { AddHabit, EditHabit } from './habit-form'
import { useLang, useT } from './lang'
import { Preferences } from './preferences'
import { Select } from './select'
import { MonthSheet, WeekSheet } from './sheets'
import { YearGraph } from './year-graph'

export type PlannerActions = {
  setMark: (habitId: string, day: Day, done: boolean) => Promise<void>
  createHabit: (input: HabitInput, startsOn: Day) => Promise<Habit>
  updateHabit: (id: string, input: HabitInput) => Promise<void>
  deleteHabit: (id: string) => Promise<void>
  saveDevice: (timeZone: string, lang: Lang) => Promise<void>
}

function watchClock(notify: () => void) {
  const timer = setInterval(notify, 30_000)
  document.addEventListener('visibilitychange', notify)
  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', notify)
  }
}

/** Sin `actions` (demo) todo vive en memoria. */
export function Planner({
  habits: loaded,
  serverToday,
  timeZone,
  savedLang,
  actions,
}: {
  habits: Habit[]
  serverToday: Day
  timeZone?: string | null
  savedLang?: string | null
  actions?: PlannerActions
}) {
  const router = useRouter()
  const lang = useLang()
  const t = useT()
  const today = useSyncExternalStore(
    watchClock,
    () => todayIn(),
    () => serverToday
  )
  const [habits, setHabits] = useState(loaded)
  const [source, setSource] = useState(loaded)
  const [picked, setPicked] = useState<Day | null>(null)
  const [filter, setFilter] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [fresh, setFresh] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const pending = useRef(0)

  // Llegaron datos nuevos del servidor (por ejemplo, marcas hechas en el celular).
  if (source !== loaded) {
    setSource(loaded)
    setHabits(loaded)
  }

  const synced = Boolean(actions)
  useEffect(() => {
    if (!synced) return
    const refresh = () => {
      if (document.visibilityState === 'visible' && !pending.current) {
        router.refresh()
      }
    }
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [router, synced])

  // Los asistentes conectados necesitan saber el «hoy» y el idioma de la persona.
  const saveDevice = actions?.saveDevice
  useEffect(() => {
    const here = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (saveDevice && (here !== timeZone || lang !== savedLang)) {
      saveDevice(here, lang).catch(() => {})
    }
  }, [saveDevice, timeZone, lang, savedLang])

  const marks = useMemo(
    () => new Map(habits.map((h) => [h.id, new Set(h.days)])),
    [habits]
  )
  const cursor = picked ?? today
  const { year, month } = parts(cursor)
  const now = parts(today)
  const week = startOfWeek(cursor)
  const count = dayCount(habits, today)
  const selected = habits.find((h) => h.id === filter)
  const edited = habits.find((h) => h.id === editing)
  const graphHabits = useMemo(
    () => (selected ? [selected] : habits),
    [selected, habits]
  )

  const goTo = (day: Day) => setPicked(day === today ? null : day)
  const goToMonth = (y: number, m: number) =>
    goTo(y === now.year && m === now.month ? today : makeDay(y, m, 1))

  async function save(
    run: ((api: PlannerActions) => Promise<void>) | null,
    undo: () => void,
    message: string
  ) {
    if (!actions || !run) return true
    pending.current++
    try {
      await run(actions)
      setProblem(null)
      return true
    } catch {
      undo()
      setProblem(message)
      return false
    } finally {
      pending.current--
    }
  }

  const replace = (id: string, change: (habit: Habit) => Habit) =>
    setHabits((list) => list.map((h) => (h.id === id ? change(h) : h)))

  function toggle(habit: Habit, day: Day) {
    const done = !marks.get(habit.id)!.has(day)
    replace(habit.id, (h) => withMark(h, day, done))
    setFresh(done ? habit.id + day : null)
    void save(
      (api) => api.setMark(habit.id, day, done),
      () => replace(habit.id, (h) => withMark(h, day, !done)),
      t(
        `No se guardó la marca de «${habit.name}». Revisa la conexión e inténtalo otra vez.`,
        `The mark for “${habit.name}” wasn’t saved. Check your connection and try again.`
      )
    )
  }

  function add(input: HabitInput) {
    if (!actions) {
      const id = crypto.randomUUID()
      setHabits((list) => [
        ...list,
        { ...input, id, startsOn: today, days: [] },
      ])
      return Promise.resolve(true)
    }
    return save(
      async (api) => {
        const habit = await api.createHabit(input, today)
        setHabits((list) => [...list, habit])
      },
      () => {},
      t(
        `No se pudo agregar «${input.name}». Inténtalo otra vez.`,
        `“${input.name}” couldn’t be added. Try again.`
      )
    )
  }

  function update(habit: Habit, input: HabitInput) {
    replace(habit.id, (h) => ({ ...h, ...input }))
    void save(
      (api) => api.updateHabit(habit.id, input),
      () =>
        replace(habit.id, (h) => ({
          ...h,
          name: habit.name,
          perWeek: habit.perWeek,
          weekdays: habit.weekdays,
        })),
      t(
        `No se guardaron los cambios de «${habit.name}».`,
        `The changes to “${habit.name}” weren’t saved.`
      )
    )
  }

  function remove(habit: Habit) {
    const index = habits.indexOf(habit)
    setHabits((list) => list.filter((h) => h.id !== habit.id))
    void save(
      (api) => api.deleteHabit(habit.id),
      () => setHabits((list) => list.toSpliced(index, 0, habit)),
      t(
        `No se pudo eliminar «${habit.name}».`,
        `“${habit.name}” couldn’t be deleted.`
      )
    )
  }

  const sheet = {
    habits,
    marks,
    today,
    fresh,
    onToggle: toggle,
    onEdit: (habit: Habit) => setEditing(habit.id),
  }

  return (
    <div className="mx-auto max-w-[84rem] px-4 pb-24 sm:px-8">
      <header className="flex min-h-16 items-center justify-between gap-1">
        {actions ? (
          <p className="font-display text-3xl leading-none font-bold">
            <Brand />
          </p>
        ) : (
          <p>
            <strong>Demo.</strong>{' '}
            {t('Los cambios no se guardan.', 'Changes aren’t saved.')}
          </p>
        )}
        {actions && (
          <Link
            href={localize('/conectar', lang)}
            className="btn-quiet ml-auto font-normal"
          >
            {t('Conectar asistente', 'Connect assistant')}
          </Link>
        )}
        {actions ? (
          <button
            type="button"
            className="btn-quiet -mr-4 font-normal"
            onClick={async () => {
              const { error } = await authClient.signOut()
              if (error) {
                setProblem(
                  t('No se pudo cerrar la sesión.', 'Couldn’t sign out.')
                )
              } else router.refresh()
            }}
          >
            {t('Salir', 'Sign out')}
          </button>
        ) : (
          <Link href={`/${lang}`} className="btn-quiet -mr-4 font-normal">
            {t('Salir', 'Exit')}
          </Link>
        )}
      </header>

      <main>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 sm:mt-8">
          <h1 className="text-7xl leading-[0.85] tracking-[-0.01em] first-letter:uppercase sm:text-8xl">
            {MONTHS[lang][month]}{' '}
            <span className="text-ink-soft font-normal">{year}</span>
          </h1>
          {habits.length > 0 && (
            <p className="text-lg">
              {t('Hoy', 'Today')}{' '}
              <span className="bg-highlight text-on-highlight px-1.5 py-0.5 font-semibold tabular-nums">
                {count.total
                  ? t(
                      `${count.done} de ${count.total}`,
                      `${count.done} of ${count.total}`
                    )
                  : t('no toca ninguno', 'nothing due')}
              </span>
            </p>
          )}
        </div>

        <nav
          aria-label={t('Meses', 'Months')}
          className="sheet:flex mt-7 hidden items-end"
        >
          <button
            type="button"
            aria-label={t(`Ir a ${year - 1}`, `Go to ${year - 1}`)}
            className="btn-icon"
            onClick={() => goToMonth(year - 1, month)}
          >
            <Chevron to="left" />
          </button>
          {MONTHS[lang].map((name, m) => (
            <button
              key={name}
              type="button"
              aria-current={m === month ? 'true' : undefined}
              className={`font-display flex-1 rounded-t-[3px] text-2xl leading-none font-bold capitalize transition-colors duration-150 ${
                m === month
                  ? 'bg-ink text-paper h-13'
                  : `hover:bg-rule h-12 ${makeDay(year, m, 1) > today ? 'text-ink-soft font-normal' : ''}`
              }`}
              onClick={() => goToMonth(year, m)}
            >
              {name}
            </button>
          ))}
          <button
            type="button"
            aria-label={t(`Ir a ${year + 1}`, `Go to ${year + 1}`)}
            className="btn-icon"
            onClick={() => goToMonth(year + 1, month)}
          >
            <Chevron to="right" />
          </button>
        </nav>

        <nav
          aria-label={t('Semanas', 'Weeks')}
          className="sheet:hidden mt-4 flex min-h-14 items-center"
        >
          <button
            type="button"
            aria-label={t('Semana anterior', 'Previous week')}
            className="btn-icon -ml-3"
            onClick={() => goTo(addDays(week, -7))}
          >
            <Chevron to="left" />
          </button>
          <span className="font-display min-w-36 text-center text-2xl leading-none font-bold tabular-nums">
            {shortDay(week, lang)} – {shortDay(addDays(week, 6), lang)}
          </span>
          <button
            type="button"
            aria-label={t('Semana siguiente', 'Next week')}
            className="btn-icon"
            onClick={() => goTo(addDays(week, 7))}
          >
            <Chevron to="right" />
          </button>
          {week !== startOfWeek(today) && (
            <button
              type="button"
              className="link ml-auto"
              onClick={() => setPicked(null)}
            >
              {t('Volver a hoy', 'Back to today')}
            </button>
          )}
        </nav>

        <div role="status">
          {problem && (
            <p className="border-error bg-sheet text-error my-3 border-2 px-4 py-3 text-lg">
              {problem}
            </p>
          )}
        </div>

        {habits.length > 0 ? (
          <>
            <div className="sheet:block hidden">
              <MonthSheet {...sheet} year={year} month={month} />
            </div>
            <div className="sheet:hidden -mx-4 sm:mx-0">
              <WeekSheet {...sheet} start={week} />
            </div>
          </>
        ) : (
          <p className="bg-sheet border-ink border-y-2 px-3 py-10 text-lg">
            {t(
              'La planilla está vacía. Escribe abajo tu primer hábito y márcalo hoy mismo.',
              'Your sheet is empty. Write your first habit below and mark it today.'
            )}
          </p>
        )}

        <div className="mt-8">
          <AddHabit onAdd={add} />
        </div>

        {habits.length > 0 && (
          <section className="mt-20" aria-labelledby="constancia">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <div className="flex items-center">
                <h2 id="constancia" className="text-5xl leading-none">
                  {t(`Constancia en ${year}`, `Your ${year}`)}
                </h2>
                <button
                  type="button"
                  aria-label={t(`Ver ${year - 1}`, `Show ${year - 1}`)}
                  className="btn-icon sheet:hidden ml-auto"
                  onClick={() => goToMonth(year - 1, month)}
                >
                  <Chevron to="left" />
                </button>
                <button
                  type="button"
                  aria-label={t(`Ver ${year + 1}`, `Show ${year + 1}`)}
                  className="btn-icon sheet:hidden"
                  onClick={() => goToMonth(year + 1, month)}
                >
                  <Chevron to="right" />
                </button>
              </div>
              <div className="w-full sm:w-72">
                <label htmlFor="filtro" className="field-label">
                  {t('Mostrar', 'Show')}
                </label>
                <Select
                  id="filtro"
                  value={selected?.id ?? ''}
                  onChange={(event) => setFilter(event.target.value || null)}
                >
                  <option value="">
                    {t('Todos los hábitos', 'All habits')}
                  </option>
                  {habits.map((habit) => (
                    <option key={habit.id} value={habit.id}>
                      {habit.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="mt-6">
              <YearGraph habits={graphHabits} year={year} today={today} />
            </div>
            <table className="border-ink mt-10 w-full border-collapse border-y-2 text-left text-lg">
              <thead className="text-base">
                <tr className="border-rule-strong border-b">
                  <th scope="col" className="py-2 pl-3 font-normal">
                    {t('Hábito', 'Habit')}
                  </th>
                  <th
                    scope="col"
                    className="hidden py-2 font-normal sm:table-cell"
                  >
                    {t('Frecuencia', 'Frequency')}
                  </th>
                  <th scope="col" className="py-2 text-right font-normal">
                    {t(`Días en ${year}`, `Days in ${year}`)}
                  </th>
                  <th
                    scope="col"
                    className="hidden py-2 text-right font-normal sm:table-cell"
                  >
                    {t('Racha', 'Streak')}
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-normal">
                    {t('Mejor', 'Best')}
                  </th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {graphHabits.map((habit) => (
                  <tr
                    key={habit.id}
                    className="border-rule hover:bg-shade border-b transition-colors duration-150 last:border-b-0"
                  >
                    <th scope="row" className="py-3 pr-3 pl-3 font-semibold">
                      {habit.name}
                    </th>
                    <td className="hidden py-3 sm:table-cell">
                      {frequencyLabel(habit, lang)}
                    </td>
                    <td className="py-3 text-right">
                      {
                        habit.days.filter((d) => d.startsWith(`${year}-`))
                          .length
                      }
                    </td>
                    <td className="hidden py-3 pl-3 text-right sm:table-cell">
                      {streakLabel(currentStreak(habit, today), habit, lang)}
                    </td>
                    <td className="px-3 py-3 text-right whitespace-nowrap">
                      {streakLabel(bestStreak(habit), habit, lang)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>

      <footer className="border-rule mt-20 border-t pt-4">
        <Preferences />
      </footer>

      {edited && (
        <EditHabit
          key={edited.id}
          habit={edited}
          onSave={(input) => update(edited, input)}
          onDelete={() => remove(edited)}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
