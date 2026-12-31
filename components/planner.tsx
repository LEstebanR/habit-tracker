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
  frequencyLabel,
  streakLabel,
  withMark,
  type Habit,
  type HabitInput,
} from '@/lib/habits'

import { AddHabit, EditHabit } from './habit-form'
import { MonthSheet, WeekSheet } from './sheets'
import { YearGraph } from './year-graph'

export type PlannerActions = {
  setMark: (habitId: string, day: Day, done: boolean) => Promise<void>
  createHabit: (input: HabitInput, startsOn: Day) => Promise<Habit>
  updateHabit: (id: string, input: HabitInput) => Promise<void>
  deleteHabit: (id: string) => Promise<void>
  saveTimeZone: (timeZone: string) => Promise<void>
}

function watchClock(notify: () => void) {
  const timer = setInterval(notify, 30_000)
  document.addEventListener('visibilitychange', notify)
  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', notify)
  }
}

const NAV =
  'hover:bg-rule grid size-11 place-items-center rounded-[3px] text-xl leading-none'

/** Sin `actions` (demo) todo vive en memoria. */
export function Planner({
  habits: loaded,
  serverToday,
  timeZone,
  actions,
}: {
  habits: Habit[]
  serverToday: Day
  timeZone?: string | null
  actions?: PlannerActions
}) {
  const router = useRouter()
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

  // Los asistentes conectados necesitan saber qué día es «hoy» para la persona.
  const storeZone = actions?.saveTimeZone
  useEffect(() => {
    const here = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (storeZone && here !== timeZone) storeZone(here).catch(() => {})
  }, [storeZone, timeZone])

  const marks = useMemo(
    () => new Map(habits.map((h) => [h.id, new Set(h.days)])),
    [habits]
  )
  const cursor = picked ?? today
  const { year, month } = parts(cursor)
  const now = parts(today)
  const week = startOfWeek(cursor)
  const doneToday = habits.filter((h) => marks.get(h.id)!.has(today)).length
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
      `No se guardó la marca de «${habit.name}». Revisa la conexión e inténtalo otra vez.`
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
      `No se pudo agregar «${input.name}». Inténtalo otra vez.`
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
        })),
      `No se guardaron los cambios de «${habit.name}».`
    )
  }

  function remove(habit: Habit) {
    const index = habits.indexOf(habit)
    setHabits((list) => list.filter((h) => h.id !== habit.id))
    void save(
      (api) => api.deleteHabit(habit.id),
      () => setHabits((list) => list.toSpliced(index, 0, habit)),
      `No se pudo eliminar «${habit.name}».`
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
      <header className="flex min-h-14 items-center justify-between gap-4">
        {actions ? (
          <p className="font-semibold">Hoy también</p>
        ) : (
          <p>
            <strong>Demo.</strong> Los cambios no se guardan.
          </p>
        )}
        {actions && (
          <Link href="/conectar" className="btn-quiet ml-auto font-normal">
            Conectar asistente
          </Link>
        )}
        {actions ? (
          <button
            type="button"
            className="btn-quiet -mr-4 font-normal"
            onClick={async () => {
              const { error } = await authClient.signOut()
              if (error) setProblem('No se pudo cerrar la sesión.')
              else router.refresh()
            }}
          >
            Salir
          </button>
        ) : (
          <Link href="/" className="btn-quiet -mr-4 font-normal">
            Salir
          </Link>
        )}
      </header>

      <main>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 sm:mt-8">
          <h1 className="text-7xl leading-[0.85] tracking-[-0.01em] first-letter:uppercase sm:text-8xl">
            {MONTHS[month]}{' '}
            <span className="text-ink-soft font-normal">{year}</span>
          </h1>
          {habits.length > 0 && (
            <p className="text-lg">
              Hoy{' '}
              <span className="bg-highlight text-on-highlight px-1.5 py-0.5 font-semibold tabular-nums">
                {doneToday} de {habits.length}
              </span>
            </p>
          )}
        </div>

        <nav
          aria-label="Meses"
          className="sheet:flex mt-7 mb-2 hidden items-center"
        >
          <button
            type="button"
            aria-label={`Ir a ${year - 1}`}
            className={NAV}
            onClick={() => goToMonth(year - 1, month)}
          >
            ←
          </button>
          {MONTHS.map((name, m) => (
            <button
              key={name}
              type="button"
              aria-current={m === month ? 'true' : undefined}
              className={`h-11 flex-1 rounded-[3px] capitalize ${
                m === month
                  ? 'bg-ink text-paper'
                  : `hover:bg-rule ${makeDay(year, m, 1) > today ? 'text-ink-soft' : ''}`
              }`}
              onClick={() => goToMonth(year, m)}
            >
              {name}
            </button>
          ))}
          <button
            type="button"
            aria-label={`Ir a ${year + 1}`}
            className={NAV}
            onClick={() => goToMonth(year + 1, month)}
          >
            →
          </button>
        </nav>

        <nav
          aria-label="Semanas"
          className="sheet:hidden mt-5 mb-1 flex items-center"
        >
          <button
            type="button"
            aria-label="Semana anterior"
            className={`${NAV} -ml-3`}
            onClick={() => goTo(addDays(week, -7))}
          >
            ←
          </button>
          <span className="tabular-nums">
            {shortDay(week)} – {shortDay(addDays(week, 6))}
          </span>
          <button
            type="button"
            aria-label="Semana siguiente"
            className={NAV}
            onClick={() => goTo(addDays(week, 7))}
          >
            →
          </button>
          {week !== startOfWeek(today) && (
            <button
              type="button"
              className="btn-quiet ml-auto"
              onClick={() => setPicked(null)}
            >
              Volver a hoy
            </button>
          )}
        </nav>

        <div role="status">
          {problem && (
            <p className="border-error text-error mb-3 border px-3 py-2">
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
            La planilla está vacía. Escribe abajo tu primer hábito y márcalo hoy
            mismo.
          </p>
        )}

        <div className="mt-6">
          <AddHabit onAdd={add} />
        </div>

        {habits.length > 0 && (
          <section className="mt-20" aria-labelledby="constancia">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <div className="flex items-center">
                <h2 id="constancia" className="text-5xl leading-none">
                  Constancia en {year}
                </h2>
                <button
                  type="button"
                  aria-label={`Ver ${year - 1}`}
                  className={`${NAV} sheet:hidden ml-auto`}
                  onClick={() => goToMonth(year - 1, month)}
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label={`Ver ${year + 1}`}
                  className={`${NAV} sheet:hidden`}
                  onClick={() => goToMonth(year + 1, month)}
                >
                  →
                </button>
              </div>
              <div className="w-full sm:w-64">
                <label htmlFor="filtro" className="mb-1 block text-sm">
                  Mostrar
                </label>
                <select
                  id="filtro"
                  className="field"
                  value={selected?.id ?? ''}
                  onChange={(event) => setFilter(event.target.value || null)}
                >
                  <option value="">Todos los hábitos</option>
                  {habits.map((habit) => (
                    <option key={habit.id} value={habit.id}>
                      {habit.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-6">
              <YearGraph habits={graphHabits} year={year} today={today} />
            </div>
            <table className="mt-10 w-full border-collapse text-left">
              <thead className="text-ink-soft text-sm">
                <tr className="border-rule-strong border-b">
                  <th scope="col" className="py-2 font-normal">
                    Hábito
                  </th>
                  <th
                    scope="col"
                    className="hidden py-2 font-normal sm:table-cell"
                  >
                    Frecuencia
                  </th>
                  <th scope="col" className="py-2 text-right font-normal">
                    Días en {year}
                  </th>
                  <th
                    scope="col"
                    className="hidden py-2 text-right font-normal sm:table-cell"
                  >
                    Racha
                  </th>
                  <th scope="col" className="py-2 text-right font-normal">
                    Mejor
                  </th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {graphHabits.map((habit) => (
                  <tr key={habit.id} className="border-rule border-b">
                    <th scope="row" className="py-3 pr-3 font-normal">
                      {habit.name}
                    </th>
                    <td className="hidden py-3 sm:table-cell">
                      {frequencyLabel(habit.perWeek)}
                    </td>
                    <td className="py-3 text-right">
                      {
                        habit.days.filter((d) => d.startsWith(`${year}-`))
                          .length
                      }
                    </td>
                    <td className="hidden py-3 pl-3 text-right sm:table-cell">
                      {streakLabel(currentStreak(habit, today), habit.perWeek)}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      {streakLabel(bestStreak(habit), habit.perWeek)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>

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
